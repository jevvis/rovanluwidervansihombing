# Lembar kontak: python alat/lembar.py <keluar> <kolom> <lebar> <pola...>
import cv2,glob,sys,numpy as np
o,k,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);f=[cv2.imread(x) for q in sys.argv[4:] for x in sorted(glob.glob(q))];h=int(f[0].shape[0]*w/f[0].shape[1]);f=[cv2.resize(x,(w,h),interpolation=cv2.INTER_AREA) for x in f]
while len(f)%k:f.append(np.zeros_like(f[0]))
cv2.imwrite(o,np.vstack([np.hstack(f[i:i+k]) for i in range(0,len(f),k)]))
