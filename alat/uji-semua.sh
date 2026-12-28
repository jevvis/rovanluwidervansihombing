# Potret seluruh halaman: sh alat/uji-semua.sh <folder> <lebar> <tinggi> <id|en> [kolom] [lebar kolom]
export PATH="/c/Program Files/nodejs:$PATH"; o=$1; W=$2; H=$3; L=$4; mkdir -p "$o"
A="js:void(document.documentElement.style.scrollBehavior='auto')"
G(){ echo "js:void(scrollTo(0,document.querySelector('$1').getBoundingClientRect().top+scrollY+$2*innerHeight))"; }
node alat/adegan.mjs "$o/$W-$L-a" $W $H $L "$A" 2200 foto 3200 foto "$(G '#langkah-0' .12)" 500 foto "$(G '#langkah-1' .12)" 500 foto "$(G '#langkah-2' .12)" 500 foto "$(G '#langkah-3' .12)" 500 foto "$(G '#langkah-4' .12)" 500 foto &
node alat/adegan.mjs "$o/$W-$L-b" $W $H $L "$A" 300 "$(G '#pengalaman' 0)" 900 foto "$(G '#pengalaman' .9)" 700 foto "$(G '#pengalaman' 1.8)" 700 foto "$(G '#pengalaman' 2.7)" 700 foto "$(G '#pengalaman' 3.6)" 700 foto "$(G '#sertifikat' 0)" 900 foto "$(G '#sertifikat' .9)" 700 foto "$(G '#keahlian' 0)" 500 foto "$(G '#keahlian' .8)" 500 foto "$(G '#gambar' 0)" 500 foto "$(G '#gambar' .8)" 500 foto "$(G '#kontak' 0)" 900 foto "$(G '#kontak' .6)" 500 foto &
wait
python alat/lembar.py "$o/_$W-$L-1.jpg" ${5:-2} ${6:-960} "$o/$W-$L-a*" & python alat/lembar.py "$o/_$W-$L-2.jpg" ${5:-3} ${7:-660} "$o/$W-$L-b*" & wait
