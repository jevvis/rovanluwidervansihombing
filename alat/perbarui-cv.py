# CV klien + dua tambahan yang diminta (pengabdian, robot). Halaman 1 hanya ditambah link portofolio; halaman 2 ditulis ulang di posisi yang sama, bagian bawah turun.
# python -I alat/perbarui-cv.py <cv asli> <cv baru>
import fitz,sys
F='C:/flutter-sdk/flutter/bin/cache/artifacts/material_fonts/roboto-%s.ttf'
jenis={'Roboto-Regular':'regular','Roboto-Bold':'bold','Roboto-Italic':'italic','Roboto-BoldItalic':'bolditalic'}
font={k:fitz.Font(fontfile=F%v) for k,v in jenis.items()};font['SymbolMT']=fitz.Font(fontfile='C:/Windows/Fonts/arial.ttf')
a=fitz.open(sys.argv[1]);p=a[1];h2=fitz.open();n=h2.new_page(width=p.rect.width,height=p.rect.height);T=fitz.TextWriter(n.rect)
Y0,D,S=405,135.4,9.48
tulis=lambda x,y,t,f,s=S:T.append((x,y),t,font=font[f],fontsize=s)
for q in p.get_text('rawdict')['blocks']:
    for l in q.get('lines',[]):
        for s in l['spans']:
            f=s['font'] if s['font'] in font else 'Roboto-Regular';kata,x=[],None
            for c in s['chars']+[None]:
                if c is None or c['c']==' ':
                    if kata:tulis(x[0],x[1]+(D if x[1]>Y0 else 0),''.join(kata)+(' ' if c else ''),f,s['size'])
                    kata=[]
                else:
                    if not kata:x=c['origin']
                    kata.append('•' if s['font']=='SymbolMT' else c['c'])
def garis(y):n.draw_line((35,y),(567.3,y),width=1.5)
for g in p.get_drawings():y=g['rect'].y0;garis(y+(D if y>Y0 else 0))
def rata(y,baris):
    tulis(35,y,'• ','SymbolMT',9.96);w=lambda t:font['Roboto-Regular'].text_length(t,S);kata=baris.split();L,k=[],[]
    for t in kata:
        if w(' '.join(k+[t]))>518:L.append(k);k=[]
        k.append(t)
    for i,k in enumerate(L+[k]):
        sela=(518.1-sum(map(w,k)))/(len(k)-1) if i<len(L) else w(' ');x=49.2
        for t in k:tulis(x,y,t+' ','Roboto-Regular');x+=w(t)+sela
        y+=11.4
    assert len(L)==1,L
kanan=lambda y,t:tulis(567.2-font['Roboto-Bold'].text_length(t,S),y,t,'Roboto-Bold')
tulis(35,418.3,'PENGABDIAN MASYARAKAT HIMPUNAN MAHASISWA MESIN ITPLN','Roboto-Bold');tulis(35,429.7,'Anggota Perlengkapan','Roboto-Bold')
rata(442.2,'Menjadi anggota tim perlengkapan pada kegiatan pengabdian masyarakat di Kabupaten Bogor serta ikut mengerjakan perakitan kincir air bersama tim.')
tulis(35,474,'PROYEK','Roboto-Bold');garis(481.9);tulis(35,497,'ROBOT PEMBERSIH SAMPAH','Roboto-Bold');kanan(497,'Juli 2025');tulis(35,508.4,'Proyek Kelompok Mata Kuliah Capstone Design','Roboto-Bold')
rata(520.9,'Menggambar rakitan dan komponen robot dalam 7 lembar gambar kerja yang menjadi bagian dari pembuatan robot bersama kelompok, dari perakitan rangka hingga uji coba.')
T.write_text(n);h2.subset_fonts();b=fitz.open();b.insert_pdf(a,from_page=0,to_page=0);b.insert_pdf(h2)
# Halaman 1 hanya ditambah satu baris: link portofolio yang bisa diklik, di bawah baris kontak.
U='https://rovanluwidervansihombing.vercel.app';h1=fitz.open();m=h1.new_page(width=p.rect.width,height=p.rect.height);A,B='Portofolio: ',U[8:]
w=lambda t:font['Roboto-Bold'].text_length(t,9.96);x=(m.rect.width-w(A+B))/2;x2=x+w(A)
for x0,t,warna in((x,A,(0,0,0)),(x2,B,(5/255,99/255,193/255))):W=fitz.TextWriter(m.rect,color=warna);W.append((x0,71.5),t,font=font['Roboto-Bold'],fontsize=9.96);W.write_text(m)
m.draw_line((x2,73),(x2+w(B),73),color=(5/255,99/255,193/255),width=.5);h1.subset_fonts()
b[0].show_pdf_page(b[0].rect,h1,0);b[0].insert_link({'kind':fitz.LINK_URI,'from':fitz.Rect(x2,62,x2+w(B),74),'uri':U})
b.set_metadata({k:v for k,v in a.metadata.items() if k in('title','author')});b.save(sys.argv[2],garbage=4,deflate=True)
