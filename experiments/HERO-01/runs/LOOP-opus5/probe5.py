from PIL import Image
lum = lambda p: (p[0]*299+p[1]*587+p[2]*114)//1000
def load(p): return Image.open(p).convert('RGB').load()
R=load('../../reference.png'); C=load('./iter0.png')

def btnbox(px,lab,ys,ye,xs,xe):
    # dark fill bbox (lum<80)
    xs_,xe_,ys_,ye_=9999,-1,9999,-1
    for y in range(ys,ye):
        for x in range(xs,xe):
            if lum(px[x,y])<80:
                xs_=min(xs_,x);xe_=max(xe_,x);ys_=min(ys_,y);ye_=max(ye_,y)
    print(f"  {lab} PRIMARY fill bbox x {xs_}..{xe_} (w={xe_-xs_+1})  y {ys_}..{ye_} (h={ye_-ys_+1})")
    return xs_,xe_,ys_,ye_

def whitetext(px,lab,x0,x1,y0,y1):
    xs_,xe_,ys_,ye_=9999,-1,9999,-1
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            if lum(px[x,y])>150:
                xs_=min(xs_,x);xe_=max(xe_,x);ys_=min(ys_,y);ye_=max(ye_,y)
    print(f"  {lab} white text ink x {xs_}..{xe_} (w={xe_-xs_+1})  y {ys_}..{ye_} (h={ye_-ys_+1})")

def darktext(px,lab,x0,x1,y0,y1,thr=180):
    xs_,xe_,ys_,ye_=9999,-1,9999,-1
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            if lum(px[x,y])<thr:
                xs_=min(xs_,x);xe_=max(xe_,x);ys_=min(ys_,y);ye_=max(ye_,y)
    print(f"  {lab} dark ink x {xs_}..{xe_} (w={xe_-xs_+1})  y {ys_}..{ye_} (h={ye_-ys_+1})")
    return xs_,xe_,ys_,ye_

print("=== PRIMARY BUTTON ===")
a=btnbox(R,'REF',450,530,540,715); b=btnbox(C,'CUR',450,530,540,715)
whitetext(R,'REF',a[0]+2,a[1]-2,a[2]+2,a[3]-2)
whitetext(C,'CUR',b[0]+2,b[1]-2,b[2]+2,b[3]-2)

print("=== SECONDARY BUTTON border box (lum<245 outside-in) ===")
for px,lab,xa,xb in ((R,'REF',712,870),(C,'CUR',712,870)):
    xs_,xe_,ys_,ye_=9999,-1,9999,-1
    for y in range(450,535):
        for x in range(xa,xb):
            if lum(px[x,y])<246:
                xs_=min(xs_,x);xe_=max(xe_,x);ys_=min(ys_,y);ye_=max(ye_,y)
    print(f"  {lab} SECONDARY box x {xs_}..{xe_} (w={xe_-xs_+1})  y {ys_}..{ye_} (h={ye_-ys_+1})")
print("=== SECONDARY BUTTON label ink ===")
darktext(R,'REF',730,850,460,520); darktext(C,'CUR',730,850,460,520)

print("=== EYEBROW parts (band y=170..192) ===")
for px,lab in ((R,'REF'),(C,'CUR')):
    runs=[];start=None
    for x in range(600,845):
        ink=any(lum(px[x,y])<200 for y in range(168,195))
        if ink and start is None: start=x
        elif not ink and start is not None:
            runs.append((start,x-1));start=None
    # merge runs closer than 4px = same word
    merged=[]
    for r in runs:
        if merged and r[0]-merged[-1][1]<=4: merged[-1]=(merged[-1][0],r[1])
        else: merged.append(list(r) if False else (r[0],r[1]))
        if merged and len(merged)>1 and merged[-1][0]-merged[-2][1]<=4:
            merged[-2]=(merged[-2][0],merged[-1][1]);merged.pop()
    print(f"  {lab} word runs: {merged}")

print("=== TEXT COLORS (darkest pixel per element) ===")
for px,lab in ((R,'REF'),(C,'CUR')):
    def dk(x0,x1,y0,y1):
        best=None
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):
                p=px[x,y]
                if best is None or lum(p)<lum(best): best=p
        return best
    print(f"  {lab} eyebrow'New'  {dk(628,660,170,192)}")
    print(f"  {lab} eyebrow rest  {dk(665,812,170,192)}")
    print(f"  {lab} heading       {dk(390,1055,230,350)}")
    print(f"  {lab} description   {dk(410,1030,382,432)}")
    print(f"  {lab} metadata      {dk(580,860,538,558)}")
