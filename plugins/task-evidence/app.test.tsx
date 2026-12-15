import {test,expect,mock} from 'bun:test';
import {Window} from 'happy-dom';
import {act} from 'react';
import {createRoot} from 'react-dom/client';
const browser=new Window();
Object.assign(globalThis,{window:browser,document:browser.document,IS_REACT_ACT_ENVIRONMENT:true});
let read:()=>Promise<any>,save:()=>Promise<any>;
const rpc={call:(method:string)=>method==='read'?read():save()};
mock.module('@get-bb/plugin-sdk/app',()=>({useRpc:()=>rpc,definePluginApp:(fn:any)=>fn}));
const {Board}=await import('./app');
test('editor stays locked during initial read and pending save',async()=>{
 let finishRead!:(v:any)=>void,finishSave!:(v:any)=>void;
 read=()=>new Promise(resolve=>finishRead=resolve);save=()=>new Promise(resolve=>finishSave=resolve);
 const host=document.createElement('div');document.body.appendChild(host);const root=createRoot(host);
 const data={revision:0,items:[{id:'synthetic',title:'Synthetic criterion',status:'pending',evidence:''}]};
 try{
  await act(async()=>{root.render(<Board threadId="synthetic"/>);});
  expect(host.querySelector('fieldset')!.disabled).toBe(true);
  await act(async()=>{finishRead(data);});
  expect(host.querySelector('fieldset')!.disabled).toBe(false);
  const button=Array.from(host.querySelectorAll('button')).find(b=>b.textContent==='Save')!;
  await act(async()=>{button.click();});
  expect(host.querySelector('fieldset')!.disabled).toBe(true);
  expect(host.querySelector('input')!.closest('fieldset')!.disabled).toBe(true);
  await act(async()=>{finishSave({...data,revision:1});});
  expect(host.querySelector('fieldset')!.disabled).toBe(false);
  expect(host.querySelector('input')!.value).toBe('Synthetic criterion');
 }finally{await act(async()=>root.unmount());host.remove();}
});
