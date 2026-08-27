from PIL import Image
im=Image.open('calib.png').convert('RGB'); px=im.load(); W,H=im.size
lum=lambda p:(p[0]*299+p[1]*587+p[2]*114)//1000
labels=["H 63/700/-.02 into","H 64/700/-.02 into","H 64/700/-.025 into","H 64/700/-.03 into",
"H 65/700/-.025 into","H 64/800/-.025 into","H 64/700/-.025 Turn","H 64/700/-.02 Turn","H 64/800/-.025 Turn",
"D 18/400 L1","D 18/400 L2","B 16/600 View","B 16/500 View","B 15/600 View",
"B 16/600 Start","B 16/500 Start","B 15/600 Start",
"E 13/600 New","E 14/600 New","E 14/700 New","E 14/400 rest","E 14/500 rest","E 13/500 rest","M 14/400 meta"]
i=0
for r in range(len(labels)):
    y0,y1=r*90,r*90+89
    xs,xe,ys,ye=9999,-1,9999,-1
    for y in range(y0,min(y1+1,H)):
        for x in range(W):
            if lum(px[x,y])<200:
                xs=min(xs,x);xe=max(xe,x);ys=min(ys,y);ye=max(ye,y)
    if xe<0: print(f"{labels[r]:<24} (empty)"); continue
    print(f"{labels[r]:<24} inkW={xe-xs+1:<5} inkH={ye-ys+1:<4} x0={xs}")
