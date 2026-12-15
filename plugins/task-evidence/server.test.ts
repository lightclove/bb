import {test,expect} from 'bun:test';import install from './server';
test('concurrent saves reject stale revision without dropping first save',async()=>{
 const store=new Map();let rpc:any;const fake:any={rpc:{register:(_:any,r:any)=>rpc=r},storage:{kv:{get:async(k:string)=>store.get(k),set:async(k:string,v:any)=>store.set(k,v)}}};install(fake);
 const input={threadId:'synthetic',document:{revision:0,items:[]}};
 const results=await Promise.allSettled([rpc.save(input),rpc.save(input)]);
 expect(results.map(r=>r.status)).toEqual(['fulfilled','rejected']);expect((await rpc.read({threadId:'synthetic'})).revision).toBe(1);
 expect(await rpc.read({threadId:'another-synthetic'})).toEqual({revision:0,items:[]});
});
