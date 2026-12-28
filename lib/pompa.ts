// Model pompa sentrifugal + motor: bentuk, hitungan alignment, dan penggambar WebGL2. Sumbu poros = x, atas = z, satuan bebas.
export type Pandang = { p: number; buka: number; pindai: number; t: number; putar: number; geserX: number; geserY: number; skala: number; dy: number; dz: number; sudut: number; sapu: number }
export const halus = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
// Alignment (mm). Motor awalnya 0,42 terlalu rendah dan 0,30 terlalu ke belakang. Pembacaan rim dial dinolkan di atas.
export const TURUN = 0.42, GESER = 0.3, BATAS = 0.05
export const selisih = (ganjal: number, samping: number) => { const dz = +(ganjal - TURUN).toFixed(3), dy = +(GESER + samping).toFixed(3); return { dz, dy, r: Math.hypot(dz, dy) } }
export const baca = (dz: number, dy: number, a: number) => dz * Math.cos(a) + dy * Math.sin(a) - dz

type P = { n: string; w: number[]; s: number[]; g: number[]; u: number[]; ikut?: 'pompa' | 'motor' | 'badan'; kilap?: number; a?: number; j?: number }
const TAU = Math.PI * 2, bagian: P[] = []
const baru = (n: string, w: number[], u: number[], o: Partial<P> = {}): P => { const q = { n, w, u, s: [], g: [], ...o } as P; bagian.push(q); return q }
const segi = (q: P, a: number[], b: number[], c: number[], na: number[], nb = na, nc = na) => q.s.push(...a, ...na, ...b, ...nb, ...c, ...nc)
const ruas = (q: P, a: number[], b: number[]) => q.g.push(...a, 0, 0, 1, ...b, 0, 0, 1)
// Benda putar: profil [posisi sepanjang sumbu, jari-jari]
function bubut(q: P, pr: number[][], sg = 48, ax: 'x' | 'z' | 'y' = 'x', c = [0, 0, 0], rusuk = 4) {
  const T = (l: number, r: number, a: number) => { const m = r * Math.cos(a), n = r * Math.sin(a); return ax === 'x' ? [c[0] + l, c[1] + m, c[2] + n] : ax === 'z' ? [c[0] + m, c[1] + n, c[2] + l] : [c[0] + m, c[1] + l, c[2] + n] }
  const N = (dl: number, dr: number, a: number) => { const h = Math.hypot(dl, dr) || 1, l = -dr / h, r = dl / h, m = r * Math.cos(a), n = r * Math.sin(a); return ax === 'x' ? [l, m, n] : ax === 'z' ? [m, n, l] : [m, l, n] }
  for (let i = 0; i < pr.length; i++) for (let k = 0; k < sg; k++) { const a = (k / sg) * TAU, b = ((k + 1) / sg) * TAU, [l1, r1] = pr[i]
    if (r1 > 2 && sg > 8) ruas(q, T(l1, r1, a), T(l1, r1, b)); if (i === pr.length - 1) continue
    const [l2, r2] = pr[i + 1], na = N(l2 - l1, r2 - r1, sg < 8 ? (a + b) / 2 : a), nb = N(l2 - l1, r2 - r1, sg < 8 ? (a + b) / 2 : b); segi(q, T(l1, r1, a), T(l1, r1, b), T(l2, r2, b), na, nb, nb); segi(q, T(l1, r1, a), T(l2, r2, b), T(l2, r2, a), na, nb, na)
    if (k % Math.max(1, Math.round(sg / rusuk)) === 0) ruas(q, T(l1, r1, a), T(l2, r2, a)) }
}
function balok(q: P, a: number[], b: number[]) {
  const v = (i: number) => [i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]]
  for (const [i, j, k, l, n] of [[0, 1, 5, 4, [0, -1, 0]], [2, 3, 7, 6, [0, 1, 0]], [0, 2, 6, 4, [-1, 0, 0]], [1, 3, 7, 5, [1, 0, 0]], [4, 5, 7, 6, [0, 0, 1]], [0, 1, 3, 2, [0, 0, -1]]] as [number, number, number, number, number[]][]) { segi(q, v(i), v(j), v(k), n); segi(q, v(i), v(k), v(l), n) }
  for (const [i, j] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) ruas(q, v(i), v(j))
}
// Lembaran mengikuti garis di bidang y-z, dipanjangkan sepanjang x
function lembar(q: P, L: number[][], x0: number, x1: number, tepi = true) {
  for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [0, (b[1] - a[1]) / h, -(b[0] - a[0]) / h], A = [x0, ...a], B = [x0, ...b], C = [x1, ...b], D = [x1, ...a]; segi(q, A, B, C, n); segi(q, A, C, D, n); if (tepi) { ruas(q, A, B); ruas(q, D, C) } }
}
const baut = (q: P, x: number, r: number, n: number, p = 5, ax: 'x' | 'z' = 'x', c = [0, 0, 0], jr = 5) => { for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, m = r * Math.cos(a), k = r * Math.sin(a); bubut(q, [[0, 0], [0, jr], [p, jr], [p, 0]], 6, ax, ax === 'x' ? [x, m, k] : [c[0] + m, c[1] + k, x]) } }
const BIRU = [38, 98, 236], BAJA = [172, 181, 193], GELAP = [66, 78, 98], PERUNGGU = [240, 146, 88], TUA = [44, 50, 62]

