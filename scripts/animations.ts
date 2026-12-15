// Deterministic synthetic GIF illustrations, not recordings of the BB interface.
// A clear code before each pixel keeps GIF LZW codes fixed at four bits.
const width=320,height=120;
for(const name of ['cursor-controls','task-evidence','context-audit']){
 const out:number[]=[];const bytes=(...v:number[])=>out.push(...v);const word=(n:number)=>bytes(n&255,n>>8);const text=(s:string)=>bytes(...new TextEncoder().encode(s));
 text('GIF89a');word(width);word(height);bytes(0xf2,0,0);
 for(const rgb of [[15,23,42],[30,41,59],[51,65,85],[45,212,191],[251,191,36],[96,165,250],[226,232,240],[248,113,113]])bytes(...rgb);
 bytes(0x21,0xff,11);text('NETSCAPE2.0');bytes(3,1,0,0,0);
 for(let frame=0;frame<12;frame++){
  bytes(0x21,0xf9,4,4);word(18);bytes(0,0,0x2c);word(0);word(0);word(width);word(height);bytes(0,3);
  const pixels=new Uint8Array(width*height);
  const rect=(x:number,y:number,w:number,h:number,c:number)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)pixels[j*width+i]=c;};
  for(let row=0;row<3;row++){rect(16,16+row*32,288,24,1);rect(24,23+row*32,10,10,frame>=row*3?3:2);rect(45,23+row*32,Math.min(245,30+((frame+row*2)%12)*18),10,name==='context-audit'?5:name==='cursor-controls'?4:3);}
  const data:number[]=[];for(const p of pixels)data.push(8|(p<<4));data.push(9);
  for(let i=0;i<data.length;i+=255){const block=data.slice(i,i+255);bytes(block.length,...block);}bytes(0);
 }
 bytes(0x3b);const gif=new Uint8Array(out);await Bun.write(`assets/${name}.gif`,gif);await Bun.write(`plugins/${name}/assets/demo.gif`,gif);
}
