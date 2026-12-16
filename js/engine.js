/* 筆・採点・犬のメッシュ変形 */
const PW = 1000, PH = 750, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const C = { ink: '#1c2466', yel: '#ffc81f', red: '#e5344d', white: '#ffffff', blue: '#2f6fe0', green: '#2f9e6b', pink: '#ffb3c1', skin: '#ffd9b8' };

const BRUSHES = {
  futsu: { name: 'いつものペン', note: '太さが変わらない、平素の線' },
  fude: { name: '一閃の筆', note: '速く引くほど細く鋭い。入りと抜きがつく' },
  honoo: { name: '炎のかすれ', note: '毛先が割れて流れる。毛並みや影に' },
  inazuma: { name: '稲妻', note: '角の立った折れ線。牙・爪・逆立つ毛に' },
  beta: { name: '囲みベタ', note: '囲んだ形を塗りつぶす。影や耳の中に' },
  keshi: { name: '消しゴム', note: '' }
};

/* ---- 線の整形 ---- */
function resample(pts, step) {
  const out = [[...pts[0]]]; let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    let [x0, y0, v0, p0] = pts[i - 1]; const [x1, y1, v1, p1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0); if (!d) continue;
    let s = step - acc;
    while (s <= d) { const k = s / d; out.push([lerp(x0, x1, k), lerp(y0, y1, k), lerp(v0, v1, k), lerp(p0, p1, k)]); s += step; }
    acc = d - (s - step);
  }
  const l = pts[pts.length - 1]; out.push([...l]); return out;
}
function soften(p, n) {
  for (let k = 0; k < n; k++) {
    const q = p.map(a => [...a]);
    for (let i = 1; i < p.length - 1; i++) for (let j = 0; j < 4; j++) q[i][j] = (p[i - 1][j] + 2 * p[i][j] + p[i + 1][j]) / 4;
    p = q;
  }
  return p;
}
function rdp(p, e) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = 0, k = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const d = L < 2 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L;
    if (d > m) { m = d; k = i; }
  }
  return m > e ? [...rdp(p.slice(0, k + 1), e).slice(0, -1), ...rdp(p.slice(k), e)] : [a, b];
}
/* 生の点 [x,y,時刻ms,筆圧] → [x,y,速度,筆圧] を整えて幅をつける */
function shapeOf(s) {
  if (s._n === s.pts.length && s._shape) return s._shape;
  const raw = s.pts; let v = [];
  for (let i = 0; i < raw.length; i++) {
    const a = raw[Math.max(0, i - 1)], b = raw[i];
    v.push([b[0], b[1], i ? Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(1, b[2] - a[2]) : 0.6, b[3]]);
  }
  let p = resample(v, 4);
  if (s.brush === 'inazuma') p = resample(rdp(p, 11), 4);
  else if (p.length > 4) p = soften(p, s.brush === 'futsu' ? 2 : 7);
  const n = p.length, L = n * 4, w = [];
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) : .5, d = i * 4, e = (n - 1 - i) * 4;
    const press = p[i][3] === .5 || !p[i][3] ? 1 : .35 + 1.3 * p[i][3], tl = Math.min(L * .35, 90);
    const taper = Math.min(1, Math.pow((d + 1) / tl, .55), Math.pow((e + 1) / (tl * 1.3), .75));
    const sp = 1.4 - .85 * clamp(p[i][2] / 2.4);
    if (s.brush === 'futsu') w.push(s.size * .62);
    else if (s.brush === 'inazuma') w.push(s.size * 1.25 * taper * press * (.55 + .6 * Math.abs(Math.sin(u * Math.PI * Math.max(1, L / 110)))));
    else w.push(s.size * sp * taper * press * (.7 + .5 * Math.sin(u * Math.PI)) * (s.brush === 'honoo' ? 1.5 : 1.15));
  }
  for (let k = 0; k < 4; k++) for (let i = 1; i < n - 1; i++) w[i] = (w[i - 1] + w[i] * 2 + w[i + 1]) / 4;
  s._n = raw.length; return s._shape = { p, w, L };
}
function ribbon(c, p, w, off = 0) {
  if (p.length < 2) { c.beginPath(); c.arc(p[0][0], p[0][1], Math.max(1.5, w[0]), 0, TAU); c.fill(); return; }
  const A = [], B = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, h = w[i] / 2, o = typeof off === 'function' ? off(i) : off;
    A.push([p[i][0] + nx * (o + h), p[i][1] + ny * (o + h)]); B.push([p[i][0] + nx * (o - h), p[i][1] + ny * (o - h)]);
  }
  c.beginPath(); A.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); B.reverse().forEach(q => c.lineTo(...q)); c.closePath(); c.fill();
}
function drawStroke(c, s, upto = 1) {
  if (!s.pts.length) return;
  let { p, w } = shapeOf(s);
  if (upto < 1) { const n = Math.max(2, Math.ceil(p.length * upto)); p = p.slice(0, n); w = w.slice(0, n); }
  c.save(); c.fillStyle = c.strokeStyle = s.color; c.lineCap = c.lineJoin = 'round';
  if (s.brush === 'keshi' || s.brush === 'futsu') {
    if (s.brush === 'keshi') c.globalCompositeOperation = 'destination-out';
    c.lineWidth = s.brush === 'keshi' ? s.size * 2.6 : s.size * .62;
    c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (p.length === 1) c.lineTo(p[0][0] + .1, p[0][1]); c.stroke();
  } else if (s.brush === 'beta') {
    c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill();
  } else if (s.brush === 'honoo') {
    const n = p.length;
    ribbon(c, p, w.map((v, i) => v * lerp(.75, .2, i / n)));
    for (let k = -3; k <= 3; k++) {
      if (!k) continue;
      const cut = Math.floor(n * (1 - .07 * Math.abs(k) - .05 * ((k + 5) % 3)));
      if (cut < 3) continue;
      ribbon(c, p.slice(0, cut), w.slice(0, cut).map((v, i) => Math.max(.4, v * .2 * (1 - i / cut) + .5)), i => k * w[i] * lerp(.12, .42, i / n));
    }
  } else ribbon(c, p, w);
  c.restore();
}
/* 手書きデータ用：制御点をなめらかにつなぐ */
function curve(k, brush = 'fude', size = 15, color = C.ink) {
  const pts = []; let t = 0;
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(k.length - 1, i + 2)];
    for (let j = 0; j < 10; j++) {
      const u = j / 10, f = m => .5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u);
      const x = f(0), y = f(1), q = pts[pts.length - 1]; if (q) t += Math.hypot(x - q[0], y - q[1]) / .9;
      pts.push([x, y, t, .5]);
    }
  }
  const e = k[k.length - 1], q = pts[pts.length - 1]; pts.push([e[0], e[1], t + Math.hypot(e[0] - q[0], e[1] - q[1]) / .9, .5]);
  return { brush, size, color, pts };
}

