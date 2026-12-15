import {test,expect} from 'bun:test';
import {document,nextDocument} from './core';
test('checked requires evidence; claimed does not certify',()=>{expect(document.safeParse({revision:0,items:[{id:'a',title:'Synthetic criterion',status:'checked',evidence:''}]}).success).toBe(false);expect(document.safeParse({revision:0,items:[{id:'a',title:'Synthetic criterion',status:'claimed',evidence:''}]}).success).toBe(true);});
test('stale edits rejected and revision advances',()=>{expect(nextDocument({revision:1,items:[]},{revision:1,items:[]}).revision).toBe(2);expect(()=>nextDocument({revision:1,items:[]},{revision:0,items:[]})).toThrow('Revision conflict');});
test('duplicate IDs and oversized payloads rejected',()=>{const item={id:'a',title:'Synthetic',status:'pending',evidence:''};expect(document.safeParse({revision:0,items:[item,item]}).success).toBe(false);expect(document.safeParse({revision:0,items:Array.from({length:31},(_,i)=>({...item,id:String(i)}))}).success).toBe(false);});
