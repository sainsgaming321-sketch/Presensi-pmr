from PIL import Image, ImageDraw, ImageFilter, ImageFont
import math, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAVY=(10,23,48); NAVY2=(18,42,82); RED=(200,16,46); MAROON=(122,16,38); GOLD=(201,150,44); GOLD2=(232,184,92); CREAM=(245,238,220)

def bg(w,h):
    im=Image.new('RGB',(w,h),NAVY); px=im.load(); cx,cy=w/2,h/2; mx=math.hypot(cx,cy)
    for y in range(h):
        for x in range(w):
            d=math.hypot(x-cx,y-cy)/mx
            t=max(0,1-d)**1.6
            px[x,y]=tuple(int(NAVY[i]+(NAVY2[i]-NAVY[i])*t) for i in range(3))
    return im.convert('RGBA')

def leaf(size,color):
    im=Image.new('RGBA',(size,size),(0,0,0,0)); d=ImageDraw.Draw(im)
    pts=[]
    for i in range(21):
        t=i/20; x=size*.5+size*.34*__import__('math').sin(3.14159*t); pts.append((x,size*t))
    for i in range(20,-1,-1):
        t=i/20; x=size*.5-size*.34*__import__('math').sin(3.14159*t); pts.append((x,size*t))
    d.polygon(pts,fill=color+(255,))
    return im

def logo(size,transparent=False,scale=1.0):
    S=1024; im=Image.new('RGBA',(S,S),(0,0,0,0)) if transparent else bg(S,S)
    # glow
    glow=Image.new('RGBA',(S,S),(0,0,0,0)); gd=ImageDraw.Draw(glow)
    gd.ellipse([S*.28,S*.28,S*.72,S*.72],fill=(255,90,40,90)); glow=glow.filter(ImageFilter.GaussianBlur(70)); im.alpha_composite(glow)
    d=ImageDraw.Draw(im); cx=cy=S/2; R=S*.40*scale
    # inner gold circle
    d.ellipse([cx-R*.86,cy-R*.86,cx+R*.86,cy+R*.86],outline=GOLD+(255,),width=max(3,int(S*.004)))
    # leaves ring 36
    cols=[MAROON,GOLD2,RED,GOLD]
    for i in range(36):
        a=math.radians(i*10-90); x=cx+math.cos(a)*R; y=cy+math.sin(a)*R
        ls=int(S*.105*scale); lf=leaf(ls,cols[i%4]).rotate(-math.degrees(a)-90,expand=True,resample=Image.BICUBIC)
        im.alpha_composite(lf,(int(x-lf.width/2),int(y-lf.height/2)))
    d=ImageDraw.Draw(im)
    # isen dots
    for i in range(12):
        a=math.radians(i*30+15); x=cx+math.cos(a)*R*.76; y=cy+math.sin(a)*R*.76; r=S*.008
        d.ellipse([x-r,y-r,x+r,y+r],fill=GOLD2+(255,))
    # top flower
    for i in range(5):
        a=math.radians(i*72-90); x=cx+math.cos(a)*S*.028; y=cy-R+math.sin(a)*S*.028; r=S*.020
        d.ellipse([x-r,y-r,x+r,y+r],fill=RED+(255,))
    d.ellipse([cx-8,cy-R-8,cx+8,cy-R+8],fill=GOLD2+(255,))
    # red cross rounded
    w=S*.17*scale; l=S*.46*scale; rad=S*.035
    d.rounded_rectangle([cx-w/2,cy-l/2,cx+w/2,cy+l/2],radius=rad,fill=RED+(255,))
    d.rounded_rectangle([cx-l/2,cy-w/2,cx+l/2,cy+w/2],radius=rad,fill=RED+(255,))
    return im.resize((size,size),Image.LANCZOS)

def save(im,path):
    os.makedirs(os.path.dirname(path),exist_ok=True); im.save(path); print(path,im.size)

# web icons
save(logo(192),f'{ROOT}/public/icon-192.png')
save(logo(512),f'{ROOT}/public/icon-512.png')
# maskable: logo smaller on navy
m=bg(512,512); m.alpha_composite(logo(400,transparent=True),(56,56)); save(m,f'{ROOT}/public/icon-maskable-512.png')
save(logo(1024),f'{ROOT}/assets/logo-siaga-delta.png')
# android mipmaps
dens={'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192}
for dn,s in dens.items():
    base=f'{ROOT}/android/app/src/main/res/mipmap-{dn}'
    save(logo(s),f'{base}/ic_launcher.png')
    # round
    r=logo(s); mask=Image.new('L',(s,s),0); ImageDraw.Draw(mask).ellipse([0,0,s,s],fill=255)
    out=Image.new('RGBA',(s,s),(0,0,0,0)); out.paste(r,(0,0),mask); save(out,f'{base}/ic_launcher_round.png')
    # adaptive foreground 2.25x, logo in safe zone
    fs=int(s*2.25); fg=Image.new('RGBA',(fs,fs),(0,0,0,0)); inner=logo(int(fs*.72),transparent=True)
    fg.alpha_composite(inner,((fs-inner.width)//2,(fs-inner.height)//2)); save(fg,f'{base}/ic_launcher_foreground.png')
# ikon kecil notifikasi (siluet palang putih transparan, cadangan raster)
for dn,s in {'mdpi':24,'hdpi':36,'xhdpi':48,'xxhdpi':72,'xxxhdpi':96}.items():
    im=Image.new('RGBA',(s,s),(0,0,0,0)); d=ImageDraw.Draw(im)
    a=s*0.375; b=s*0.625; c=s*0.125; e=s*0.875
    d.rectangle([a,c,b,e],fill=(255,255,255,255)); d.rectangle([c,a,e,b],fill=(255,255,255,255))
    save(im,f'{ROOT}/android/app/src/main/res/drawable-{dn}/ic_stat_siaga.png')
# splash
def font(sz,bold=True):
    for p in ['/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']:
        if os.path.exists(p): return ImageFont.truetype(p,sz)
    return ImageFont.load_default()
def splash(w,h,path):
    im=bg(w,h); d=ImageDraw.Draw(im); ls=int(min(w,h)*.52); lg=logo(ls,transparent=True)
    x=(w-ls)//2; y=int(h*.5-ls*.62); im.alpha_composite(lg,(x,y)); d=ImageDraw.Draw(im)
    t1='SIAGA DELTA'; f1=font(max(18,int(min(w,h)*.075)))
    tw=d.textlength(t1,font=f1); d.text(((w-tw)/2,y+ls+min(w,h)*.04),t1,font=f1,fill=CREAM)
    t2='PMR DELTA · SMAN 8 KABUPATEN TANGERANG'; f2=font(max(11,int(min(w,h)*.032)),False)
    tw=d.textlength(t2,font=f2); d.text(((w-tw)/2,y+ls+min(w,h)*.15),t2,font=f2,fill=GOLD2)
    save(im.convert('RGB'),path)
sizes={'drawable/splash.png':(480,320)}
for dn,(pw,ph) in {'mdpi':(320,480),'hdpi':(480,800),'xhdpi':(720,1280),'xxhdpi':(960,1600),'xxxhdpi':(1280,1920)}.items():
    splash(pw,ph,f'{ROOT}/android/app/src/main/res/drawable-port-{dn}/splash.png')
    splash(ph,pw,f'{ROOT}/android/app/src/main/res/drawable-land-{dn}/splash.png')
splash(480,320,f'{ROOT}/android/app/src/main/res/drawable/splash.png')
print('done')
