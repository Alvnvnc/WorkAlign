const {execFileSync}=require('child_process');const src=process.argv[2];
const raw=execFileSync('magick',[src,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W]=execFileSync('magick',['identify','-format','%w %h',src]).toString().trim().split(' ').map(Number);
const L=(x,y)=>{const i=(y*W+x)*3;return Math.round(0.2126*raw[i]+0.7152*raw[i+1]+0.0722*raw[i+2]);};
const [x,y,w,h]=process.argv.slice(3,7).map(Number);
for(let j=y;j<y+h;j++){let r=[];for(let i=x;i<x+w;i++)r.push(String(L(i,j)).padStart(4));console.log(String(j).padStart(4)+' |'+r.join(''));}