/* ---- 採点 ---- */
function measure(ink, strokes) {
  const S = strokes.filter(s => s.brush !== 'keshi' && s.pts.length > 1);
  const W = 125, H = 94, c = mk(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(ink, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H); let n = 0, x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 50) { m[i] = 1; n++; const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (n < 60 || S.length < 3) return { empty: true, total: n < 60 ? 0 : 8, line: n < 60 ? 0 : 3, pose: 0, detail: n < 60 ? 0 : 2, force: n < 60 ? 0 : 3 };
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  /* 線 */
  let len = 0, tech = 0, cv = 0, long = 0, jag = 0, jn = 0, diag = 0, kinds = new Set();
  for (const s of S) {
    const { p, w, L } = shapeOf(s); len += L; if (s.brush !== 'futsu') { tech += L; kinds.add(s.brush); }
    const a = w.reduce((x, y) => x + y, 0) / w.length; cv += L * Math.sqrt(w.reduce((x, y) => x + (y - a) ** 2, 0) / w.length) / (a || 1);
    if (L > 190) long += L;
    for (let i = 4; i < p.length; i += 4) {
      const dx = p[i][0] - p[i - 4][0], dy = p[i][1] - p[i - 4][1], an = Math.abs(Math.atan2(Math.abs(dy), Math.abs(dx))) * 180 / Math.PI;
      if (an > 17 && an < 73) diag++; jn++;
      if (i > 8 && s.brush !== 'inazuma') { const q = Math.atan2(p[i - 4][1] - p[i - 8][1], p[i - 4][0] - p[i - 8][0]); let e = Math.abs(Math.atan2(dy, dx) - q); if (e > Math.PI) e = TAU - e; if (e > .75) jag++; }
    }
  }
  tech /= len; cv /= len; long /= len; jag /= jn || 1; diag /= jn || 1;
  const line = 14 * tech + 9 * smooth(.08, .4, cv) + 6 * clamp(1 - jag * 5) * tech + 6 * clamp(kinds.size / 2);
  /* 姿勢 */
  const sil = silhouette(m, W, H, 3), pts = []; let mx = 0, my = 0; for (let i = 0; i < W * H; i++) if (sil[i]) { const x = i % W, y = (i / W) | 0; pts.push([x, y]); mx += x; my += y; } const N = pts.length; mx /= N; my /= N;
  let sxx = 0, syy = 0, sxy = 0; for (const [x, y] of pts) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
  const tilt = Math.abs(.5 * Math.atan2(2 * sxy, sxx - syy)) * 180 / Math.PI, el = Math.sqrt((sxx - syy) ** 2 + 4 * sxy * sxy) / (sxx + syy);
  const axis = Math.min(tilt, 90 - tilt) * smooth(.05, .3, el);
  let same = 0; for (const [x, y] of pts) { let hit = 0; for (let a = -2; a <= 2; a++) { const X = x0 + x1 - x + a; if (X >= 0 && X < W && sil[y * W + X]) hit = 1; } same += hit; }
  const asym = 1 - same / N;
  const hull = h => { h.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const f = q => { const r = []; for (const p of q) { while (r.length > 1 && (r[r.length - 1][0] - r[r.length - 2][0]) * (p[1] - r[r.length - 2][1]) - (r[r.length - 1][1] - r[r.length - 2][1]) * (p[0] - r[r.length - 2][0]) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; return [...f(h), ...f([...h].reverse())]; };
  const hp = hull(pts.slice()); let ha = 0; hp.forEach((p, i) => { const q = hp[(i + 1) % hp.length]; ha += p[0] * q[1] - p[1] * q[0]; }); ha = Math.abs(ha) / 2;
  const fillR = ha / (bw * bh), open = 1 - N / Math.max(1, ha);
  const pose = 13 * smooth(4, 22, axis) + 12 * smooth(.28, .6, diag) + 6 * smooth(.16, .42, asym) + 5 * smooth(.12, .42, open) + 4 * smooth(.2, .5, bw * bh / (W * H));
  const cover = n / (W * H);
  const detail = 9 * smooth(5, 22, S.length) + 6 * smooth(.02, .09, cover) * (cover < .45 ? 1 : .3);
  const force = 10 * smooth(.15, .65, long) * (.4 + .6 * tech);
  const r = { line, pose, detail, force, tech, axis, diag, asym, open, jag, cv, long };
  r.total = line + pose + detail + force; return r;
}
/* 線で囲まれた内側を求める */
function silhouette(m, W, H, r) {
  const D = dil(m, W, H, r), out = new Uint8Array(W * H), st = [];
  const push = i => { if (!D[i] && !out[i]) { out[i] = 1; st.push(i); } };
  for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); } for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
  while (st.length) { const i = st.pop(), x = i % W; if (x) push(i - 1); if (x < W - 1) push(i + 1); if (i >= W) push(i - W); if (i < W * (H - 1)) push(i + W); }
  const E = dil(out, W, H, r), f = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) f[i] = m[i] || !E[i] ? 1 : 0; return f;
}
function dil(m, W, H, r) {
  const pass = (a, n, l, sn, sl) => { const o = new Uint8Array(W * H); for (let j = 0; j < n; j++) { let last = -1e9; for (let i = 0; i < l; i++) { const k = j * sn + i * sl; if (a[k]) last = i; if (i - last <= r) o[k] = 1; } last = 1e9; for (let i = l - 1; i >= 0; i--) { const k = j * sn + i * sl; if (a[k]) last = i; if (last - i <= r) o[k] = 1; } } return o; };
  return pass(pass(m, H, W, W, 1), W, H, 1, W);
}

/* ---- 描いた線画を、動かせる一枚にする ---- */
const withEar2 = p => (p.ear2 ||= [p.ear[0] + (p.eye[0] - p.ear[0]) * .75, p.ear[1] + (p.eye[1] - p.ear[1]) * .1], p);
function buildSprite(ink, pins) {
  withEar2(pins);
  const g = ink.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, PW, PH).data; let x0 = PW, x1 = 0, y0 = PH, y1 = 0;
  for (let y = 0; y < PH; y += 2) for (let x = 0; x < PW; x += 2) if (d[(y * PW + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 <= x0) return null;
  const pad = 44, X = x0 - pad, Y = y0 - pad, w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2, W = Math.ceil(w / 2), H = Math.ceil(h / 2), m = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = X + x * 2, b = Y + y * 2; if (a >= 0 && b >= 0 && a < PW && b < PH && d[(b * PW + a) * 4 + 3] > 40) m[y * W + x] = 1; }
  const f = silhouette(m, W, H, 7);
  const toC = a => { const c = mk(W, H), q = c.getContext('2d'), im = q.createImageData(W, H); for (let i = 0; i < W * H; i++) if (a[i]) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = im.data[i * 4 + 3] = 255; } q.putImageData(im, 0, 0); return c; };
  const tex = mk(w, h), t = tex.getContext('2d'), fc = toC(f); t.imageSmoothingQuality = 'high';
  const flip = pins.mouth[0] > pins.tail[0]; t.save(); if (flip) { t.translate(w, 0); t.scale(-1, 1); }
  for (let a = 0; a < 20; a++) t.drawImage(fc, Math.cos(a / 20 * TAU) * 8, Math.sin(a / 20 * TAU) * 8, w, h);
  t.drawImage(ink, -X, -Y); t.restore();
  const q = {}; for (const k in pins) q[k] = [flip ? w - (pins[k][0] - X) : pins[k][0] - X, pins[k][1] - Y];
  return { tex, w, h, pins: q };
}
/* 目・耳・口・しっぽの位置をざっくり推定 */
function guessPins(ink) {
  const W = 100, H = 75, c = mk(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(ink, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, p = [];
  for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 60) p.push([i % W, (i / W) | 0]); if (!p.length) return { eye: [300, 250], ear: [380, 160], ear2: [320, 160], mouth: [240, 320], tail: [760, 300] };
  const xs = p.map(a => a[0]).sort((a, b) => a - b), x0 = xs[0], x1 = xs[xs.length - 1], w = x1 - x0, end = l => p.filter(a => l ? a[0] < x0 + w * .34 : a[0] > x1 - w * .34);
  const L = end(1), R = end(0), top = a => Math.min(...a.map(q => q[1])), up = a => a.filter(q => q[1] < ty + (H - ty) * .42).length, ty = Math.min(top(L), top(R)), left = up(L) * 1.8 >= up(R), E = left ? L : R, T = left ? R : L, s = left ? 1 : -1, et = top(E), hd = E.filter(a => a[1] < et + (H - et) * .36).map(a => a[0]), hx = left ? Math.min(...hd) : Math.max(...hd);
  const tp = T.reduce((a, b) => b[1] < a[1] ? b : a), k = 10, h = w * .34;
  return { mouth: [(hx + s * h * .2) * k, (et + h * .75) * k], eye: [(hx + s * h * .5) * k, (et + h * .45) * k], ear: [(hx + s * h * .85) * k, (et + h * .15) * k], ear2: [(hx + s * h * .6) * k, (et + h * .12) * k], tail: [tp[0] * k, tp[1] * k] };
}

/* Live2Dと同じ考え方（部位ごとの重み付きメッシュ変形＋ばね物理）で動かす */
class Dog {
  constructor(sp) {
    Object.assign(this, sp); /* 目が2つの犬：pins.eye は2つの目のまん中にして、目ごとの位置は eyes に持つ */
    if (this.pins.eye2) { this.eyes = [this.pins.eye, this.pins.eye2].sort((a, b) => a[0] - b[0]); const [a, b] = this.eyes; this.pins.eye = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; this.gap = Math.max(8, Math.hypot(b[0] - a[0], b[1] - a[1])); this.tilt = Math.atan2(b[1] - a[1], b[0] - a[0]); } else { this.eyes = [this.pins.eye]; this.gap = 0; this.tilt = 0; }
    const P = this.pins, di = Math.hypot(this.w, this.h);
    this.R = clamp(Math.max(Math.hypot(P.eye[0] - P.mouth[0], P.eye[1] - P.mouth[1]), Math.hypot(P.eye[0] - P.ear[0], P.eye[1] - P.ear[1])) * 1.05, di * .09, di * .24);
    this.hc = [(P.eye[0] * 2 + P.ear[0] + P.mouth[0]) / 4, (P.eye[1] * 2 + P.ear[1] + P.mouth[1]) / 4];
    const bc = [this.w * .52, this.h * .55], d = Math.hypot(bc[0] - this.hc[0], bc[1] - this.hc[1]) || 1;
    this.neck = [this.hc[0] + (bc[0] - this.hc[0]) / d * this.R * 1.3, this.hc[1] + (bc[1] - this.hc[1]) / d * this.R * 1.3];
    this.tb = [lerp(P.tail[0], bc[0], .42), lerp(P.tail[1], bc[1], .42)]; this.tr = Math.hypot(P.tail[0] - this.tb[0], P.tail[1] - this.tb[1]) * 1.2 + 10;
    this.t = 0; this.bark = 0; this.barks = []; this.s = {}; for (const k of ['head', 'ex', 'ey', 'lunge', 'nod']) this.s[k] = { x: 0, v: 0, to: 0 };
    this.mood = 'angry'; this.eyeC = this.earC = this.ear2C = null; this.sq = 0; this.face = true; this.initGL();
  }
  initGL() {
    const NX = this.NX = 30, NY = this.NY = 24, c = this.gc = mk(this.w * 1.5, this.h * 1.5), gl = this.gl = c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true });
    if (!gl) return; const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p,u;varying vec2 v;void main(){v=u;gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D s;void main(){gl_FragColor=texture2D(s,v);}')); gl.linkProgram(pr); gl.useProgram(pr);
    const uv = [], ix = []; this.base = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { uv.push(i / NX, j / NY); this.base.push([i / NX * this.w, j / NY * this.h]); if (i < NX && j < NY) { const a = j * (NX + 1) + i, b = a + NX + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } }
    this.n = ix.length; this.pos = new Float32Array(uv.length); const buf = (nm, d) => { const b = gl.createBuffer(), l = gl.getAttribLocation(pr, nm); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (d) gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); return b; };
    buf('u', new Float32Array(uv)); this.pb = buf('p'); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.tex);
    for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0);
  }
  woof(n = 2) { for (let i = 0; i < n; i++) this.barks.push(this.t + i * .24 + .02); }
  step(dt) {
    dt = Math.min(dt, .04); this.t += dt; const t = this.t, s = this.s; let b = 0;
    this.barks = this.barks.filter(k => t - k < .22); for (const k of this.barks) { const u = (t - k) / .22; if (u > 0) b = Math.max(b, Math.sin(Math.min(1, u * 1.15) * Math.PI) ** .6 || 0); }
    this.bark = b; const m = this.mood, joy = m === 'happy' || m === 'fun', calm = m === 'calm', sad = m === 'sad', puz = m === 'puzzled', shk = m === 'shock';
    /* 喜怒哀楽：頭の角度・耳・しっぽ・体の伸び縮み */
    s.head.to = b * .24 + (calm ? -.16 : sad ? -.3 : puz ? .2 : shk ? .14 : m === 'angry' ? .05 : 0) + Math.sin(t * (joy ? 5 : sad ? 1.1 : 1.4)) * (joy ? .1 : puz ? .05 : .03) + (m === 'angry' ? Math.sin(t * 31) * .008 : 0) - s.nod.to * .5; s.lunge.to = b * .1 + (shk ? -.05 : 0);
    s.ex.to = -s.head.v * 11 + (joy ? Math.sin(t * 10) * 7 : 0); s.ey.to = (calm ? 12 : sad ? 26 : shk ? -16 : m === 'angry' ? -4 : 0) - b * 12 + s.head.v * 5;
    const sq = joy ? Math.sin(t * 10) * .06 : sad ? -.07 + Math.sin(t * 6) * .012 : shk ? .1 : calm ? Math.sin(t * 1.5) * .02 : m === 'angry' ? b * .05 : 0; this.sq += (sq - this.sq) * Math.min(1, dt * 14);
    for (const k in s) { const q = s[k], K = k[0] === 'e' ? 130 : 210, D = k[0] === 'e' ? 8 : 17; q.v += ((q.to - q.x) * K - q.v * D) * dt; q.x += q.v * dt; }
    s.head.v = clamp(s.head.v, -6, 6); this.wag = Math.sin(t * (joy ? 15 : calm ? 2.2 : sad ? 1.2 : shk ? 30 : 7)) * (joy ? .5 : calm ? .12 : sad ? .05 : shk ? .06 : puz ? .1 : .2) + (sad ? -.35 : 0) + .05 * Math.sin(t * 2.3);
  }
  deform(x, y) {
    const { pins: P, R, hc, neck, tb, tr, s, t } = this; const wt = (cx, cy, r) => { const a = x - cx, c = y - cy; return Math.exp(-(a * a + c * c) / (2 * r * r)); };
    const wh = 1 - smooth(R * 1.1, R * 2.3, Math.hypot(x - hc[0], y - hc[1])), we = Math.max(wt(P.ear[0], P.ear[1] - R * .1, R * .42), .85 * wt(P.ear2[0], P.ear2[1] - R * .1, R * .34)), wj = wt(P.mouth[0] + R * .05, P.mouth[1] + R * .18, R * .4), wu = wt(P.mouth[0], P.mouth[1] - R * .3, R * .42);
    const td = Math.hypot(x - P.tail[0], y - P.tail[1]), wT = (1 - smooth(tr * .35, tr * 1.05, td)) * (1 - wh);
    const k = Math.sin(t * (this.mood === 'calm' ? 1.5 : this.mood === 'sad' ? 1.8 : 2.7)), up = clamp((this.h - y) / this.h);
    let X = x + (x - this.w / 2) * .009 * k, Y = y - up * this.h * .014 * k;
    X += we * s.ex.x * R / 60; Y += we * s.ey.x * R / 60 + wj * this.bark * R * .3 - wu * this.bark * R * .16;
    if (wT > 0) { const a = this.wag * wT, c = Math.cos(a), q = Math.sin(a), dx = X - tb[0], dy = Y - tb[1]; X = tb[0] + dx * c - dy * q; Y = tb[1] + dx * q + dy * c; }
    if (wh > 0) { const a = s.head.x * wh, c = Math.cos(a), q = Math.sin(a), dx = X - neck[0], dy = Y - neck[1]; X = neck[0] + dx * c - dy * q; Y = neck[1] + dx * q + dy * c; X -= wh * this.bark * R * .1; }
    return [X, Y];
  }
  /* 原点＝足もと中央 */
  draw(c, x, y, scale, shade = true) {
    const { gl, w, h } = this; if (shade) { c.fillStyle = 'rgba(28,36,102,.28)'; c.beginPath(); c.ellipse(x + 8, y - 4, w * scale * .4, 15, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(x - this.s.lunge.x * w * scale * 1.5, y - this.bark * 10); c.rotate(this.s.lunge.x * .35); c.scale(scale * (1 - this.sq * .7), scale * (1 + this.sq)); c.translate(-w / 2, -h + 38);
    if (gl) {
      for (let i = 0; i < this.base.length; i++) { const [X, Y] = this.deform(...this.base[i]); this.pos[i * 2] = X / w * 2 / 1.5 - 2 / 3; this.pos[i * 2] = ((X + w * .25) / (w * 1.5)) * 2 - 1; this.pos[i * 2 + 1] = 1 - ((Y + h * .25) / (h * 1.5)) * 2; }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.pb); gl.bufferData(gl.ARRAY_BUFFER, this.pos, gl.DYNAMIC_DRAW); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0); c.drawImage(this.gc, -w * .25, -h * .25, w * 1.5, h * 1.5);
    } else c.drawImage(this.tex, 0, 0);
    const a = this.s.head.x;
    if (this.face) this.drawFace(c, a);
    for (const [it, key, z] of [[this.ear2C, 'ear2', 1.15], [this.earC, 'ear', 1.15], [this.eyeC, 'eye', 1.05]]) if (it) {
      const pin = this.pins[key], [X, Y] = this.deform(pin[0] + it.dx, pin[1] + it.dy), two = key === 'eye' && this.gap, k = (two ? Math.max(this.gap * .98, this.R * .7) : this.R * z) * (it.z || 1) * (it.plug && this.gap ? .62 : 1) / 100; c.save(); c.translate(X, Y); if (two) c.rotate(this.tilt);
      if (it.plug) { const o = Math.atan2(pin[1] - this.hc[1], pin[0] - this.hc[0]) + Math.PI / 2; c.rotate(a + clamp(o, -1.1, 1.1) + Math.sin(this.t * 3 + (key === 'ear' ? 0 : 2)) * .05); c.scale(k, k); c.beginPath(); c.rect(-200, -320, 400, 338); c.clip(); c.translate(0, -50); } else { c.rotate(a); c.scale(k, k); }
      it.draw(c); c.restore();
    }
    c.restore(); this.m = c.getTransform(); this.last = [x, y, scale];
  }
  /* 描かれた線と同じ筆づかいで、目と漫画符を重ねる。単位は頭の大きさの1/100 */
  drawFace(c, a) {
    const m = this.mood, t = this.t, [X, Y] = this.deform(...this.pins.eye), k = this.R / 100, ink = C.ink, f = this.flipText ? -1 : 1;
    const L = (d, w, col = ink) => { c.lineWidth = w; c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); }, E = (x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }, T = (s, x, y, z, col) => { c.save(); c.translate(x, y); c.scale(f, 1); c.font = `${z}px "Dela Gothic One","Noto Sans JP",sans-serif`; c.textAlign = 'center'; c.lineWidth = z * .22; c.lineJoin = 'round'; c.strokeStyle = C.white; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
    const brow = (x0, y0, x1, y1) => { c.fillStyle = ink; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 16, x1, y1); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 2, x0, y0); c.fill(); };
    const ke = this.gap ? Math.min(1.05, this.gap / (84 * k)) : 1;
    if (!this.eyeC) this.eyes.forEach((eye, i) => {
      const q = this.deform(...eye), mir = this.gap && i === 0 ? -1 : 1; c.save(); c.translate(q[0], q[1]); c.rotate(a + this.tilt); c.scale(k * ke * mir, k * ke);
      if (m !== 'angry') E(0, 0, 40, 33, C.white);
      if (m === 'angry') { brow(-46, -12, 44, -52); brow(-44, -16, 40, -46); }
      if (m === 'happy') { L('M-28 10Q0-34 28 10', 12); E(-4, 42, 20, 10, 'rgba(229,52,77,.45)'); }
      if (m === 'fun') { if (Math.sin(t * 5) > 0) L(this.gap ? 'M26-20L-16 0L26 20' : 'M-26-20L16 0L-26 20', 12); else L('M-28 10Q0-34 28 10', 12); E(4, 44, 22, 11, 'rgba(229,52,77,.5)'); }
      if (m === 'sad') { E(0, 2, 25, 29, ink); E(-8, -8, 10, 12, C.white); E(9, 10, 5, 6, C.white); L('M-22 24Q0 38 24 22', 7, C.blue); brow(-46, -58, 42, -26); for (const i of [0, .5]) { const u = (t * .8 + i) % 1; E(-8 + i * 20, 34 + u * 100, 10 * (1 - u * .4), 15 * (1 - u * .4), C.blue); E(-11 + i * 20, 30 + u * 100, 3, 4, C.white); } }
      if (m === 'puzzled') { E(0, 0, 27, 27, ink); E(0, 0, 20, 20, C.white); E(Math.sin(t * 2) * 7 * mir, 2, 7, 8, ink); brow(-40, -44, 30, -56); }
      if (m === 'shock') { E(0, 0, 38, 38, ink); E(0, 0, 31, 31, C.white); E(0, 0, 5, 5, ink); }
      if (m === 'calm') { L('M-28-4Q0 24 28-4', 11); L('M-24 6L-32 14M0 13V22M24 6L32 14', 6); }
      c.restore();
    });
    const ks = this.gap ? k * .72 : k; c.save(); c.translate(X, Y - (this.gap ? this.R * .25 : 0)); c.rotate(a); c.scale(ks, ks);
    const top = -150 + Math.sin(t * 4) * 5;
    if (m === 'angry') { const z = 1 + .12 * Math.sin(t * 9); c.save(); c.translate(120, -96); c.scale(z, z); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); L('M8 30Q10 10 30 8', 13, C.white); L('M8 30Q10 10 30 8', 8, C.red); } c.restore(); for (const i of [0, .5]) { const u = (t * .9 + i) % 1; c.globalAlpha = 1 - u; E(-130 - u * 70, 30 + i * 24 - u * 34, 12 + u * 14, 10 + u * 12, C.white); c.globalAlpha = 1; } }
    if (m === 'happy' || m === 'fun') for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1, x = -110 + i * 105, y = -90 - u * 100; c.globalAlpha = 1 - u; if (m === 'fun') T(i % 2 ? '♪' : '♫', x, y, 58, [C.red, C.blue, C.green][i]); else { c.save(); c.translate(x, y); c.scale(.7, .7); c.fillStyle = C.red; c.fill(new Path2D('M0 40C-62 0-46-46 0-16C46-46 62 0 0 40Z')); L('M0 40C-62 0-46-46 0-16C46-46 62 0 0 40Z', 7, C.white); c.restore(); } c.globalAlpha = 1; }
    if (m === 'sad') { c.globalAlpha = .8; for (let i = 0; i < 4; i++) L(`M${40 + i * 22}-100V${-62 + i * 6}`, 6, C.blue); c.globalAlpha = 1; }
    if (m === 'puzzled') { T('？', -40, top, 92, C.blue); T('？', 60, top + 24, 58, C.red); }
    if (m === 'shock') { T('！', 0, top, 100, C.red); for (const [x, y, r] of [[-120, -60, .5], [-135, -10, 0], [110, -90, -.6]]) { c.save(); c.translate(x, y); c.rotate(r); L('M-18 0H18', 11); c.restore(); } }
    if (m === 'calm') for (let i = 0; i < 3; i++) { const u = (t * .35 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI); T('z', 40 + u * 90, -90 - u * 110, 40 + u * 34, C.blue); c.globalAlpha = 1; }
    c.restore();
  }
  /* 部位の画面内座標 */
  at(pin) { const [X, Y] = this.deform(...this.pins[pin]), [x, y, k] = this.last; return [x - this.s.lunge.x * this.w * k * 1.5 + (X - this.w / 2) * k, y + (Y - this.h + 38) * k]; }
}

