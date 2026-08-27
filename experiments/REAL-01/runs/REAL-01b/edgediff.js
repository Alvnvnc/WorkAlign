// mean |dL| restricted to the 2px band straddling each tile's declared border
const {execFileSync}=require('child_process');const fs=require('fs');
const [a,b]=process.argv.slice(2,4);
const ra=execFileSync('magick',[a,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const rb=execFileSync('magick',[b,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W,H]=execFileSync('magick',['identify','-format','%w %h',a]).toString().trim().split(' ').map(Number);
const L=(r,x,y)=>{const i=(y*W+x)*3;return 0.2126*r[i]+0.7152*r[i+1]+0.0722*r[i+2];};
const items=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
const band=new Uint8Array(W*H);
items.forEach(it=>{
  for(let y=it.y-1;y<=it.y+it.h;y++)for(const x of [it.x-1,it.x,it.x+it.w-1,it.x+it.w])
    if(x>=0&&x<W&&y>=0&&y<H)band[y*W+x]=1;
  for(let x=it.x-1;x<=it.x+it.w;x++)for(const y of [it.y-1,it.y,it.y+it.h-1,it.y+it.h])
    if(x>=0&&x<W&&y>=0&&y<H)band[y*W+x]=1;
});
let t=0,n=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(band[y*W+x]){t+=Math.abs(L(ra,x,y)-L(rb,x,y));n++;}
console.log(`${b}\tedge-band mean|dL| = ${(t/n).toFixed(3)}  over ${n} px`);
