const { execFileSync } = require('child_process');
const src = process.argv[2];
const raw = execFileSync('magick',[src,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W,H] = execFileSync('magick',['identify','-format','%w %h',src]).toString().trim().split(' ').map(Number);
const px=(x,y)=>{const i=(y*W+x)*3;return [raw[i],raw[i+1],raw[i+2]];};
for(const spec of process.argv.slice(3)){
  const [n,x,y,w,h]=spec.split(',');
  let sr=0,sg=0,sb=0,c=0;
  for(let j=+y;j<+y+ +h;j++)for(let i=+x;i<+x+ +w;i++){const p=px(i,j);sr+=p[0];sg+=p[1];sb+=p[2];c++;}
  const m=[sr/c,sg/c,sb/c].map(v=>Math.round(v));
  const g=Math.round(0.2126*m[0]+0.7152*m[1]+0.0722*m[2]);
  console.log(`${n}\t${x},${y} ${w}x${h}\tmean=#${m.map(v=>v.toString(16).padStart(2,'0')).join('')}\tL=${g}\tgray=#${g.toString(16).padStart(2,'0').repeat(3)}`);
}
