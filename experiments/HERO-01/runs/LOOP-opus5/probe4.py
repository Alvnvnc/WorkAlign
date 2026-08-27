from PIL import Image
lum = lambda p: (p[0]*299+p[1]*587+p[2]*114)//1000
R=Image.open('../../reference.png').convert('RGB').load()
C=Image.open('./iter0.png').convert('RGB').load()
def hl(px,y,x0,x1,lab):
    print(f"  {lab} hline y={y}")
    prev=None
    for x in range(x0,x1+1):
        c=px[x,y]
        if c!=prev: print(f"    x={x:<5} {c}"); prev=c
def vl(px,x,y0,y1,lab):
    print(f"  {lab} vline x={x}")
    prev=None
    for y in range(y0,y1+1):
        c=px[x,y]
        if c!=prev: print(f"    y={y:<5} {c}"); prev=c
print("===== BUTTON ROW: hline through vertical middle =====")
hl(R,489,570,880,"REF"); hl(C,488,570,880,"CUR")
print("===== PRIMARY BTN vline x=600 (inside, left of text) =====")
vl(R,600,455,525,"REF"); vl(C,598,455,525,"CUR")
print("===== SECONDARY BTN vline x=740 =====")
vl(R,740,455,525,"REF"); vl(C,735,455,525,"CUR")