/* 見本の犬（タイトルで描かれていく） */
const HERO = [
  curve([[378, 186], [345, 172], [305, 188], [268, 212], [215, 216], [172, 228]], 'fude', 20),
  curve([[172, 228], [180, 252], [235, 262], [285, 278], [318, 300]], 'fude', 15),
  curve([[318, 300], [268, 318], [222, 322], [196, 345], [235, 366], [305, 356], [352, 338]], 'fude', 17),
  curve([[372, 190], [402, 138], [470, 78]], 'fude', 19), curve([[470, 78], [466, 150], [428, 222]], 'fude', 19),
  curve([[342, 172], [350, 120], [384, 78]], 'fude', 15), curve([[384, 78], [396, 110], [394, 145]], 'fude', 13),
  curve([[425, 212], [480, 232], [570, 258], [680, 300], [758, 372], [782, 450]], 'fude', 27),
  curve([[350, 338], [358, 392], [345, 425]], 'fude', 19),
  curve([[365, 408], [300, 440], [225, 428], [150, 392], [104, 382], [92, 402], [112, 420], [160, 428]], 'fude', 20),
  curve([[160, 428], [230, 474], [320, 498], [430, 492]], 'fude', 18),
  curve([[385, 502], [340, 548], [270, 572], [215, 566], [196, 584], [220, 600], [300, 606], [390, 574], [468, 510]], 'fude', 17),
  curve([[430, 494], [520, 500], [600, 470], [648, 440]], 'fude', 18),
  curve([[782, 445], [796, 510], [846, 548], [900, 570], [948, 618], [982, 628], [986, 646], [950, 656]], 'fude', 23),
  curve([[950, 656], [890, 640], [830, 610], [760, 596], [690, 548], [650, 460]], 'fude', 19),
  curve([[706, 566], [744, 622], [800, 660], [846, 706], [872, 712], [864, 730], [826, 728], [760, 690], [680, 620], [625, 486]], 'fude', 17),
  curve([[762, 378], [830, 356], [884, 292], [892, 210], [846, 130]], 'fude', 21), curve([[846, 130], [930, 196], [946, 300], [890, 392], [790, 440]], 'fude', 23),
  curve([[300, 226], [326, 218], [352, 200]], 'fude', 18),
  curve([[318, 236], [330, 240], [340, 230]], 'fude', 14, C.red),
  curve([[172, 222], [160, 232], [170, 246], [192, 236], [182, 222]], 'beta', 10),
  curve([[208, 258], [216, 284], [226, 261]], 'inazuma', 9), curve([[244, 340], [236, 314], [226, 330]], 'inazuma', 8),
  curve([[282, 284], [255, 300], [236, 332], [268, 338], [306, 312]], 'beta', 8, C.red),
  curve([[404, 192], [430, 138], [456, 106], [448, 152], [424, 204]], 'beta', 8),
  curve([[440, 250], [500, 268], [575, 300], [640, 345]], 'honoo', 20), curve([[700, 340], [735, 395], [742, 455], [722, 505]], 'honoo', 24),
  curve([[372, 250], [392, 310], [396, 372], [380, 420]], 'honoo', 22), curve([[900, 250], [908, 310], [870, 360]], 'honoo', 16),
  curve([[352, 338], [398, 346], [372, 376], [416, 390], [384, 420], [430, 440], [410, 470]], 'inazuma', 12)
];
const HERO_PINS = { eye: [326, 216], ear: [432, 128], ear2: [372, 118], mouth: [226, 282], tail: [890, 200] };
const inkOf = strokes => { const c = mk(PW, PH), g = c.getContext('2d', { willReadFrequently: true }); strokes.forEach(s => drawStroke(g, s)); return c; };
