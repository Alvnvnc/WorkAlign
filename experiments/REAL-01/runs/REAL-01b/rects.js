const {execFileSync}=require('child_process');
const src=process.argv[2];
const raw=execFileSync('magick',[src,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W,H]=execFileSync('magick',['identify','-format','%w %h',src]).toString().trim().split(' ').map(Number);
const box={};
for(let y=60;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*3;
  const k=`${raw[i]},${raw[i+1]},${raw[i+2]}`; if(k==='255,255,255')continue;
  const b=box[k]||(box[k]={x0:1e9,y0:1e9,x1:-1,y1:-1,n:0});
  b.x0=Math.min(b.x0,x);b.x1=Math.max(b.x1,x);b.y0=Math.min(b.y0,y);b.y1=Math.max(b.y1,y);b.n++;}
const out=[];
for(let i=1;i<=18;i++){
  const k=`${i*13%256},${(i*37+40)%256},${(255-i*11)%256}`;const b=box[k];
  if(!b){console.error('missing',i);continue;}
  out.push({id:`item-${String(i).padStart(2,'0')}`,x:b.x0,y:b.y0,w:b.x1-b.x0+1,h:b.y1-b.y0+1,z:0});
}
console.log(JSON.stringify(out));
