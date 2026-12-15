import {useState} from 'react';
import {definePluginApp,useRpc} from '@get-bb/plugin-sdk/app';
import type {rpcContract} from './server';
function Audit({threadId}:{threadId:string}){
 const rpc=useRpc<typeof rpcContract>();const [report,setReport]=useState(''),[busy,setBusy]=useState(false);
 const inspect=async()=>{setBusy(true);try{setReport(JSON.stringify(await rpc.call('snapshot',{threadId}),null,2));}catch{setReport('Snapshot unavailable. No estimates were invented.');}finally{setBusy(false);}};
 return <section style={{padding:16,borderBottom:'1px solid var(--border)'}}><details><summary>Context Audit · on-demand snapshot</summary><p>Current provider usage and event counts from at most 100 latest events. Counts do not measure token attribution or billing totals.</p><button disabled={busy} onClick={inspect}>Inspect current thread</button><pre style={{whiteSpace:'pre-wrap'}}>{report}</pre></details></section>;
}
export default definePluginApp(app=>{app.slots.experimental_threadHeaderRow({id:'audit',order:30,component:({threadId})=><Audit key={threadId} threadId={threadId}/>});});