const alas = baru('alas', TUA, [0, 0, -46]); balok(alas, [-300, -78, -112], [268, 78, -96]); balok(alas, [70, -66, -96], [232, -34, -94]); balok(alas, [70, 34, -96], [232, 66, -94])
const rumah = baru('rumah', BIRU, [-210, 0, 0], { ikut: 'badan', kilap: 0.7 })
{ // Rumah siput: penampang elips yang membesar sampai pipa tekan
  const S = 72, K = 16, luar = (a: number) => 74 + (28 * a) / TAU, pusat = (a: number, b: number) => { const o = luar(a), rc = (54 + o) / 2, h = (o - 54) / 2, r = rc + h * Math.cos(b); return { v: [-178 + 27 * Math.sin(b), r * Math.cos(a), r * Math.sin(a)], n: [Math.sin(b), Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a)] } }
  for (let i = 0; i < S; i++) for (let k = 0; k < K; k++) { const a = (i / S) * TAU, b = ((i + 1) / S) * TAU, c = (k / K) * TAU, d = ((k + 1) / K) * TAU, A = pusat(a, c), B = pusat(b, c), C = pusat(b, d), D = pusat(a, d); segi(rumah, A.v, B.v, C.v, A.n, B.n, C.n); segi(rumah, A.v, C.v, D.v, A.n, C.n, D.n); if (k % 4 === 0) ruas(rumah, A.v, B.v); if (i % 9 === 0) ruas(rumah, A.v, D.v) }
  bubut(rumah, [[-196, 64], [-206, 58], [-206, 36], [-252, 34], [-252, 55], [-264, 55], [-264, 29], [-222, 29]]); baut(rumah, -270, 44, 8)
  bubut(rumah, [[0, 25], [96, 25], [126, 26], [126, 46], [138, 46], [138, 22], [100, 22]], 40, 'z', [-178, 78, 0]); baut(rumah, 138, 36, 8, 5, 'z', [-178, 78, 0]); balok(rumah, [-196, -34, -96], [-160, 34, -84]) }
