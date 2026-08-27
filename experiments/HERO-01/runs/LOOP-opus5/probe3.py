import sys
from PIL import Image
lum = lambda p: (p[0]*299+p[1]*587+p[2]*114)//1000
def darkrows(path,x0,x1,y0,y1,label):
    px = Image.open(path).convert('RGB').load()
    print(f"  {label}")
    for y in range(y0,y1+1):
        m = min(range(x0,x1+1), key=lambda x: lum(px[x,y]))
        print(f"    y={y:>4} minlum={lum(px[m,y]):>3} at x={m:>4} rgb={px[m,y]}")
R='../../reference.png'; C='./iter0.png'
print("== PILL top border (x 650..790) ==")
darkrows(R,650,790,158,172,"REF"); darkrows(C,650,790,158,172,"CUR")
print("== PILL bottom border (x 650..790) ==")
darkrows(R,650,790,186,202,"REF"); darkrows(C,650,790,186,202,"CUR")
