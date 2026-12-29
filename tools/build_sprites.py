import numpy as np, sys, json
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
HEX = """24151B 3A2326 572D2A 76402E 995A37 C1814A E3AE72 F8D5A1 FFF0D2 4A171F 701F2A A12E31 C94436 E45D42 F17B58
6E4821 A46C26 D69A32 F4C553 FFE38A FFF4BD 22453E 32685A 4A9075 76B99A B8D9BB 22394D 355E78 5592A6 91C2CB C9DDE2 F5F3E8 E8838F F7B9B8 F08A1D""".split()
PAL = np.array([[int(h[i:i+2],16) for i in (0,2,4)] for h in HEX], float)
def oklab(rgb):
    c = rgb/255.0
    c = np.where(c<=0.04045, c/12.92, ((c+0.055)/1.055)**2.4)
    M1=np.array([[0.4122214708,0.5363325363,0.0514459929],[0.2119034982,0.6806995451,0.1073969566],[0.0883024619,0.2817188376,0.6299787005]])
    M2=np.array([[0.2104542553,0.7936177850,-0.0040720468],[1.9779984951,-2.4285922050,0.4505937099],[0.0259040371,0.7827717662,-0.8086757660]])
    return np.cbrt(c@M1.T)@M2.T
PLAB = oklab(PAL)
PINK = [HEX.index('E8838F'), HEX.index('F7B9B8')]
def quant(rgb, pinks=False, orange=False):
    lab = oklab(rgb)
    d = ((lab[...,None,:]-PLAB)**2).sum(-1)
    if not pinks: d[...,PINK] = 9
    if not orange: d[...,HEX.index("F08A1D")] = 9
    return d.argmin(-1)
def load(name, cell=None):
    im = Image.open(f"{SRC}/{name}.png").convert('RGBA')
    if cell: im = im.crop(cell)
    a = np.array(im).astype(float)
    a[...,3] = np.where(a[...,3]>127, 255, 0)
    ys,xs = np.nonzero(a[...,3])
    return a[ys.min():ys.max()+1, xs.min():xs.max()+1]
def shrink(a, w=None, h=None):
    H,W = a.shape[:2]
    if w: h = max(1, round(H*w/W))
    else: w = max(1, round(W*h/H))
    pm = a.copy(); pm[...,:3] *= a[...,3:]/255
    ch = [np.array(Image.fromarray(pm[...,i].astype(np.float32), 'F').resize((w,h), Image.BOX)) for i in range(4)]
    out = np.stack(ch,-1)
    al = out[...,3]
    out[...,:3] /= np.maximum(al[...,None]/255, 1e-6)
    return np.clip(out[...,:3],0,255), al>127
def despeckle(idx, mask, region, passes=2):
    # replace pixels that have few same-coloured neighbours by the local majority (flattens mottled wood)
    H,W = idx.shape
    for _ in range(passes):
        new = idx.copy()
        for y in range(1,H-1):
            for x in range(1,W-1):
                if not (mask[y,x] and region[y,x]): continue
                nb = idx[y-1:y+2, x-1:x+2][mask[y-1:y+2, x-1:x+2]]
                vals,c = np.unique(nb, return_counts=True)
                same = (nb==idx[y,x]).sum()-1
                if same <= 2 and c.max() >= 4: new[y,x] = vals[c.argmax()]
        idx = new
    return idx
def save(name, idx, mask):
    rgba = np.zeros(idx.shape+(4,), np.uint8)
    rgba[...,:3] = PAL[idx]; rgba[...,3] = mask*255
    rgba[~mask] = 0
    Image.fromarray(rgba).save(f"{OUT}/{name}.png")
    return (idx.shape[1], idx.shape[0])
sizes = {}
def sprite(out, src, w=None, h=None, pinks=False, pre=None, orange=False):
    a = load(src)
    if pre: a = pre(a)
    rgb, m = shrink(a, w, h)
    sizes[out] = save(out, quant(rgb, pinks, orange), m)
def bluerobe(a):
    r,g,b = a[...,0],a[...,1],a[...,2]
    blue = (b > r+25) & (b > g+15)
    L = oklab(a[...,:3])[...,0]
    out = a.copy()
    for lo,hi,col in ((-1,0.36,'22394D'),(0.36,0.48,'355E78'),(0.48,2,'5592A6')):
        s = blue & (L>lo) & (L<=hi)
        out[s,:3] = [int(col[i:i+2],16) for i in (0,2,4)]
    return out
# shrine: mottled wood cleanup on the lower (altar) part and red walls
a = load('shrine'); rgb, m = shrink(a, w=300); idx = quant(rgb)
region = np.zeros(m.shape, bool); region[int(m.shape[0]*0.36):, :] = True
idx = despeckle(idx, m, region, 3)
# flatten the noisy centre plank of the altar base
H = m.shape[0]
sizes['shrine'] = save('shrine', idx, m)
sprite('than_tai','than_tai', w=66, pre=bluerobe)
sprite('ong_dia','ong_dia', w=66)
sprite('bat_huong','bat_huong', w=50)
sprite('ong_xam','ong_xam', w=24)
sprite('the_xam','the_xam', h=76)
sprite('mo','mo', w=52)
sprite('dui_mo','dui_mo', w=28)
sprite('tay_lay','tay_lay', w=34)
sprite('binh_hoa','binh_hoa', w=42, pinks=True)
sprite('mam_qua','mam_qua', w=50, orange=True)
sprite('chan_den','chan_den', w=20)
sprite('ban_tra','ban_tra', w=128)
sprite('khay_nuoc','khay_nuoc', w=92)
sprite('coc_vang','coc_vang', w=56)
W,Hh = Image.open(f"{SRC}/icons.png").size
names = ['shop','grid','pin','rocket','minus','plus','bell','close']
for i,n in enumerate(names):
    cx, cy = i%4, i//4
    a = load('icons', (cx*W//4, cy*Hh//2, (cx+1)*W//4, (cy+1)*Hh//2))
    rgb,m = shrink(a, w=24) if a.shape[1]>=a.shape[0] else shrink(a, h=24)
    sizes['ic_'+n] = save('ic_'+n, quant(rgb), m)
print(sizes)