const sudu = baru('sudu', PERUNGGU, [-118, 0, 0], { ikut: 'pompa', kilap: 0.8 }); bubut(sudu, [[-164, 0], [-164, 62], [-168, 62], [-168, 16], [-184, 13], [-184, 0]])
for (let i = 0; i < 6; i++) { const L: number[][] = []; for (let k = 0; k <= 12; k++) { const u = k / 12, r = 16 + 45 * u, a = (i / 6) * TAU - u * 1.25; L.push([r * Math.cos(a), r * Math.sin(a)]) } lembar(sudu, L, -168, -190); lembar(sudu, L.map(([y, z]) => [y * 0.985, z * 0.985 + 1.5]), -168, -190, false) }
const tutup = baru('tutup', BAJA, [-52, 0, 0], { ikut: 'badan' }); bubut(tutup, [[-158, 12], [-158, 60], [-150, 60], [-150, 76], [-138, 76], [-138, 34], [-122, 30], [-122, 12]]); baut(tutup, -138, 67, 10)
const poros = baru('poros', [206, 213, 222], [0, 0, 0], { ikut: 'pompa', kilap: 1 }); bubut(poros, [[-186, 0], [-186, 7], [-160, 7], [-160, 11], [-24, 11], [-24, 9], [10, 9], [10, 0]], 28)
const dudukan = baru('dudukan', GELAP, [22, 0, 0], { ikut: 'badan' }); bubut(dudukan, [[-122, 12], [-122, 42], [-108, 42], [-102, 33], [-48, 33], [-44, 40], [-30, 40], [-30, 12]]); balok(dudukan, [-104, -34, -96], [-52, 34, -84]); balok(dudukan, [-88, -12, -84], [-66, 12, -28])
const kopA = baru('kopA', BAJA, [58, 0, 0], { ikut: 'pompa' }); bubut(kopA, [[-14, 0], [-14, 18], [-2, 18], [-2, 32], [10, 32], [10, 0]]); baut(kopA, 10, 24, 6, 4)
const karet = baru('karet', BIRU, [92, 0, 0], { ikut: 'pompa' }); bubut(karet, [[11, 0], [11, 26], [21, 26], [21, 0]])
const kopB = baru('kopB', BAJA, [126, 0, 0], { ikut: 'motor' }); bubut(kopB, [[22, 0], [22, 32], [34, 32], [34, 18], [46, 18], [46, 0]])
const porosM = baru('porosM', [206, 213, 222], [170, 0, 0], { ikut: 'motor', kilap: 1 }); bubut(porosM, [[26, 0], [26, 10], [70, 10]], 28)
const motor = baru('motor', GELAP, [170, 0, 0], { ikut: 'motor', kilap: 0.5, j: 1 })
{ bubut(motor, [[62, 11], [62, 24], [70, 30], [76, 60], [92, 62], [92, 56]]); const L: number[][] = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * TAU, r = i % 4 < 2 ? 66 : 57; L.push([r * Math.cos(a), r * Math.sin(a)]) } lembar(motor, L, 92, 214, false)
  bubut(motor, [[214, 57], [214, 63], [246, 63], [256, 54], [256, 0]]); for (const r of [18, 32, 45]) bubut(motor, [[256.5, r], [256.5, r + 5]], 48, 'x', [0, 0, 0], 0)
  balok(motor, [122, -30, 58], [182, 30, 92]); balok(motor, [128, -36, 92], [176, 36, 97]); for (const y of [-1, 1]) { balok(motor, [98, Math.min(y * 34, y * 66), -82], [208, Math.max(y * 34, y * 66), -72]); balok(motor, [104, Math.min(y * 36, y * 48), -72], [202, Math.max(y * 36, y * 48), -36]) } }
const ganjal = baru('ganjal', [95, 220, 180], [170, 0, 0], { j: 2 }); for (const y of [-1, 1]) for (const x of [100, 180]) balok(ganjal, [x, Math.min(y * 36, y * 64), 0], [x + 26, Math.max(y * 36, y * 64), 1])
const dial = baru('dial', [235, 239, 244], [0, 0, 0], { j: 3, kilap: 0.8 }); bubut(dial, [[-12, 0], [-12, 35], [-4, 35], [-4, 0]], 28); balok(dial, [-10, -3, 33], [-5, 3, 76]); balok(dial, [-10, -3, 71], [30, 3, 76]); bubut(dial, [[-7, 0], [-7, 17], [6, 17], [6, 0]], 36, 'y', [28, 0, 66]); balok(dial, [26.6, -1.4, 34], [29.4, 1.4, 50])
const muka = baru('muka', [12, 34, 80], [0, 0, 0], { j: 3 }); bubut(muka, [[-7.6, 13.5], [-7.6, 0]], 36, 'y', [28, 0, 66], 0)
const pelindung = baru('pelindung', [255, 176, 46], [0, 0, 0], { j: 4, kilap: 0.4 }); { const L: number[][] = [[-46, -96]]; for (let i = 0; i <= 20; i++) { const a = Math.PI - (i / 20) * Math.PI; L.push([46 * Math.cos(a), 4 + 46 * Math.sin(a)]) } L.push([46, -96]); lembar(pelindung, L, -20, 54) }
export const LABEL: Record<string, number[]> = { rumah: [-200, 0, -96], sudu: [-176, 0, 60], tutup: [-144, 0, -74], dudukan: [-76, 0, 34], poros: [-175, 0, 0], kopA: [4, 0, 32], motor: [150, 0, 95] }
const URAI = Object.fromEntries(bagian.map((b) => [b.n, b.u]))

