// Estimate sub-pixel edge position of each rect from partial-coverage of the border row/col.
const {execFileSync}=require('child_process');const fs=require('fs');
const src=process.argv[2];
const raw=execFileSync('magick',[src,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W,H]=execFileSync('magick',['identify','-format','%w %h',src]).toString().trim().split(' ').map(Number);
const L=(x,y)=>{const i=(y*W+x)*3;return 0.2126*raw[i]+0.7152*raw[i+1]+0.0722*raw[i+2];};
const items=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
// occupancy map to skip pixels owned by a higher-z item
const owner=new Int16Array(W*H).fill(-1);
items.map((it,i)=>({...it,i})).sort((a,b)=>a.z-b.z).forEach(it=>{
  for(let y=it.y;y<it.y+it.h;y++)for(let x=it.x;x<it.x+it.w;x++)owner[y*W+x]=it.i;});
const est=(pairs)=>{ // pairs: [Lout, Lin]
  const vs=pairs.filter(([o,i])=>Math.abs(255-i)>6).map(([o,i])=>(255-o)/(255-i))
                .filter(v=>v>=-0.15&&v<=1.15);
  if(vs.length<6)return null;
  vs.sort((a,b)=>a-b); return vs[Math.floor(vs.length/2)]; // median
};
console.log('item\tleftEdge\trightEdge\ttopEdge\t\tbottomEdge   (integer => crisp; ~.5 => half-covered)');
items.forEach((it,i)=>{
  const rowsOK=y=>owner[y*W+it.x]===i||owner[y*W+(it.x+it.w-1)]===i;
  const colsOK=x=>owner[it.y*W+x]===i||owner[(it.y+it.h-1)*W+x]===i;
  const lp=[],rp=[],tp=[],bp=[];
  for(let y=it.y;y<it.y+it.h;y++){
    if(owner[y*W+it.x]===i) lp.push([L(it.x-1,y),L(it.x,y)]);
    if(owner[y*W+it.x+it.w-1]===i) rp.push([L(it.x+it.w,y),L(it.x+it.w-1,y)]);
  }
  for(let x=it.x;x<it.x+it.w;x++){
    if(owner[it.y*W+x]===i) tp.push([L(x,it.y-1),L(x,it.y)]);
    if(owner[(it.y+it.h-1)*W+x]===i) bp.push([L(x,it.y+it.h),L(x,it.y+it.h-1)]);
  }
  const f=(v,base,sign)=>v===null?'  n/a  ':(base+sign*v).toFixed(2);
  console.log(`${it.id}\t${f(est(lp),it.x,-1)}\t\t${f(est(rp),it.x+it.w-1,+1)}\t\t${f(est(tp),it.y,-1)}\t\t${f(est(bp),it.y+it.h-1,+1)}`);
});
