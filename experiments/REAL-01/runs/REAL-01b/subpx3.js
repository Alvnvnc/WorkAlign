// Robust sub-pixel edge: only use scanlines where the interior is LOCALLY FLAT
// (two adjacent interior pixels agree within 1 L), so alpha is trustworthy.
const {execFileSync}=require('child_process');const fs=require('fs');
const src=process.argv[2];
const raw=execFileSync('magick',[src,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W,H]=execFileSync('magick',['identify','-format','%w %h',src]).toString().trim().split(' ').map(Number);
const L=(x,y)=>{const i=(y*W+x)*3;return 0.2126*raw[i]+0.7152*raw[i+1]+0.0722*raw[i+2];};
const items=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const occ=new Uint8Array(W*H);
items.forEach(it=>{for(let y=it.y;y<it.y+it.h;y++)for(let x=it.x;x<it.x+it.w;x++)occ[y*W+x]=1;});
const isBg=(x,y)=>!occ[y*W+x] && L(x,y)>254.5;
// mode of quarter-snapped values, plus raw median
const summarize=a=>{
  if(a.length<6)return[null,null,a.length];
  const s=[...a].sort((p,q)=>p-q); const med=s[s.length>>1];
  const bins={}; a.forEach(v=>{const k=(Math.round(v*4)/4).toFixed(2);bins[k]=(bins[k]||0)+1;});
  const best=Object.entries(bins).sort((p,q)=>q[1]-p[1])[0];
  return [med, parseFloat(best[0]), a.length, best[1]];
};
const fmt=(r)=>r[0]===null?`  n/a (${r[2]})`:`${r[1].toFixed(2)} [med ${r[0].toFixed(2)} n=${r[2]}/${r[3]}]`;
console.log('item      LEFT                       RIGHT                      TOP                        BOTTOM');
items.forEach(it=>{
  const l=[],r=[],t=[],b=[];
  const rx=it.x+it.w-1, by=it.y+it.h-1;
  for(let y=it.y+2;y<by-1;y++){
    // left: bg at x-1, boundary x, interior x+1 flat with x+2
    if(isBg(it.x-1,y)){const Lb=L(it.x,y),L1=L(it.x+1,y),L2=L(it.x+2,y);
      if(Math.abs(L1-L2)<1.2 && 255-L1>8) l.push(it.x+1-(255-Lb)/(255-L1));}
    if(isBg(rx+1,y)){const Lb=L(rx,y),L1=L(rx-1,y),L2=L(rx-2,y);
      if(Math.abs(L1-L2)<1.2 && 255-L1>8) r.push(rx+(255-Lb)/(255-L1));}
  }
  for(let x=it.x+2;x<rx-1;x++){
    if(isBg(x,it.y-1)){const Lb=L(x,it.y),L1=L(x,it.y+1),L2=L(x,it.y+2);
      if(Math.abs(L1-L2)<1.2 && 255-L1>8) t.push(it.y+1-(255-Lb)/(255-L1));}
    if(isBg(x,by+1)){const Lb=L(x,by),L1=L(x,by-1),L2=L(x,by-2);
      if(Math.abs(L1-L2)<1.2 && 255-L1>8) b.push(by+(255-Lb)/(255-L1));}
  }
  console.log(`${it.id}  ${fmt(summarize(l)).padEnd(27)}${fmt(summarize(r)).padEnd(27)}${fmt(summarize(t)).padEnd(27)}${fmt(summarize(b))}`);
});