const COS = Math.cos(0.36), SIN = Math.sin(0.36), JAUH = 1150
export function proyeksi(o: Pandang, W: number, H: number, q: number[]) { const c = Math.cos(o.putar), s = Math.sin(o.putar), dx = q[0] + 14, X = dx * c - q[1] * s, Y = dx * s + q[1] * c, k = Y * COS - q[2] * SIN, up = q[2] * COS + Y * SIN, f = (JAUH * o.skala) / (JAUH + k); return [o.geserX * W + X * f, o.geserY * H - up * f] }
export const urai = (o: Pandang) => 1 - halus(0.12, 0.95, o.p)
export const letak = (o: Pandang, n: string) => { const e = urai(o), u = URAI[n]; return LABEL[n].map((v, i) => v + u[i] * e) }
const VS = `#version 300 es
precision highp float;layout(location=0)in vec3 a;layout(location=1)in vec3 b;uniform vec4 uKam,uLayar,uPos;uniform vec3 uUk;out vec3 n,v;out float x;
void main(){vec3 p=a*uUk;float c=cos(uPos.w),s=sin(uPos.w);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c)+uPos.xyz;vec3 m=vec3(b.x,b.y*c-b.z*s,b.y*s+b.z*c);x=p.x;float dx=p.x+14.;
float X=dx*uKam.x-p.y*uKam.y,Y=dx*uKam.y+p.y*uKam.x,k=Y*${COS.toFixed(6)}-p.z*${SIN.toFixed(6)},up=p.z*${COS.toFixed(6)}+Y*${SIN.toFixed(6)},w=${JAUH}.+k,F=${JAUH}.*uKam.z;
float nx=m.x*uKam.x-m.y*uKam.y,ny=m.x*uKam.y+m.y*uKam.x;n=vec3(nx,m.z*${COS.toFixed(6)}+ny*${SIN.toFixed(6)},-(ny*${COS.toFixed(6)}-m.z*${SIN.toFixed(6)}));v=vec3(X,up,-w);
gl_Position=vec4((uLayar.x*2.-1.)*w+X*F*2./uLayar.z,(1.-uLayar.y*2.)*w+up*F*2./uLayar.w,k/1000.*w,w);gl_PointSize=uKam.w*${JAUH}./w;}`
const FS = `#version 300 es
precision highp float;in vec3 n,v;in float x;uniform vec4 uWarna;uniform vec4 uCara;out vec4 o;
void main(){if(uCara.x>1.5){vec2 q=gl_PointCoord-.5;float r=length(q);if(r>.5)discard;float a=uWarna.a*smoothstep(.5,.1,r);o=vec4(uWarna.rgb*a,a);return;}
if(x>uCara.z)discard;if(uCara.x>.5){o=vec4(uWarna.rgb*uWarna.a,uWarna.a);return;}
vec3 m=normalize(n);if(m.z<0.)m=-m;vec3 e=normalize(-v),l=normalize(vec3(-.45,.75,.55)),h=normalize(l+e);float d=max(0.,dot(m,l)),r=pow(1.-max(0.,dot(m,e)),3.),s=pow(max(0.,dot(m,h)),mix(18.,70.,uCara.y));
vec3 c=uWarna.rgb*(.16+.14*m.y+.3*m.z+.74*d)+vec3(.95,.98,1.)*s*(.18+.5*uCara.y)+vec3(.2,.44,1.)*r*.75;float a=min(1.,uWarna.a+r*(1.-uWarna.a)*.8);o=vec4(c*a,a);}`
export const SKALA_MM = 28
export function buatGL(kv: HTMLCanvasElement) {
  const g = kv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }); if (!g) return null
  const pr = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const h = g.createShader(t)!; g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(h)); g.attachShader(pr, h) } g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null
  const U = (n: string) => g.getUniformLocation(pr, n), uKam = U('uKam'), uLayar = U('uLayar'), uPos = U('uPos'), uUk = U('uUk'), uWarna = U('uWarna'), uCara = U('uCara')
  const muat = (d: number[] | Float32Array, cara: number = g.STATIC_DRAW) => { const v = g.createVertexArray(), b = g.createBuffer(); g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), cara); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 24, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 24, 12); return { v, b, n: d.length / 6 } }
  const B = bagian.map((q) => ({ q, s: muat(q.s), g: muat(q.g) })), N = 520, air = new Float32Array(N * 6), vA = muat(air, g.DYNAMIC_DRAW), acak = Array.from({ length: N }, (_, i) => [((i * 0.6180339) % 1), ((i * 0.7548776) % 1), ((i * 0.5698402) % 1)])
  g.useProgram(pr); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.2, 1.2)
  return (W: number, H: number, o: Pandang) => {
    g.viewport(0, 0, kv.width, kv.height); g.depthMask(true); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT)
    const { p, t } = o, e = urai(o), padat = halus(0.35, 0.95, o.buka), jalan = halus(3.25, 3.7, p), bening = halus(3.2, 3.8, p), ukur = halus(1.5, 1.95, p) * (1 - halus(2.3, 2.65, p)), tutupi = halus(2.45, 2.98, p), dpr = kv.width / W
    const salah = Math.hypot(o.dy, o.dz), getar = salah > BATAS ? jalan * Math.min(1, salah) * 7 : 0, gx = getar * Math.sin(t * 61) * 0.4, gy = getar * Math.sin(t * 47), gz = getar * Math.cos(t * 53), pasang = 1 - e, dz = o.dz * SKALA_MM * pasang, dy = o.dy * SKALA_MM * pasang
    g.uniform4f(uKam, Math.cos(o.putar), Math.sin(o.putar), o.skala, 0); g.uniform4f(uLayar, o.geserX, o.geserY, W, H); const batas = o.pindai >= 1 ? 1e4 : -520 + 980 * o.pindai
    const gambar = ({ q, s, g: ln }: (typeof B)[number]) => {
      const u = q.u.map((v) => v * e); let al = 1, rot = 0, uk = [1, 1, 1]
      if (q.ikut === 'motor') { u[1] += dy; u[2] += dz } if (q.ikut) { u[0] += gx; u[1] += gy; u[2] += gz } if (q.ikut === 'pompa' || q.n === 'kopB' || q.n === 'porosM') rot = o.sudut
      if (q.j === 2) { const tb = (o.dz + TURUN) * SKALA_MM * pasang; if (tb < 0.4) return; uk = [1, 1, tb]; u[1] += dy; u[2] = -94 } if (q.j === 3) { if (ukur < 0.02) return; rot = -o.sapu; al = ukur } if (q.j === 4) { if (tutupi < 0.01) return; u[2] += (1 - tutupi) * 230; al = tutupi * (1 - 0.72 * bening) }
      if (q.n === 'rumah') al = 1 - 0.86 * bening
      g.uniform4f(uPos, u[0], u[1], u[2], rot); g.uniform3f(uUk, uk[0], uk[1], uk[2]); const w = q.w.map((c) => c / 255), a = al * padat
      if (a > 0.01) { g.depthMask(a > 0.97); g.uniform4f(uWarna, w[0], w[1], w[2], a); g.uniform4f(uCara, 0, q.kilap ?? 0.25, 1e4, 0); g.bindVertexArray(s.v); g.drawArrays(g.TRIANGLES, 0, s.n) }
      g.depthMask(false); const lg = (0.75 - 0.6 * padat) * al; g.uniform4f(uWarna, 0.36, 0.58, 1, lg); g.uniform4f(uCara, 1, 0, batas, 0); g.bindVertexArray(ln.v); g.drawArrays(g.LINES, 0, ln.n) }
    for (const b of B) if (b.q.n !== 'rumah' && b.q.j !== 4) gambar(b)
    if (jalan > 0.02) { for (let i = 0; i < N; i++) { const [a, b, c] = acak[i], u = (a + t * 0.16) % 1, r = Math.sqrt(b) * 22, f = c * TAU; let q: number[]
        if (u < 0.3) { const k = u / 0.3; q = [-345 + 155 * k, r * Math.cos(f), r * Math.sin(f)] } else if (u < 0.42) { const k = (u - 0.3) / 0.12, R = 18 + 44 * k, h = f + k * 3; q = [-178 + (b - 0.5) * 16, R * Math.cos(h), R * Math.sin(h)] }
        else if (u < 0.7) { const k = (u - 0.42) / 0.28, m = f * (1 - k) + TAU * k, R = 66 + 14 * k + (b - 0.5) * 16; q = [-178 + (c - 0.5) * 30, R * Math.cos(m), R * Math.sin(m)] } else { const k = (u - 0.7) / 0.3; q = [-178 + r * 0.9 * Math.cos(f), 78 + r * 0.9 * Math.sin(f), 260 * k] }
        air.set([q[0], q[1] + gy, q[2] + gz], i * 6) }
      g.bindBuffer(g.ARRAY_BUFFER, vA.b); g.bufferSubData(g.ARRAY_BUFFER, 0, air); g.uniform4f(uKam, Math.cos(o.putar), Math.sin(o.putar), o.skala, 7.5 * o.skala * dpr); g.uniform4f(uPos, 0, 0, 0, 0); g.uniform3f(uUk, 1, 1, 1); g.depthMask(false); g.uniform4f(uWarna, 0.5, 0.78, 1, 0.8 * jalan); g.uniform4f(uCara, 2, 0, 0, 0); g.bindVertexArray(vA.v); g.drawArrays(g.POINTS, 0, N) }
    for (const b of B) if (b.q.n === 'rumah' || b.q.j === 4) gambar(b)
  }
}
