import {defineRpcContract,type BbPluginApi} from '@get-bb/plugin-sdk';
import {scope,document,saveInput,nextDocument,type Document} from './core';
export const rpcContract=defineRpcContract({read:{input:scope,output:document},save:{input:saveInput,output:document}});
export default function(bb:BbPluginApi){
 let tail:Promise<unknown>=Promise.resolve();
 const read=async(threadId:string)=>document.parse(await bb.storage.kv.get<Document>('criteria:'+threadId)??{revision:0,items:[]});
 bb.rpc.register(rpcContract,{
  read:({threadId})=>read(threadId),
  save:({threadId,document:incoming})=>{
   const job=tail.then(async()=>{const next=nextDocument(await read(threadId),incoming);await bb.storage.kv.set('criteria:'+threadId,next);return next;});
   tail=job.catch(()=>{});return job;
  }
 });
}
