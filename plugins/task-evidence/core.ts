import {z} from 'zod';
export const scope=z.object({threadId:z.string().min(1).max(200)}).strict();
export const criterion=z.object({id:z.string().min(1).max(80),title:z.string().min(1).max(160),status:z.enum(['pending','claimed','checked']),evidence:z.string().max(1000)}).strict().refine(c=>c.status!=='checked'||c.evidence.trim().length>0,'Checked items require an evidence reference');
export const document=z.object({revision:z.number().int().nonnegative(),items:z.array(criterion).max(30)}).strict().refine(d=>new Set(d.items.map(i=>i.id)).size===d.items.length,'Duplicate IDs');
export const saveInput=scope.extend({document});
export type Document=z.infer<typeof document>;
export function nextDocument(previous:Document,incoming:Document):Document{
 document.parse(incoming);
 if(previous.revision!==incoming.revision)throw new Error('Revision conflict: refresh before saving');
 return {...incoming,revision:previous.revision+1};
}
