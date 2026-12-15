import {warningLevel,isFilesShortcut} from './lib/controls';
import {useEffect,useRef,useState} from 'react';
import {definePluginApp,useBbContext,useRpc} from '@get-bb/plugin-sdk/app';
import type {rpcContract} from './server';
import {toast} from 'sonner';
function Controls({threadId}:{threadId:string}) {
 const context=useBbContext(),rpc=useRpc<typeof rpcContract>();
 const [usage,setUsage]=useState<{used:number|null;limit:number|null;estimated:boolean;cost:number|null;currency:string|null;harness:string}|null>(null);
 const [error,setError]=useState(false),warned=useRef(0);
 useEffect(()=>{
  const onKey=(e:KeyboardEvent)=>{
   if(context.threadId!==threadId||!isFilesShortcut(e))return;
   const buttons=Array.from(document.querySelectorAll<HTMLButtonElement>('button[aria-label="Finder"]')).filter(b=>b.getClientRects().length>0);
   if(buttons.length!==1){toast.error('Use the Finder button in the desired thread header. No unique visible Finder button was found.');return;}
   e.preventDefault();e.stopImmediatePropagation();buttons[0].click();
  };
  window.addEventListener('keydown',onKey,true);return()=>window.removeEventListener('keydown',onKey,true);
 },[context.threadId,threadId]);
 useEffect(()=>{
  warned.current=0;
  setUsage(null);setError(false);
  let stopped=false;
  const refresh=async()=>{try{
   const next=await rpc.call('usage',{threadId});if(stopped)return;setUsage(next);setError(false);
   const pct=next.used!==null&&next.limit?next.used/next.limit*100:0;
   const level=warningLevel(next.used,next.limit);
   if(level>warned.current)toast.warning(`Context ${Math.round(pct)}%: consider /compact. Re-check project rules after compaction.`);
   warned.current=level;
  }catch{if(!stopped)setError(true);}};
  void refresh();const timer=window.setInterval(()=>void refresh(),15000);
  return()=>{stopped=true;window.clearInterval(timer);};
 },[rpc,threadId]);
 const pct=usage?.used!=null&&usage.limit?Math.round(usage.used/usage.limit*100):null;
 return <div style={{display:'flex',gap:14,padding:'4px 16px',fontSize:12,borderBottom:'1px solid var(--border)',flexWrap:'wrap'}}>
  <span>Files: Ctrl+B · Terminal: Ctrl+`</span>
  <span role="status">{error?'Context: could not fetch usage':pct===null?'Context: unavailable':`Context: ${usage!.estimated?'≈':''}${usage!.used!.toLocaleString()} / ${usage!.limit!.toLocaleString()} (${pct}%)`}</span>
  {usage?.cost!=null&&<span>Provider-reported cost: {usage.cost} {usage.currency}</span>}
  <span title="Report receipt checks text syntax only. Inspect the agent reply and actual tool evidence.">HARNESS: {usage?.harness ?? 'unverified'} · inspect the agent report</span>
 </div>;
}
export default definePluginApp(app=>{app.slots.experimental_threadHeaderRow({id:'controls',order:10,component:Controls});});
