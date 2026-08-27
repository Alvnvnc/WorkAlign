const {execFileSync}=require('child_process');
const [a,b]=process.argv.slice(2,4);
const ra=execFileSync('magick',[a,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const rb=execFileSync('magick',[b,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W,H]=execFileSync('magick',['identify','-format','%w %h',a]).toString().trim().split(' ').map(Number);
const L=(r,x,y)=>{const i=(y*W+x)*3;return 0.2126*r[i]+0.7152*r[i+1]+0.0722*r[i+2];};
let tot=0,n=0,over=0;
const rows=new Array(H).fill(0), cols=new Array(W).fill(0);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.abs(L(ra,x,y)-L(rb,x,y));tot+=d;n++;if(d>8){over++;rows[y]++;cols[x]++;}}
console.log(`mean|dL| = ${(tot/n).toFixed(3)}   px with |dL|>8: ${over} (${(100*over/n).toFixed(3)}%)`);
// top rows / cols of disagreement
const top=(arr,label)=>{const idx=arr.map((v,i)=>[v,i]).filter(p=>p[0]>0).sort((p,q)=>q[0]-p[0]).slice(0,12);
 console.log(label, idx.map(p=>`${p[1]}:${p[0]}`).join(' '));};
top(rows,'worst rows:'); top(cols,'worst cols:');
