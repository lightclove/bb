import { defineRpcContract, type BbPluginApi } from '@get-bb/plugin-sdk';
import { z } from 'zod';
import {HARNESS_INSTRUCTIONS,verificationPrompt,hasHarnessReport,type HarnessState} from './lib/harness';
const target=z.object({threadId:z.string().min(1)});
export const rpcContract=defineRpcContract({
 usage:{input:target,output:z.object({used:z.number().nullable(),limit:z.number().nullable(),estimated:z.boolean(),cost:z.number().nullable(),currency:z.string().nullable(),harness:z.string()})},
 harnessStatus:{input:target,output:z.object({state:z.unknown()})},
 acceptanceCycle:{input:target,output:z.object({armed:z.boolean()})},
});
export default function(bb:BbPluginApi){
 const loadedAt=Date.now(),busy=new Set<string>(),pending=new Map<string,number>();
 let disposed=false;
 bb.onDispose(()=>{disposed=true;pending.clear();});
 // Native instruction contribution, independently of optional skill selection.
 bb.agents.contributeInstructions(()=>HARNESS_INSTRUCTIONS);
 bb.rpc.register(rpcContract,{
  usage:async({threadId})=>{const {usage}=await bb.sdk.threads.context({threadId});const state=await bb.storage.kv.get<HarnessState>('harness:'+threadId);return {used:usage?.usedTokens??null,limit:usage?.modelContextWindow??null,estimated:usage?.estimated??false,cost:usage?.cost?.amount??null,currency:usage?.cost?.currency??null,harness:state?.status??'unverified'};},
  harnessStatus:async({threadId})=>({state:await bb.storage.kv.get<HarnessState>('harness:'+threadId)??null}),
  acceptanceCycle:async({threadId})=>{await bb.storage.kv.set('acceptance:'+threadId,true);return {armed:true};},
 });
 bb.events.on('experimental_thread.events',async({thread,sequence})=>{
  if(disposed)return;
  pending.set(thread.id,Math.max(pending.get(thread.id)??0,sequence));
  if(busy.has(thread.id))return;
  busy.add(thread.id);
  try{
   const cursorKey='harness-cursor:'+thread.id;
   let cursor=await bb.storage.kv.get<number>(cursorKey)??0,pages=0;
   while(!disposed&&cursor<(pending.get(thread.id)??0)){
    const target=pending.get(thread.id)!;
    const rows=await bb.sdk.threads.events.list({threadId:thread.id,types:['thread/compacted','item/completed'],order:'asc',limit:'100',afterSeq:String(cursor),beforeSeq:String(target+1)});
    if(disposed)return;
    for(const row of rows){
     if(disposed)return;
     if(row.createdAt<loadedAt||!(row.type==='thread/compacted'||(row.type==='item/completed'&&(row.data as {item?:{type?:string}}|null)?.item?.type==='contextCompaction')))continue;
     const key='harness:'+thread.id,previous=await bb.storage.kv.get<HarnessState>(key);
     if(disposed)return;
     if(previous&&previous.seq>=row.seq)continue;
     await bb.storage.kv.set(key,{seq:row.seq,status:'requested'} satisfies HarnessState);
     if(disposed)return;
     try{
      await bb.sdk.threads.send({threadId:thread.id,mode:'queue-if-active',input:[{type:'text',text:verificationPrompt(row.seq),mentions:[]}]});
      bb.log.info(`Harness requested for ${thread.id} at compaction seq ${row.seq}`);
     }catch(error){await bb.storage.kv.set(key,{seq:row.seq,status:'failed',error:String(error)} satisfies HarnessState);throw error;}
    }
    cursor=rows.length<100?target:rows.at(-1)!.seq;
    await bb.storage.kv.set(cursorKey,cursor);
    // Continue automatically after a bounded batch, even without another notification.
    if(++pages===4){pages=0;await new Promise(resolve=>setTimeout(resolve,0));}
   }
  }finally{busy.delete(thread.id);pending.delete(thread.id);}
 });
 bb.events.on('thread.idle',async({thread,lastAssistantText})=>{
  const key='harness:'+thread.id,state=await bb.storage.kv.get<HarnessState>(key);
  if(disposed)return;
  // A report is evidence supplied by the agent, not an automatic compliance PASS.
  if(state?.status==='requested'&&hasHarnessReport(lastAssistantText))await bb.storage.kv.set(key,{...state,status:'report-received',report:lastAssistantText!.slice(-12000)} satisfies HarnessState);
  if(await bb.storage.kv.get<boolean>('acceptance:'+thread.id)){
   if(disposed)return;
   await bb.storage.kv.delete('acceptance:'+thread.id);
   if(disposed)return;
   await bb.sdk.threads.compact({threadId:thread.id});
  }
 });
}
