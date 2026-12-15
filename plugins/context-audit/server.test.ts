import {test,expect} from 'bun:test';import install from './server';
test('snapshot is bounded and does not return event content',async()=>{
 let rpc:any,query:any;install({rpc:{register:(_:any,r:any)=>rpc=r},sdk:{threads:{context:async()=>({usage:null}),events:{list:async(q:any)=>{query=q;return [{type:'synthetic',data:{text:'SYNTHETIC_PRIVATE_CONTENT'}}];}}}}} as any);
 const result=await rpc.snapshot({threadId:'synthetic'});expect(query.limit).toBe('100');expect(query.order).toBe('desc');expect(result.used).toBeNull();expect(result.cost).toBeNull();expect(result.sampleSize).toBe(1);expect(JSON.stringify(result)).not.toContain('SYNTHETIC_PRIVATE_CONTENT');
});
