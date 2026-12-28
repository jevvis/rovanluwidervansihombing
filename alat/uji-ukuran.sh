# Teks terpotong untuk satu ukuran: sh alat/uji-ukuran.sh <lebar> <tinggi> <id|en>
export PATH="/c/Program Files/nodejs:$PATH"
node alat/adegan.mjs uji/x $1 $2 $3 1500 "js:$(cat alat/potong.js)" | grep -v undefined
