/* 街・人物・アイテムの絵。art/ の画像は Gemini で作成。読み込めないときは下のコードで描いた絵を使う */
const ART = { street: 'art/street.jpg', ending: 'art/ending.jpg', title: 'art/title.jpg', shop: 'art/shop.jpg', river: 'art/river.jpg', plaza: 'art/plaza.jpg' };
for (const k of ['dogfood', 'imo', 'niku', 'kumo', 'suit', 'rain', 'kabuki', 'inu', 'hearts', 'flowers', 'ribbon', 'neko', 'plug1', 'plug2', 'plug3', 'plug4', 'd_base', 'd_suit', 'd_rain', 'd_kabuki', 'd_inu', 'p_base', 'p_suit', 'p_rain', 'p_kabuki', 'p_inu', 's_base', 's_suit', 's_rain', 's_kabuki', 's_inu', 'b_base', 'b_suit', 'b_rain', 'b_kabuki', 'b_inu', 'bubble']) ART[k] = `art/${k}.webp`;
for (const k of ['base', 'suit', 'rain', 'kabuki', 'inu']) for (const p of 'gefk') ART[`${p}_${k}`] = `art/${p}_${k}.webp`;
const IMG = {}, artReady = Promise.all(Object.keys(ART).map(k => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = r; i.src = ART[k]; })));

const calmMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
const LW = 5;
function P(c, fill, d, lw = LW, stroke = C.ink) { const p = typeof d === 'string' ? new Path2D(d) : d; c.lineJoin = c.lineCap = 'round'; if (fill) { c.fillStyle = fill; c.fill(p); } if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.stroke(p); } }
function O(c, fill, x, y, rx, ry = rx, lw = LW, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = C.ink; c.stroke(); } }
function R(c, fill, x, y, w, h, r = 0, lw = LW) { c.beginPath(); c.roundRect(x, y, w, h, r); c.lineJoin = 'round'; if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = C.ink; c.stroke(); } }
function dots(c, color, x, y, w, h, fade, gap = 15) { c.fillStyle = color; for (let j = 0, b = y; b < y + h; b += gap * .866, j++) for (let a = x + (j % 2) * gap / 2; a < x + w; a += gap) { const r = gap * .46 * fade((a - x) / w, (b - y) / h); if (r > .5) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); } } }

