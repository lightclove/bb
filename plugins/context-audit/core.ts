export function usagePercent(used:number|null,limit:number|null):number|null{
 return used!==null&&limit!==null&&Number.isFinite(used)&&Number.isFinite(limit)&&used>=0&&limit>0?Math.round(used/limit*100):null;
}
export function countTypes(rows:{type:string}[]):{type:string;count:number}[]{
 const counts=new Map<string,number>();for(const row of rows)counts.set(row.type,(counts.get(row.type)??0)+1);
 return [...counts].map(([type,count])=>({type,count}));
}
