// Correct sub-pixel edge estimate.
// Left edge: col (x-1) must be pure background; col x is the boundary col (partial),
// col (x+1) is fully-covered interior. alpha = (255-L[x]) / (255-L[x+1]);  edge = x + (1-alpha)
const {execFileSync}=require('child_process');const fs=require('fs');
const src=process.argv[2];
const raw=execFileSync('magick',[src,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W,H]=execFileSync('magick',['identify','-format','%w %h',src]).toString().trim().split(' ').map(Number);
const L=(x,y)=>{const i=(y*W+x)*3;return 0.2126*raw[i]+0.7152*raw[i+1]+0.0722*raw[i+2];};
const items=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const owner=new Int16Array(W*H).fill(-1);
items.map((it,i)=>({...it,i})).sort((a,b)=>a.z-b.z).forEach(it=>{
  for(let y=it.y-1;y<it.y+it.h+1;y++)for(let x=it.x-1;x<it.x+it.w+1;x++)owner[y*W+x]=it.i;});
// "outside" = not covered by ANY item rect (expanded by 1 so neighbours count as occupied)
const occ=new Uint8Array(W*H);
items.forEach(it=>{for(let y=it.y;y<it.y+it.h;y++)for(let x=it.x;x<it.x+it.w;x++)occ[y*W+x]=1;});
const med=a=>{if(a.length<8)return null;a.sort((p,q)=>p-q);return a[a.length>>1];};
const rep=(v)=>v===null?' n/a ':v.toFixed(2);
console.log('item\tleft\t right\t  top\t  bottom\t(n samples L/R/T/B)');
items.forEach((it,i)=>{
  const l=[],r=[],t=[],b=[];
  for(let y=it.y+1;y<it.y+it.h-1;y++){
    if(!occ[y*W+it.x-1] && owner[y*W+it.x+1]===i){const Lb=L(it.x,y),Li=L(it.x+1,y);
      if(255-Li>10)l.push(it.x+(1-(255-Lb)/(255-Li)));}
    const rx=it.x+it.w-1;
    if(!occ[y*W+rx+1] && owner[y*W+rx-1]===i){const Lb=L(rx,y),Li=L(rx-1,y);
      if(255-Li>10)r.push(rx+(255-Lb)/(255-Li));}
  }
  for(let x=it.x+1;x<it.x+it.w-1;x++){
    if(!occ[(it.y-1)*W+x] && owner[(it.y+1)*W+x]===i){const Lb=L(x,it.y),Li=L(x,it.y+1);
      if(255-Li>10)t.push(it.y+(1-(255-Lb)/(255-Li)));}
    const by=it.y+it.h-1;
    if(!occ[(by+1)*W+x] && owner[(by-1)*W+x]===i){const Lb=L(x,by),Li=L(x,by-1);
      if(255-Li>10)b.push(by+(255-Lb)/(255-Li));}
  }
  console.log(`${it.id}\t${rep(med(l))}\t${rep(med(r))}\t${rep(med(t))}\t${rep(med(b))}\t(${l.length}/${r.length}/${t.length}/${b.length})`);
});