/* ---- 背景（横2400。x=-400〜2000） ---- */
function paintStreet() {
  const k = 1.25, cv = mk(2400 * k, 900 * k), c = cv.getContext('2d'); c.scale(k, k); c.translate(400, 0);
  const X0 = -400, W = 2400;
  c.fillStyle = C.yel; c.fillRect(X0, 0, W, 900); dots(c, '#ffdf6e', X0, 170, W, 400, (u, v) => v * .95);
  O(c, '#fff4c4', 800, 250, 185, 185, 0); O(c, C.white, 800, 250, 150, 150, 0);
  const cloud = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); P(c, C.white, 'M-120 30C-160 30-165-15-122-20C-120-66-58-80-32-48C-6-90 66-76 70-30C112-40 140 24 100 30Z', 5 / s); P(c, null, 'M-80 8C-60-6-40-4-28 8M20-18C40-30 56-20 58-6', 4 / s); c.restore(); };
  cloud(190, 130, 1); cloud(1330, 170, 1.25); cloud(-230, 210, 1.2); cloud(1850, 100, .9);
  // 遠景の丘と屋根
  P(c, '#f0a81c', 'M-400 520C-200 400 0 430 160 470S520 380 760 440S1200 380 1400 450S1800 400 2000 470V700H-400Z', 0);
  c.fillStyle = '#d98d14'; for (let x = -400, i = 0; x < 2000; x += 92, i++) { const h = 60 + (i * 37 % 50); c.beginPath(); c.moveTo(x - 8, 560 - h); c.lineTo(x + 44, 525 - h); c.lineTo(x + 96, 560 - h); c.lineTo(x + 88, 640); c.lineTo(x, 640); c.fill(); }
  // 家
  const house = (x, w, wall, roof, y = 330, kind = 0) => {
    R(c, wall, x, y, w, 330, 0); dots(c, 'rgba(28,36,102,.16)', x + 3, y + 4, w - 6, 80, (u, v) => .9 * (1 - v), 12);
    const p = new Path2D(`M${x - 46} ${y + 12}L${x + 30} ${y - 92}H${x + w - 30}L${x + w + 46} ${y + 12}Z`); P(c, roof, p, 6); c.save(); c.clip(p); c.strokeStyle = C.ink; c.lineWidth = 3;
    for (let r = 0; r < 4; r++) { const yy = y - 92 + r * 27; for (let a = x - 60 + (r % 2) * 14; a < x + w + 60; a += 28) { c.beginPath(); c.arc(a, yy, 14, 0, Math.PI); c.stroke(); } } c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(x, y - 92); c.lineTo(x + w * .34, y - 92); c.lineTo(x + w * .2, y + 12); c.lineTo(x - 50, y + 12); c.fill(); c.restore();
    R(c, roof, x + 20, y - 104, w - 40, 16, 8);
    const win = (a, b, q, h) => { R(c, '#fff', a - 6, b - 6, q + 12, h + 12, 3); R(c, '#8ec9f5', a, b, q, h); P(c, '#d4edff', `M${a + 4} ${b + h - 3}L${a + q * .5} ${b + 3}H${a + q * .8}L${a + q * .34} ${b + h - 3}Z`, 0); P(c, null, `M${a + q / 2} ${b}V${b + h}`, 4); };
    win(x + 34, y + 62, w * .34, 78); win(x + w * .56, y + 62, w * .28, 78);
    if (kind) { P(c, C.white, `M${x + w * .52} ${y + 160}H${x + w * .95}V${y + 178}H${x + w * .52}Z`); for (let a = 0; a < 6; a++) P(c, null, `M${x + w * .55 + a * w * .07} ${y + 178}V${y + 210}`, 4); R(c, [C.red, C.white, C.blue][kind % 3], x + w * .6, y + 136, 34, 50, 4, 4); R(c, C.white, x + w * .76, y + 136, 34, 40, 4, 4); }
  };
  house(-360, 270, C.pink, C.red, 350, 1); house(10, 300, C.white, C.blue, 320, 0); house(420, 250, '#ff9d5c', C.ink, 366, 2); house(1010, 320, C.white, C.red, 326, 1); house(1440, 260, '#8fd6b4', C.blue, 356, 2); house(1770, 280, C.pink, C.ink, 330, 1);
  // 柿の木
  P(c, '#8a4b2a', 'M760 660C772 590 752 540 730 500M766 570C790 530 806 510 820 490', 20, '#8a4b2a'); 
  P(c, C.green, 'M660 470C630 420 680 370 722 388C740 334 820 340 830 388C880 380 906 440 866 476C870 520 800 540 772 512C740 546 670 530 660 470Z', 6); dots(c, '#237a53', 676, 440, 180, 70, (u, v) => v * .8 * (1 - Math.abs(u - .5) * 1.4), 12);
  for (const [x, y] of [[700, 430], [752, 400], [800, 450], [836, 418], [742, 478], [800, 388]]) { O(c, '#ff7a1c', x, y, 14, 13, 4); P(c, C.green, `M${x - 8} ${y - 10}L${x} ${y - 15}L${x + 8} ${y - 10}L${x} ${y - 6}Z`, 3); }
  // ブロック塀
  R(c, '#e9e6f5', X0 - 10, 560, 2420, 118, 0); c.strokeStyle = '#a9a8d0'; c.lineWidth = 3;
  for (let r = 0; r < 3; r++) { const y = 578 + r * 34; c.beginPath(); c.moveTo(X0, y); c.lineTo(2000, y); c.stroke(); for (let x = X0 + (r % 2) * 40; x < 2000; x += 80) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, Math.min(676, y + 34)); c.stroke(); } }
  for (let x = X0 + 60; x < 2000; x += 320) for (let q = 0; q < 3; q++) O(c, C.ink, x + q * 22 - 22, 607 - (q == 1 ? 8 : 0), 8, 8, 0);
  R(c, C.white, X0 - 10, 550, 2420, 18, 4);
  // 道
  c.fillStyle = '#b9bde6'; c.fillRect(X0, 676, W, 224); c.fillStyle = '#8f95d1'; c.fillRect(X0, 676, W, 20); dots(c, '#a3a8dc', X0, 780, W, 120, (u, v) => v * .9, 16);
  P(c, null, `M${X0} 678H2000`, 6); c.fillStyle = C.white; for (let x = X0; x < 2000; x += 190) { c.beginPath(); c.moveTo(x, 852); c.lineTo(x + 118, 852); c.lineTo(x + 106, 872); c.lineTo(x - 14, 872); c.fill(); }
  for (let x = X0 + 30; x < 2000; x += 240) { R(c, '#8f95d1', x, 688, 54, 16, 3, 3); for (let a = 1; a < 5; a++) P(c, null, `M${x + a * 11} 690V702`, 3); }
  // 草
  for (let x = X0 + 14, i = 0; x < 2000; x += 130 + (i * 53 % 90), i++) P(c, C.green, `M${x} 678Q${x - 4} 656 ${x - 14} 648Q${x + 4} 654 ${x + 8} 664Q${x + 12} 644 ${x + 24} 640Q${x + 18} 660 ${x + 22} 678Z`, 4);
  // 電柱
  const pole = x => { R(c, '#6f76b8', x, -20, 26, 712, 0, 6); c.fillStyle = '#9aa0d8'; c.fillRect(x + 5, -20, 6, 700); R(c, '#6f76b8', x - 74, 60, 174, 12, 3); R(c, '#6f76b8', x - 60, 112, 146, 12, 3); for (const a of [-64, -24, 50, 88]) R(c, C.white, x + a - 6, 44, 13, 17, 3, 4); R(c, C.white, x + 30, 138, 44, 66, 8); P(c, null, `M${x + 30} 156H${x + 74}M${x + 30} 186H${x + 74}`, 4); for (let i = 0; i < 7; i++) P(c, null, `M${x - 12} ${260 + i * 36}H${x}M${x + 26} ${278 + i * 36}H${x + 38}`, 5); c.save(); c.beginPath(); c.rect(x, 560, 26, 110); c.clip(); for (let i = -1; i < 8; i++) P(c, i % 2 ? C.ink : C.yel, `M${x - 10} ${570 + i * 20}L${x + 40} ${550 + i * 20}V${570 + i * 20}L${x - 10} ${590 + i * 20}Z`, 0); c.restore(); P(c, null, `M${x} 560H${x + 26}M${x} 560V670M${x + 26} 560V670`, 5); };
  const wire = (a, b, y, s) => P(c, null, `M${a} ${y}Q${(a + b) / 2} ${y + s} ${b} ${y}`, 3.5);
  for (const [y, s] of [[46, 90], [50, 120], [112, 86]]) { wire(-470, 330, y, s); wire(340, 1360, y, s); wire(1372, 2100, y, s); } pole(332); pole(1358);
  for (const [x, y] of [[560, 106], [592, 109], [1100, 100]]) { P(c, C.ink, `M${x - 18} ${y - 4}Q${x - 8} ${y - 26} ${x + 8} ${y - 22}L${x + 18} ${y - 16}L${x + 8} ${y - 12}Q${x + 2} ${y + 2} ${x - 18} ${y - 4}Z`, 0); }
  // カーブミラー・止まれ・自販機
  P(c, null, 'M900 690V452', 16); P(c, null, 'M900 690V452', 9, '#ff7a1c'); O(c, '#ff7a1c', 900, 420, 54); O(c, '#bfe3fb', 900, 420, 42); P(c, '#e8f6ff', 'M874 436Q878 398 914 392Q890 408 890 446Z', 0); P(c, C.red, 'M868 438L882 426H900L912 438Z', 3);
  P(c, null, 'M-40 690V470', 14); P(c, null, 'M-40 690V470', 7, C.white); P(c, C.red, 'M-98 412H18L-40 510Z', 7); c.fillStyle = C.white; c.font = '22px "Dela Gothic One","Noto Sans JP",sans-serif'; c.textAlign = 'center'; c.fillText('止まれ', -40, 446);
  R(c, C.red, 1556, 470, 130, 216, 8, 6); R(c, C.white, 1570, 486, 102, 96, 5); ['#2f6fe0', '#ffc81f', '#2f9e6b', '#ff7a1c', '#1c2466', '#e5344d', '#2f6fe0', '#ffc81f'].forEach((q, i) => R(c, q, 1578 + i % 4 * 23, 494 + (i >> 2) * 44, 16, 34, 4, 3)); R(c, C.ink, 1576, 640, 88, 26, 4); O(c, C.white, 1660, 610, 6, 6, 3);
  // 犬小屋
  R(c, '#ff9d5c', 1196, 590, 190, 112, 0, 6); P(c, null, 'M1200 628H1382M1200 664H1382', 3); P(c, C.ink, 'M1256 702V660A35 35 0 0 1 1326 660V702Z', 0); P(c, C.blue, 'M1166 600L1226 516H1356L1416 600Z', 7); P(c, null, 'M1196 572H1388M1214 544H1370', 3.5);
  R(c, C.white, 1254, 602, 74, 20, 4, 4); c.fillStyle = C.ink; c.font = '15px "Dela Gothic One","Noto Sans JP",sans-serif'; c.fillText('いぬ', 1291, 618);
  return cv;
}
let STREET = null;
function drawStreet(c, up = 0) { if (IMG.street) { c.drawImage(IMG.street, -400, 0, 2400, 900); if (up > 0) { c.save(); c.scale(1, -1); c.drawImage(IMG.street, 0, 0, IMG.street.width, IMG.street.height * Math.min(1, up / 900), -400, 0, 2400, Math.min(900, up)); c.restore(); } } else c.drawImage(STREET ||= paintStreet(), -400, 0, 2400, 900); }

