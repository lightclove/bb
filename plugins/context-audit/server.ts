import {defineRpcContract,type BbPluginApi} from '@get-bb/plugin-sdk';
import {z} from 'zod';
import {usagePercent,countTypes} from './core';
export const rpcContract=defineRpcContract({snapshot:{input:z.object({threadId:z.string().min(1).max(200)}).strict(),output:z.object({used:z.number().nullable(),limit:z.number().nullable(),percent:z.number().nullable(),estimated:z.boolean(),cost:z.number().nullable(),currency:z.string().nullable(),sampleSize:z.number(),sampleLimit:z.number(),eventTypes:z.array(z.object({type:z.string(),count:z.number()}))})}});
export default function(bb:BbPluginApi){bb.rpc.register(rpcContract,{snapshot:async({threadId})=>{
 const [{usage},rows]=await Promise.all([bb.sdk.threads.context({threadId}),bb.sdk.threads.events.list({threadId,order:'desc',limit:'100'})]);
 const used=usage?.usedTokens??null,limit=usage?.modelContextWindow??null;
 return {used,limit,percent:usagePercent(used,limit),estimated:usage?.estimated??false,cost:usage?.cost?.amount??null,currency:usage?.cost?.currency??null,sampleSize:rows.length,sampleLimit:100,eventTypes:countTypes(rows)};
}});}
