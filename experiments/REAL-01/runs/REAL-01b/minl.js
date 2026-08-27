const {execFileSync}=require('child_process');const src=process.argv[2];
const raw=execFileSync('magick',[src,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W]=execFileSync('magick',['identify','-format','%w %h',src]).toString().trim().split(' ').map(Number);
const L=(x,y)=>{const i=(y*W+x)*3;return 0.2126*raw[i]+0.7152*raw[i+1]+0.0722*raw[i+2];};
for(const s of process.argv.slice(3)){const[n,x,y,w,h]=s.split(',');let m=999;
for(let j=+y;j<+y+ +h;j++)for(let i=+x;i<+x+ +w;i++)m=Math.min(m,L(i,j));
console.log(`${n}\tminL=${m.toFixed(1)}`);}
