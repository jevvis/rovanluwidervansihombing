# Berkas klien -> public/galeri/*.webp. python -I alat/olah-aset.py <folder berkas> <folder keluar> [potret|foto|baru|sertifikat|lembar]
import sys,os,fitz
from PIL import Image,ImageOps,ImageFilter,ImageEnhance
import pillow_heif;pillow_heif.register_heif_opener()
S,G=sys.argv[1]+'/',sys.argv[2]+'/';mau=sys.argv[3:] or ['potret','foto','baru','sertifikat','lembar']
buka=lambda n:ImageOps.exif_transpose(Image.open(S+n)).convert('RGB')
def kecil(i,w):z=min(1,w/i.width);return i.resize((round(i.width*z),round(i.height*z)),Image.LANCZOS)
def simpan(i,n,q=82):i.save(G+n,quality=q,method=6);print(n,i.size,os.path.getsize(G+n))
def buram(i,k):
    w,h=i.size
    for a,b,c,d in k:
        r=(int(a*w),int(b*h),int(c*w),int(d*h));p=i.crop(r);p=p.resize((max(1,p.width//28),max(1,p.height//14))).resize(p.size,Image.BICUBIC).filter(ImageFilter.GaussianBlur(6));i.paste(p,r)
    return i
def pdf(n,h=0,w=1500):q=fitz.open(S+n)[h];x=q.get_pixmap(matrix=fitz.Matrix(w/q.rect.width,w/q.rect.width));return Image.frombytes('RGB',(x.width,x.height),x.samples)
if 'potret' in mau:
    from rembg import remove,new_session
    ses=new_session('birefnet-portrait')
    for n,k,o in [('Copy of P4170210-1.jpg',(840,1580,1900,2960),'potret.webp'),('IMG_0481.JPEG',(850,2050,1750,3400),'potret2.webp')]:
        i=buka(n).crop(k);i=ImageEnhance.Brightness(i).enhance(1.05);i=ImageEnhance.Contrast(i).enhance(1.03)
        i=remove(i,session=ses,post_process_mask=False);k=i.getchannel('A').point(lambda v:255 if v>24 else 0).getbbox();simpan(i.crop(k),o,90)
if 'foto' in mau:
    for n,k,o,b in [('foto magang PLN UP Muara Tawar.jpeg',(880,1220,3080,2870),'tawar.webp',[]),('IMG_4566.JPG.jpeg',(420,960,2540,3080),'belawan.webp',[]),
      ('IMG_6516.JPG.jpeg',(0,800,5184,3300),'kunjungan.webp',[]),('IMG_0260.JPG.jpeg',(20,180,900,1180),'desalinasi.webp',[]),('IMG_0057.JPG.jpeg',(560,200,4640,3085),'wisuda.webp',[]),('Screenshot (85).png',(800,294,1640,880),'tws.webp',[])]:
        simpan(buram(kecil(buka(n).crop(k),1300),b),o)
if 'baru' in mau:
    for n,k,o,w in [('IMG_7280.HEIC',(0,0,3024,4032),'lap-impeller.webp',1300),('IMG_7180.HEIC',(0,150,3024,3930),'lap-baut.webp',1000),('IMG_7126.HEIC',(180,430,2760,3655),'lap-kanal.webp',1000),
      ('IMG_0715.JPEG',(0,1080,3024,3300),'kincir.webp',1200),('IMG_1626.JPG.jpeg',(100,900,3860,2750),'pengabdian.webp',1300)]:simpan(kecil(buka(n).crop(k),w),o)
    i=buka('87021a43-bf63-4e03-a610-4754198b0803.jpg');simpan(i.resize((998,748),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,45,2)),'lab.webp',86)
if 'sertifikat' in mau:
    for n,o,b in [('SERTIFIKAT KOMPETENSI AK3U BNSP ROVAN LUWID ERVAN SIHOMBING.PDF','ak3u',[(0,.015,.18,.06),(.69,.015,.94,.085),(.28,.236,.68,.262),(.28,.346,.68,.378)]),
      ('PELATIHAN AK3U BNSP ROVAN LUWID ERVAN SIHOMBING.pdf','ak3u-stt',[(.36,.275,.66,.318)]),('Traning AK3U Nagan ROVAN LUWID ERVAN SIHOMBING.pdf','ak3u-nagan',[(.33,.35,.67,.378)]),
      ('Sertifikat Magang 1 Bulan.pdf','kp',[(.42,.228,.7,.272),(.46,.475,.64,.53)]),('SERTIFIKAT ASLAB ROVAN 2023.jpg','aslab23',[]),('SERTIFIKAT ASLAB ROVAN 2024.jpg','aslab24',[]),
      ('Sertifikat Tim Aquatic Pioneers.pdf','ideathon',[(.34,.365,.67,.4)]),('Sertifikat ONMIPA.pdf','onmipa',[(.34,.305,.66,.345),(.86,.7,.98,.87),(.38,.868,.63,.9)]),
      ('Sertifikat Seminar UI Rovan.pdf','hpc',[]),('Sertifikat Seminar UKI Rovan.pdf','risiko',[]),('SERTIFIKAT PESERTA LKMM TD 2023 Rovan.pdf','lkmm',[(.35,.275,.67,.315)]),('SERTFIKAT LDKM HMM 2024 Rovan.pdf','ldkm',[(.34,.2,.7,.245)])]:
        i=buka(n) if n.endswith('jpg') else pdf(n)
        if o=='ideathon':i=i.rotate(180)
        i=buram(kecil(i,1500),b)
        if o=='ideathon':i=i.crop((int(i.width*.035),int(i.height*.07),int(i.width*.965),int(i.height*.93)))
        simpan(kecil(i,1200),'s-'+o+'.webp',80)
if 'lembar' in mau:
    for h in range(7):i=pdf('ETIKET ROBOT PEMBERSIH SAMPAH KELOMPOK 2.pdf',h,1800).convert('L').convert('RGB');simpan(i,f'lembar-{h+1}.webp',70);i=i.crop((88,216,1704,(1705 if h==0 else 2180)));k=ImageOps.invert(i.convert('L')).point(lambda v:255 if v>40 else 0).getbbox();print('isi',h+1,k,i.size);ImageOps.expand(i.crop(k),48,'white').save(G+f'gb-{h+1}.webp',quality=78,method=6)
