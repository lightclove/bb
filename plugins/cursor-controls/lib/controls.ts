export function warningLevel(used:number|null, limit:number|null):number {
 if(used===null||limit===null||!Number.isFinite(used)||!Number.isFinite(limit)||limit<=0)return 0;
 const pct=used/limit*100;return pct>=90?90:pct>=75?75:0;
}
export function isFilesShortcut(e:{repeat:boolean;ctrlKey:boolean;altKey:boolean;shiftKey:boolean;metaKey:boolean;code:string}):boolean {
 return !e.repeat&&e.ctrlKey&&!e.altKey&&!e.shiftKey&&!e.metaKey&&e.code==='KeyB';
}