/* ---- 主人公：足もと中央が原点、右向き、背丈およそ300 ---- */
/* Geminiの主人公：腰から下を左右に分けて振り、歩かせる */
/* 足の中心の横位置（画像の幅に対する割合）。p_＝普段 s_＝驚き b_＝「便法」と叫ぶ d_＝ダンス e_・f_＝変なダンス k_＝写真の決めポーズ（g_は顔アップ） */
const FOOT = { e_base: .493, e_suit: .497, e_rain: .489, e_kabuki: .499, e_inu: .499, f_base: .468, f_suit: .467, f_rain: .451, f_kabuki: .473, f_inu: .465, k_base: .549, k_suit: .467, k_rain: .529, k_kabuki: .535, k_inu: .489, d_base: .4, d_suit: .4, d_rain: 0.43, d_kabuki: .48, d_inu: .47, p_base: .535, p_suit: .548, p_rain: 0.531, p_kabuki: .556, p_inu: .535, s_base: 0.443, s_suit: 0.453, s_rain: 0.5, s_kabuki: 0.482, s_inu: 0.49, b_base: 0.448, b_suit: 0.467, b_rain: 0.571, b_kabuki: 0.496, b_inu: 0.47 };
function playerImg(c, key, im, x, y, fit, walk, t, mood) {
  const k = 318 / 1021, h = im.height * k, ox = FOOT[key] * im.width * k, w = im.width * k, hip = { base: .67, suit: .7, rain: .775, inu: .79, kabuki: 1 }[fit], mid = { base: .52, suit: .52, rain: .5, inu: .52 }[fit] || .5, on = walk !== 0, s = Math.sin(walk), hy = -h * (1 - hip);
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(28,36,102,.28)'; c.beginPath(); c.ellipse(4, -2, 70, 11, 0, 0, TAU); c.fill();
  const pose = key[0] !== 'p', bob = on ? -Math.abs(Math.cos(walk)) * 8 : 0, br = on ? 1 : 1 + Math.sin(t * 2.4) * .008, hop = mood === 'shock' && !on ? -Math.abs(Math.sin(t * 11)) * 10 : 0;
  c.translate(mood === 'shock' ? -8 : 0, bob + hop); c.rotate(mood === 'shock' ? -.07 : on ? s * .035 : mood === 'proud' ? .03 * Math.sin(t * 3) : 0); c.scale(1, br);
  if (hip < 1 && !pose) for (const f of [0, 1]) { const sx = f ? im.width * mid : 0, sw = f ? im.width * (1 - mid) : im.width * mid, top = im.height * (hip - .03), px = -ox + w * (mid + (f ? .16 : -.16)); c.save(); c.translate(px, hy); c.rotate(on ? (f ? s : -s) * .3 : 0); c.drawImage(im, sx, top, sw, im.height - top, -ox + sx * k - px, -h + top * k - hy, sw * k, (im.height - top) * k); c.restore(); }
  c.drawImage(im, 0, 0, im.width, im.height * (pose ? 1 : hip), -ox, -h, w, h * (pose ? 1 : hip));
  if (mood === 'shock') { c.fillStyle = C.red; c.strokeStyle = C.white; c.lineWidth = 9; c.lineJoin = 'round'; c.font = '62px "Dela Gothic One","Noto Sans JP",sans-serif'; c.textAlign = 'center'; c.strokeText('！', -74, -h + 10); c.fillText('！', -74, -h + 10); }
  c.restore();
}
function drawPlayer(c, x, y, fit, walk, t, mood) {
  const key = [walk === 0 && { shock: 's_', shout: 'b_', dance: 'd_', dance1: 'e_', dance2: 'f_', pose: 'k_' }[mood] + fit, /^dance|pose/.test(mood) && 'd_' + fit, 'p_' + fit].find(k => IMG[k]);
  if (key) return playerImg(c, key, IMG[key], x, y, fit, walk, t, mood);
  c.save(); c.translate(x, y); const sw = Math.sin(walk) * 24 * (walk ? 1 : 0), bob = walk ? -Math.abs(Math.cos(walk)) * 8 : Math.sin(t * 2.2) * 2;
  c.fillStyle = 'rgba(28,36,102,.28)'; c.beginPath(); c.ellipse(4, 0, 66, 11, 0, 0, TAU); c.fill();
  const F = { base: { body: C.red, leg: C.blue }, suit: { body: '#4a5080', leg: '#4a5080' }, rain: { body: C.yel, leg: C.yel }, kabuki: { body: C.red, leg: C.ink }, inu: { body: '#c98a4b', leg: '#c98a4b' } }[fit] || {};
  const leg = (s, f) => { c.save(); c.translate(f ? 14 : -14, -72 + bob); c.rotate(s * Math.PI / 180); R(c, F.leg, -14, 0, 28, 54, 8); P(c, fit === 'rain' ? C.red : fit === 'inu' ? '#fff1d6' : fit === 'suit' ? C.ink : C.white, 'M-15 48H14Q36 50 34 70H-17Z'); c.restore(); };
  leg(-sw, 0); leg(sw, 1); c.translate(0, bob);
  const arm = (s, f) => { c.save(); c.translate(f ? -4 : 18, -138); c.rotate((s + (mood === 'shock' ? (f ? -125 : -150) : mood === 'proud' ? (f ? 38 : -20) : 8)) * Math.PI / 180); R(c, F.body, -12, -6, 25, fit === 'kabuki' ? 50 : 56, 12); if (fit === 'kabuki') R(c, C.white, -28, 2, 56, 58, 5); O(c, fit === 'inu' ? '#fff1d6' : C.skin, 0, 60, 12, 12); c.restore(); };
  arm(sw * .9, 0);
  if (fit === 'kabuki') { P(c, F.body, 'M-38-150Q0-166 38-150L54-40H-54Z', 6); P(c, C.white, 'M-12-158L4-112L22-156Z', 4); R(c, C.yel, -44, -108, 88, 24, 3); for (const a of [-30, 0, 30]) O(c, C.white, a, -62, 11, 11, 4); }
  else P(c, F.body, fit === 'rain' ? 'M-34-152Q0-166 34-152L56-58H-56Z' : 'M-34-152Q0-166 34-152L42-66Q0-56-42-66Z', 6);
  if (fit === 'suit') { P(c, C.white, 'M-4-158L14-108L30-154Z', 4); P(c, C.red, 'M11-150L17-146L20-116L14-108L8-118Z', 3); }
  if (fit === 'base') { R(c, C.white, -42, -118, 84, 16, 0, 4); }
  if (fit === 'rain') for (const a of [-134, -108, -82]) O(c, C.white, 14, a, 5, 5, 3);
  if (fit === 'inu') { O(c, '#fff1d6', 12, -104, 25, 34, 4); c.save(); c.translate(-38, -84); c.rotate(Math.sin(t * 9) * .35); P(c, '#c98a4b', 'M4 8C-34 8-52-18-40-46C-30-30-16-18 6-12Z'); c.restore(); }
  arm(-sw * .9, 1);
  // 頭
  c.translate(4, -206); const tilt = mood === 'shock' ? -.12 : 0; c.rotate(tilt);
  if (fit === 'kabuki') P(c, C.red, 'M-40-40C-96-50-104 60-74 120C-60 96-44 60-30 40Z', 6);
  if (fit === 'inu') { O(c, '#c98a4b', 0, 0, 72, 68, 6); P(c, '#8a4b2a', 'M-44-50C-84-66-104-10-78 26C-60 20-50-8-30-30Z', 6); O(c, C.skin, 12, 8, 46, 45, 5); P(c, '#8a4b2a', 'M20-58C48-84 76-70 78-34C66-24 48-30 36-44Z', 6); }
  else { O(c, C.skin, 0, 0, 60, 58, 6); O(c, C.skin, -14, 12, 11, 13, 5); if (fit !== 'rain') P(c, fit === 'kabuki' ? C.ink : '#3a2a4d', 'M58-10C40-16 26-26 20-34C16-18 4-8-10-6L-16 6C-24-4-32 6-24 22C-30 36-40 40-48 36C-76 8-70-50-28-64C22-80 60-50 58-10Z', 6); else { P(c, C.yel, 'M56-22C20-34-10-20-18 12C-22 34-16 48-4 60C-50 64-76 30-70-14C-62-74 24-88 56-22Z', 6); P(c, C.yel, 'M18-40Q62-44 84-18Q50-28 22-22Z', 5); } }
  const by = fit === 'inu' ? 6 : 4; c.fillStyle = C.ink; if (mood === 'shock') { O(c, C.white, 18, by, 11, 14, 4); O(c, C.white, 44, by, 10, 14, 4); O(c, C.ink, 22, by, 4, 5, 0); O(c, C.ink, 46, by, 4, 5, 0); O(c, C.ink, 34, by + 28, 9, 11, 0); } else if (mood === 'proud') { P(c, null, `M10 ${by + 2}Q18 ${by - 9} 26 ${by + 2}M38 ${by + 2}Q45 ${by - 9} 52 ${by + 2}`, 5); P(c, C.red, `M22 ${by + 17}Q34 ${by + 24} 46 ${by + 17}Q42 ${by + 36} 32 ${by + 35}Q24 ${by + 32} 22 ${by + 17}Z`, 4); } else { O(c, C.ink, 19, by, 6, 9, 0); O(c, C.ink, 45, by, 5.5, 9, 0); O(c, C.white, 21, by - 4, 2.4, 2.4, 0); O(c, C.white, 47, by - 4, 2.2, 2.2, 0); P(c, null, `M27 ${by + 22}Q34 ${by + 27} 41 ${by + 22}`, 4.5); }
  c.fillStyle = 'rgba(229,52,77,.38)'; c.beginPath(); c.ellipse(8, by + 18, 9, 6, 0, 0, TAU); c.ellipse(51, by + 17, 6, 6, 0, 0, TAU); c.fill();
  if (fit === 'kabuki') P(c, null, `M8 ${by - 16}Q18 ${by - 26} 29 ${by - 14}M36 ${by - 14}Q46 ${by - 26} 54 ${by - 16}M6 ${by + 20}Q0 ${by + 30} 4 ${by + 42}`, 5, C.red);
  c.restore();
}

