// occlusion-aware mean: items listed in paint order (later = on top)
const { execFileSync } = require('child_process');
const src = process.argv[2];
const raw = execFileSync('magick',[src,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W,H] = execFileSync('magick',['identify','-format','%w %h',src]).toString().trim().split(' ').map(Number);
const items = JSON.parse(require('fs').readFileSync(process.argv[3],'utf8')); // [{id,x,y,w,h,z}]
const owner = new Int16Array(W*H).fill(-1);
const byZ = items.map((it,i)=>({...it,i})).sort((a,b)=>a.z-b.z);
for(const it of byZ)
  for(let y=it.y;y<it.y+it.h;y++)for(let x=it.x;x<it.x+it.w;x++) owner[y*W+x]=it.i;
const acc = items.map(()=>({r:0,g:0,b:0,n:0}));
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const o=owner[y*W+x]; if(o<0)continue;
  const i=(y*W+x)*3; const a=acc[o]; a.r+=raw[i];a.g+=raw[i+1];a.b+=raw[i+2];a.n++;
}
items.forEach((it,i)=>{
  const a=acc[i]; if(!a.n){console.log(it.id,'FULLY OCCLUDED');return;}
  const m=[a.r/a.n,a.g/a.n,a.b/a.n];
  const L=Math.round(0.2126*m[0]+0.7152*m[1]+0.0722*m[2]);
  const hx=v=>Math.round(v).toString(16).padStart(2,'0');
  console.log(`${it.id}\t${it.x},${it.y} ${it.w}x${it.h}\tz=${it.z}\tvis=${a.n}/${it.w*it.h}\tmeanRGB=#${hx(m[0])}${hx(m[1])}${hx(m[2])}\tL=${L}\tGRAY=#${hx(L).repeat(3)}`);
});
