const { execFileSync } = require('child_process');
const src = process.argv[2];
const [X,Y,W_,H_] = process.argv.slice(3,7).map(Number);
const T = Number(process.argv[7] ?? 253);
const raw = execFileSync('magick',[src,'-depth','8','RGB:-'],{maxBuffer:1<<30});
const [W,H] = execFileSync('magick',['identify','-format','%w %h',src]).toString().trim().split(' ').map(Number);
const lum=(x,y)=>{const i=(y*W+x)*3;return 0.2126*raw[i]+0.7152*raw[i+1]+0.0722*raw[i+2];};
let cols=[],rows=[];
for(let x=X;x<X+W_;x++){let n=0;for(let y=Y;y<Y+H_;y++)if(lum(x,y)<T)n++;cols.push(`${x}:${n}`);}
for(let y=Y;y<Y+H_;y++){let n=0;for(let x=X;x<X+W_;x++)if(lum(x,y)<T)n++;rows.push(`${y}:${n}`);}
console.log('COLS',cols.join(' '));console.log('ROWS',rows.join(' '));