/* ---- 回り道と目的地の景色。1枚＝横1461×縦900。左右は鏡写しでつなぐ ---- */
const SCW = 1461;
function drawScene(c, k, scroll, L, R2, up = 0) {
  const im = IMG[k]; if (!im) { /* 専用の絵がないとき：手持ちの背景で代用 */
    const t = k === 'river' ? IMG.ending : IMG.title; c.fillStyle = C.yel; c.fillRect(L, -up, R2 - L, 900 + up);
    for (let i = Math.floor((L + scroll) / 2400) - 1; i * 2400 - scroll < R2; i++) { c.save(); c.translate(i * 2400 - scroll, 0); if (i & 1) { c.translate(2400, 0); c.scale(-1, 1); } if (t) c.drawImage(t, 0, -674, 2402, 1350); c.restore(); }
    { c.fillStyle = '#d5c7e3'; c.fillRect(L, 676, R2 - L, 224); P(c, null, `M${L} 676H${R2}`, 5); P(c, null, `M${L} 700H${R2}`, 4, C.white); }
    if (k === 'plaza') { for (const x of [740, 960]) { R(c, C.white, x - scroll - 162, 350, 34, 330, 0, 6); for (let y = 360; y < 660; y += 56) P(c, C.red, `M${x - scroll - 159} ${y + 26}L${x - scroll - 131} ${y}V${y + 26}L${x - scroll - 159} ${y + 52}Z`, 0); } R(c, C.white, 520 - scroll, 300, 400, 96, 18, 8); }
    return; }
  for (let i = Math.floor((L + scroll) / SCW); i * SCW - scroll < R2; i++) for (const v of up > 0 ? [0, 1] : [0]) { c.save(); c.translate(i * SCW - scroll, 0); if (i & 1) { c.translate(SCW, 0); c.scale(-1, 1); } if (v) c.drawImage(im, 0, 0, im.width, 6, 0, -up - 2, SCW + 1, up + 4); else c.drawImage(im, 0, 0, SCW + 1, 900); c.restore(); }
}
/* ---- ギャグ漫画の効果 ---- */
function rays(c, x, y, R, cols, t, n = 16, al = 1) { c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(t); for (let i = 0; i < n * cols.length; i++) { const a = i / (n * cols.length) * TAU, b = (i + 1.04) / (n * cols.length) * TAU; c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.lineTo(Math.cos(b) * R, Math.sin(b) * R); c.fill(); } c.restore(); }
function sfx(c, s, x, y, z, rot = 0, col = C.red) { c.save(); c.translate(x, y); c.rotate(rot); c.font = `${z}px "Dela Gothic One","Noto Sans JP",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .34; c.strokeStyle = C.ink; c.strokeText(s, 0, 0); c.lineWidth = z * .2; c.strokeStyle = C.white; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }
const GAG = { base: ['ガーン！！', '#ffd93b', '#ff8fb1'], suit: ['ズコーッ！', '#8fd8ff', '#ffe98a'], rain: ['バレたーっ！', '#ffb3d1', '#a8f0c6'], kabuki: ['いよっ…あれ？', '#ffe04a', '#ff9d6e'], inu: ['わんてこった！', '#b7f07a', '#ffe98a'] };
/* 顔の大アップ。u＝出てからの秒数。顔がびよーんと飛び出し、あごが伸びる */
function drawGag(c, w, h, u, fit) {
  const [txt, a, b] = GAG[fit], im = IMG['g_' + fit], m = Math.min(w, h), cx = w / 2, cy = h * .52; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); rays(c, cx, cy, Math.hypot(w, h), [a, b], calmMotion ? 0 : u * .25, 11); dots(c, 'rgba(255,255,255,.75)', 0, 0, w, h, (p, q) => clamp(Math.hypot(p - .5, (q - .5)) * 1.5 - .25), m / 22);
  for (let i = 0; i < 9; i++) { const q = (u * .9 + i / 9) % 1, an = i * 2.4, r = m * (.35 + q * .5); c.globalAlpha = 1 - q; c.save(); c.translate(cx + Math.cos(an) * r * (w / m * .62), cy - Math.abs(Math.sin(an)) * r * .75); c.rotate(u * 4 + i); P(c, i % 3 ? C.yel : C.white, star(m * .045, m * .02, 5), m * .01); c.restore(); } c.globalAlpha = 1;
  const pop = u < .16 ? smooth(0, .16, u) * 1.22 : 1 + .22 * Math.exp(-(u - .16) * 5) * Math.cos((u - .16) * 24), jaw = calmMotion ? .1 : Math.max(0, .34 * smooth(.35, .55, u) * (1 + .28 * Math.sin(u * 19)) * (1 - .35 * smooth(1.6, 2.2, u))), wob = calmMotion ? 0 : Math.sin(u * 15) * .02;
  if (im) { const H = Math.min(h * .93, w * 1.05 * im.height / im.width), k = H / im.height, W = im.width * k, cutY = { base: .5, suit: .47, rain: .52, kabuki: .57, inu: .55 }[fit]; c.save(); c.translate(cx, h); c.rotate(wob); c.scale(pop * (1 - jaw * .18), 2 - pop > 0 ? (2 - pop) * .5 + .5 : 1); const low = H * (1 - cutY), ex = jaw * H * .34, top = -H - ex * .35; c.drawImage(im, 0, im.height * cutY, im.width, im.height * (1 - cutY), -W / 2, top + H * cutY - 1, W, low + ex + 2); c.drawImage(im, 0, 0, im.width, im.height * cutY, -W / 2, top, W, H * cutY); c.restore(); }
  const L = [...txt], z = Math.min(m * .165, w * .86 / L.length), y = h - z * .72; L.forEach((ch, i) => { const s = clamp((u - .25 - i * .055) / .18), e = s < 1 ? s * (2.2 - 1.2 * s) : 1; if (s > 0) sfx(c, ch, cx + (i - (L.length - 1) / 2) * z * .98, y - (calmMotion ? 0 : Math.abs(Math.sin(u * 6 - i * .5)) * z * .14) - (1 - e) * h * .5, z, (i % 2 ? .1 : -.1), i % 2 ? C.red : C.blue); }); c.restore();
}
function confetti(c, t, L, R2, n = 60) { const col = [C.red, C.blue, C.white, C.green, C.pink]; for (let i = 0; i < n; i++) { const a = i * 137.5, x = L + ((a * 7.3 + Math.sin(t * 1.3 + i) * 40) % (R2 - L) + R2 - L) % (R2 - L), y = ((a * 11 + t * (70 + i % 5 * 18)) % 1000) - 60; c.save(); c.translate(x, y); c.rotate(t * 2 + i); c.scale(1, Math.cos(t * 4 + i)); c.fillStyle = col[i % 5]; c.fillRect(-9, -6, 18, 12); c.restore(); } }

/* ---- アイテム：中心が原点、半径およそ100 ---- */
const star = (r1, r2, n, x = 0, y = 0, a0 = -Math.PI / 2) => { const p = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, r = i % 2 ? r2 : r1; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } p.closePath(); return p; };
const flower = (c, x, y, r, pet, mid, n = 7) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; O(c, pet, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .42, r * .3, 5, a); } O(c, mid, x, y, r * .38, r * .38, 5); };
const heart = (x, y, s) => `M${x} ${y + 40 * s}C${x - 62 * s} ${y} ${x - 46 * s} ${y - 46 * s} ${x} ${y - 16 * s}C${x + 46 * s} ${y - 46 * s} ${x + 62 * s} ${y} ${x} ${y + 40 * s}Z`;
const puff = (c, f, x, y, r) => { c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU, b = (i - .5) / 12 * TAU; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? c.quadraticCurveTo(x + Math.cos(b) * r * 1.3, y + Math.sin(b) * r * 1.3, px, py) : c.moveTo(px, py); } c.fillStyle = f; c.fill(); c.lineWidth = 5; c.strokeStyle = C.ink; c.stroke(); };
const plugArt = (c, f) => { P(c, f, 'M-24 24H24L16 92Q0 102-16 92Z', 6); P(c, f, 'M-52-10C-58-112 58-112 52-10Q50 34 0 34T-52-10Z', 6); O(c, C.ink, -16, -34, 5, 6, 0); O(c, C.ink, 16, -34, 5, 6, 0); P(c, null, 'M-10-18Q0-8 10-18', 5); };
const ITEMS = {
  food: [
    { id: 'dogfood', name: 'いつものドッグフード', v: 6, say: '毎日食べている味。犬は一口で飽きた。', draw: c => { P(c, '#8a4b2a', 'M-66-8C-60-52-20-58 0-50C30-66 64-40 68-8Z'); for (const [x, y] of [[-34, -26], [-6, -36], [24, -30], [44, -18], [4, -16], [-18, -14]]) O(c, '#b9713f', x, y, 11, 9, 4); P(c, C.blue, 'M-84-10H84L66 54H-66Z', 6); P(c, C.white, 'M-20 10H20L24 2Q36 4 32 16Q38 28 26 32L20 26H-20L-26 32Q-38 28-32 16Q-36 4-24 2Z', 4); } },
    { id: 'imo', name: 'ほかほかの焼きいも', v: 13, say: '甘い湯気に少し鼻が動いた。', draw: c => { P(c, '#8c2f6b', 'M-84 34C-96-4-40-48 10-50C60-52 92-30 84-6C70 30-70 70-84 34Z', 6); P(c, C.yel, 'M6-50C60-54 92-30 84-6C78 8 50 22 22 32C34 0 24-30 6-50Z', 5); P(c, null, 'M-58 10L-44 4M-30-14L-16-20M-40 34L-26 30', 4); P(c, null, 'M30-64Q20-76 30-86T30-104M58-58Q48-70 58-80T58-98', 5, C.white); } },
    { id: 'niku', name: '顔より大きい骨つき肉', v: 19, say: '目が丸くなった。しっぽが一回転した。', draw: c => { c.save(); c.rotate(-.5); P(c, C.white, 'M-104-12H104Q112-40 92-40Q76-38 78-20H-78Q-76-38-92-40Q-112-40-104-12Z', 0); R(c, C.white, -96, -13, 192, 26, 10); for (const a of [-98, 98]) { O(c, C.white, a, -14, 17, 16); O(c, C.white, a, 14, 17, 16); R(c, C.white, a - (a > 0 ? 24 : -2), -11, 22, 22, 0, 0); } O(c, '#b9552f', 0, 0, 62, 56, 6); O(c, '#e88a5a', -34, 0, 22, 42, 5); O(c, '#fff1d6', -34, 0, 8, 14, 4); P(c, null, 'M12-34Q30-28 36-12', 6, '#f0a37c'); c.restore(); } },
    { id: 'kumo', name: '雲でできた骨', v: 24, say: 'かじっても消えない。犬の常識がゆらいだ。', draw: c => { c.save(); c.rotate(-.3); P(c, C.white, 'M-58-22C-50-70-104-74-100-36C-130-20-112 30-82 22C-74 52-42 46-44 22C-10 34 12 32 46 20C48 54 84 50 84 22C120 28 124-20 100-32C108-70 58-76 56-24C20-12-24-14-58-22Z', 6); P(c, null, 'M-84-14C-78-28-62-26-60-14M62-8C70-22 88-18 88-4M-20 8C-8 0 10 0 18 8', 4.5, C.blue); c.restore(); P(c, C.yel, star(16, 7, 5, -62, -78), 4); P(c, C.yel, star(13, 6, 5, 70, 66), 4); } }
  ],
  wear: [
    { id: 'suit', name: 'よそいきのスーツ', v: 6, say: 'きちんとしている。だが犬には関係ない。', draw: c => { P(c, '#4a5080', 'M-40-72L-88-40L-76 70H76L88-40L40-72Z', 6); P(c, C.white, 'M-30-74L0 10L30-74Z', 5); P(c, C.red, 'M-8-62H8L5-48L13-8L0 8L-13-8L-5-48Z', 4); P(c, null, 'M-52-20V70M52-20V70', 5); O(c, C.yel, 0, 36, 5, 5, 3); } },
    { id: 'rain', name: '晴れの日のレインコート', v: 13, say: '空を見上げ、あなたを見て、首をかしげた。', draw: c => { P(c, C.yel, 'M-40-52L-92 0L-70 24L-56 10L-66 78H66L56 10L70 24L92 0L40-52Z', 6); P(c, C.yel, 'M-44-40C-50-98 50-98 44-40C20-20-20-20-44-40Z', 6); P(c, '#d98d14', 'M-28-44C-28-78 28-78 28-44C14-32-14-32-28-44Z', 5); P(c, null, 'M0-26V78', 5); for (const y of [0, 28, 56]) O(c, C.white, 14, y, 6, 6, 4); } },
    { id: 'kabuki', name: '歌舞伎の大見得', v: 19, say: '「いよっ」の気迫に一歩さがった。', draw: c => { P(c, C.white, 'M-34-70H34L98-38L88 34L52 24V78H-52V24L-88 34L-98-38Z', 6); P(c, C.red, 'M-34-70H34L46 78H-46Z', 6); P(c, C.white, 'M-16-70L0-18L18-70Z', 4); R(c, C.yel, -44, 2, 88, 24, 2); for (const x of [-72, 72]) O(c, C.red, x, -4, 13, 13, 4); O(c, C.white, 0, 54, 12, 12, 4); } },
    { id: 'inu', name: '犬の着ぐるみ', v: 24, say: '犬が来た、と犬は思った。', draw: c => { O(c, '#c98a4b', 0, 4, 74, 70, 6); P(c, '#8a4b2a', 'M-50-44C-90-70-112-6-84 34C-64 26-54-4-36-26ZM50-44C90-70 112-6 84 34C64 26 54-4 36-26Z', 6); O(c, '#fff1d6', 0, 32, 38, 30, 5); O(c, C.ink, -26, -8, 8, 11, 0); O(c, C.ink, 26, -8, 8, 11, 0); P(c, C.ink, 'M-13 18H13L0 32Z', 3); P(c, null, 'M0 32V42Q-12 52-20 44M0 42Q12 52 20 44', 5); } }
  ],
  eyes: [
    { id: 'hearts', name: 'ハートのめがね', v: 3, draw: c => { P(c, null, 'M-20-6Q0-18 20-6', 9); P(c, C.red, heart(-54, 4, 1.05), 7); P(c, C.red, heart(54, 4, 1.05), 7); P(c, null, 'M-78-12Q-72-24-62-24M30-12Q36-24 46-24', 6, C.white); } },
    { id: 'flowers', name: 'お花のアイマスク', v: 5, draw: c => { R(c, C.pink, -100, -32, 200, 66, 33, 6); flower(c, -50, 2, 44, C.white, C.yel); flower(c, 50, 2, 44, C.white, C.yel); } },
    { id: 'ribbon', name: '大きな水玉リボン', v: 4, draw: c => { P(c, C.blue, 'M0 0C-40-62-106-66-104 0C-106 66-40 62 0 0C40-62 106-66 104 0C106 66 40 62 0 0Z', 6); for (const [x, y] of [[-76, -20], [-72, 18], [-46, 0], [76, -20], [72, 18], [46, 0]]) O(c, C.white, x, y, 8, 8, 0); R(c, C.yel, -20, -24, 40, 48, 14, 6); } },
    { id: 'neko', name: '寝ている猫のおめめ', v: 8, draw: c => { P(c, C.white, 'M-98-6L-92-62L-52-38Q0-50 52-38L92-62L98-6Q92 48 0 48T-98-6Z', 6); P(c, C.pink, 'M-84-22L-82-46L-64-34ZM84-22L82-46L64-34Z', 3); P(c, null, 'M-66-2Q-44 18-22-2M22-2Q44 18 66-2M-64 4L-74 12M64 4L74 12', 7); P(c, C.red, 'M-8 14H8L0 23Z', 3); c.fillStyle = 'rgba(229,52,77,.4)'; c.beginPath(); c.ellipse(-62, 24, 12, 7, 0, 0, TAU); c.ellipse(62, 24, 12, 7, 0, 0, TAU); c.fill(); } }
  ],
  ears: [
    { id: 'plug1', name: 'ぷにぷに巨大耳栓', draw: c => plugArt(c, '#ff9d1c') },
    { id: 'plug2', name: '焼きちくわの耳栓', draw: c => plugArt(c, '#d99a4e') },
    { id: 'plug3', name: 'マシュマロの耳栓', draw: c => plugArt(c, C.pink) },
    { id: 'plug4', name: '大根の耳栓', draw: c => { plugArt(c, '#f4f7e8'); P(c, C.green, 'M-8-92Q-40-110-34-132Q-8-124 0-96Q8-128 34-132Q40-110 8-92Z', 5); } }
  ]
};
function drawItem(c, it) { if (IMG[it.id]) c.drawImage(IMG[it.id], -100, -100, 200, 200); else it.draw(c); }

/* ---- 回り道の地図 ---- */
function paintMap(c, W, H) {
  c.fillStyle = '#8fd6b4'; c.fillRect(0, 0, W, H); dots(c, '#7cc9a4', 0, 0, W, H, () => .45, 22);
  P(c, null, `M-20 60H${W + 20}M-20 250H${W + 20}M-20 440H${W + 20}M90-20V${H + 20}M300-20V${H + 20}M500-20V${H + 20}M710-20V${H + 20}`, 58, C.ink); P(c, null, `M-20 60H${W + 20}M-20 250H${W + 20}M-20 440H${W + 20}M90-20V${H + 20}M300-20V${H + 20}M500-20V${H + 20}M710-20V${H + 20}`, 48, '#f4f3ff');
  const h = (x, y, f) => { R(c, C.white, x - 22, y - 8, 44, 32, 0, 4); P(c, f, `M${x - 32} ${y - 6}L${x} ${y - 34}L${x + 32} ${y - 6}Z`, 4); };
  [[165, 155, C.blue], [228, 165, C.red], [170, 345, C.pink], [365, 345, C.blue], [435, 350, C.ink], [575, 155, C.red], [640, 165, C.blue], [640, 350, '#ff7a1c']].forEach(a => h(...a));
  for (const [x, y] of [[230, 340], [366, 150], [430, 150], [575, 345]]) { O(c, C.green, x, y, 24, 22, 4); O(c, '#237a53', x + 5, y + 6, 10, 8, 0); }
}
