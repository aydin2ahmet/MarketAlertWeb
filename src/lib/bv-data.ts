/**
 * Hacimli zirve kırılımı sayfası (44. gün, tasarım C "Hız treni", 2026-12-29 Ahmet). Değerler örnektir, gerçek veri değildir; ölçek SOL 60 $.
 * Kural (sunucu, VE): dakika kapanışında o dakikanın en yükseği önceki 24 saatin zirvesinden büyük VE aynı anda son kapanan 5 dakikalık
 * mumun hacmi 20 mumluk ortalamanın 3 katından büyük. 1 adım = 5 dakika. Koltuk: 1 kat = 2 yolcu; 7. yolcu turuncu vagona biner = 3 kat aşıldı.
 * Push metni sunucunun Push.Event.High24h / Push.High24h / Push.Volume / Push.Average metinleri (bv-app.json), gövde PushNotificationTextBuilder biçiminde.
 */
import sizes from '../i18n/bv-shots.json';
import app from '../i18n/bv-app.json';
export const BV_SHOT_VERSION = 'bv1';
export const bvSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/bv-${k}.webp?v=${BV_SHOT_VERSION}`;
export const bvSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];

export const BV_PEAK = 60.5, BV_MULT = 3;
export interface BvCase { k: 'both' | 'peak' | 'vol'; p: number[]; v: number[] }
/** Düğmeler: ikisi birden (çalar), yalnız zirve (sessiz), yalnız hacim (sessiz). p fiyat, v hacim / ortalama. */
export const BV_C: BvCase[] = [
  { k: 'both', p: [60.12, 60.26, 60.23, 60.42, 60.68], v: [.9, 1.3, 1.8, 2.5, 3.5] },
  { k: 'peak', p: [60.12, 60.22, 60.35, 60.31, 60.66], v: [.9, 1.0, .8, 1.1, 1.2] },
  { k: 'vol', p: [60.05, 60.18, 60.10, 60.24, 60.33], v: [.9, 1.4, 2.0, 2.6, 3.5] },
];
export const bvEnd = (s: BvCase) => s.p.length - 1;
export const bvRide = (s: BvCase, i: number) => Math.round(s.v[i] * 2);
export const bvOk = (s: BvCase, i: number): [boolean, boolean] => [s.p[i] > BV_PEAK, s.v[i] > BV_MULT];
export const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? String(o[k]) : m));
const f2 = (loc: string, x: number) => new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(x);

export interface BvT { usd: string; tag: string; start: string; step: string; both: string; peak: string; vol: string }
/** Sahnenin üstündeki tek cümle. */
export function bvSay(T: BvT, loc: string, s: BvCase, i: number) {
  const usd = (x: number) => fill(T.usd, { 0: f2(loc, x) }), o = { p: usd(s.p[i]), n: bvRide(s, i), d: usd(BV_PEAK - s.p[i]) };
  return fill(i === bvEnd(s) ? T[s.k] : i ? T.step : T.start, o);
}
/** Push metni (başlık, gövde). */
export function bvPush(code: string, loc: string): [string, string] {
  const A = (app as any)[code] as { event: string; high: string; vol: string; avg: string }, i = bvEnd(BV_C[0]);
  const k = new Intl.NumberFormat(loc, { maximumFractionDigits: 1 }).format(20.9);
  return [fill(A.event, { 0: 'SOL' }), `↑ ${f2(loc, BV_C[0].p[i])} $ ${A.high} ✓ ∧ ${A.vol} ${k}K ≥ ${fill(A.avg, { 0: BV_MULT, 1: 20 })} ✓`];
}

/* ---------- Çizim (kendi çizimimiz): kafes iskeleli hız treni ---------- */
export const BV_H = 446, BV_FL = 442;
const COAT = ['g1', 'o1', 'fill', 'g1', 'o2', 'fill', 'o1', 'g1'];
const HAIR = [
  '<path class="ink bk" d="M-7-16C-7-24 6-25 7-17C2-19-3-19-7-16z"/>',
  '<path class="ink o2" d="M-7-16C-7-25 7-25 7-16z"/><path class="ink" d="M7-16h4"/>',
  '<path class="ink g1" d="M-7-15C-9-26 9-26 7-16C3-20-3-20-7-15z"/>',
];
const rider = (x: number, i: number, on: boolean) => `<g class="rd${on ? ' in' : ''}" data-i="${i}"><g transform="translate(${x} -17)"><g class="bd"><path class="ink ${COAT[(i * 3 + 1) % 8]}" d="M-7 6C-8-5-5-9 0-9S8-5 7 6z"/><g class="aup"><path class="ink" d="M-5-5L-10-20M5-5L10-20"/></g><circle class="ink fill" cy="-15" r="6.5"/><circle class="dt" cx="4" cy="-15.500" r="1.2"/>${HAIR[i % 3]}</g></g></g>`;
const car = (k: number, n: number, tf: string) => `<g class="car" data-k="${k}" transform="${tf}">${rider(9, k * 2, k * 2 < n)}${rider(-9, k * 2 + 1, k * 2 + 1 < n)}<path class="ink ${k === 3 ? 'o2' : 'fill'}" d="M-19-22C-19-25-16-25-16-22V-17H-2V-22C-2-25 1-25 1-22V-17H14${k ? 'V-17C18-17 19-15 19-12V-6' : 'C20-17 25-12 25-6'}H-19z"/><path class="thin" d="M-14-12H14"/><path class="ink" d="M-19-9H-23"/><circle class="ink fill" cx="-11" cy="-4" r="4"/><circle class="ink fill" cx="11" cy="-4" r="4"/><circle class="dt" cx="-11" cy="-4" r="1.2"/><circle class="dt" cx="11" cy="-4" r="1.2"/></g>`;
const cloud = (x: number, y: number, k: number) => `<path class="thin" transform="translate(${x} ${y}) scale(${k})" d="M0 20q4-16 22-12q8-16 26-6q18-4 20 12q12 4 4 12H6q-14-2-6-6z"/>`;

export interface BvGeo { W: number; ph: boolean; cs: number; cl: number; xb: number; yt: number; Y: (x: number) => number; xOf: (l: number) => number; lOf: (x: number) => number; y: (p: number) => number; xp: (y: number) => number }
/** Sahnenin ölçüleri: ray eğrisi Y(x), yay uzunluğu tablosu ve fiyat -> yükseklik. Karakterlerin yeri bv.css'te. */
export function bvGeo(W: number): BvGeo {
  const ph = W < 600, cs = ph ? .92 : 1.5, xa = ph ? -60 : -80, xb = ph ? W * .9 : W * .8, ya = ph ? 338 : 340, yt = ph ? 100 : 82;
  const Y = (x: number) => {
    if (x > xb) { const d = (x - xb) / (ph ? 60 : 150); return yt + Math.min(1, d * d * .5) * (ph ? 150 : 190) + (d > 1.4 ? (d - 1.4) * 140 : 0); }
    const u = Math.max(0, Math.min(1, (x - xa) / (xb - xa)));
    return ya + (yt - ya) * (.45 * u + .55 * u * u * (3 - 2 * u));
  };
  const x0 = xa - 300, L: number[] = [0];
  for (let x = x0 + 1; x <= W + 60; x++) L.push(L[L.length - 1] + Math.hypot(1, Y(x) - Y(x - 1)));
  const xOf = (l: number) => { let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] < l) a = m; else b = m; } return x0 + b - (L[b] - l) / Math.max(.001, L[b] - L[a]); };
  const lOf = (x: number) => L[Math.max(0, Math.min(L.length - 1, Math.round(x - x0)))];
  const xp = (yy: number) => { let a = xa, b = xb; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (Y(m) > yy) a = m; else b = m; } return a; };
  return { W, ph, cs, cl: 42 * cs, xb, yt, Y, xOf, lOf, xp, y: p => (ph ? 160 : 142) - (p - BV_PEAK) * (ph ? 230 : 260) };
}
/** q. adımdaki (ara değerler dahil) vagonların yeri ve fiyat etiketi. */
export function bvPose(G: BvGeo, T: BvT, s: BvCase, q: number, loc: string) {
  const i = Math.floor(q), f = q - i, p = f ? s.p[i] + (s.p[i + 1] - s.p[i]) * f : s.p[i], x0 = G.xp(G.y(p)), l0 = G.lOf(x0), w = G.ph ? 66 : 76;
  const cars = [0, 1, 2, 3].map(k => {
    const l = l0 - k * G.cl, x = G.xOf(l), a = G.xOf(l - 9), b = G.xOf(l + 9), an = Math.atan2(G.Y(b) - G.Y(a), b - a) * 57.3;
    return `translate(${x.toFixed(1)} ${(G.Y(x) - 1).toFixed(1)}) rotate(${an.toFixed(1)}) scale(${G.cs})`;
  });
  return { cars, tag: `translate(${Math.min(x0 + (G.ph ? 34 : 56), G.W - w - 2).toFixed(1)} ${(G.Y(x0) - (G.ph ? 8 : 12)).toFixed(1)})`, price: fill(T.usd, { 0: f2(loc, p) }), up: p > BV_PEAK };
}
/** Sahnenin tamamı. Sunucuda son hâl iki genişlikte çizilir; tarayıcıda gerçek genişlikle yeniden. */
export function bvScene(W: number, s: BvCase, q: number, T: BvT, loc: string) {
  const G = bvGeo(W), { ph, Y } = G, P = bvPose(G, T, s, q, loc), n = bvRide(s, Math.floor(q)), yl = G.y(BV_PEAK), w = ph ? 66 : 76;
  const pts = (o = 0) => { let d = ''; for (let x = -20; x <= W + 30; x += 6) d += `${d ? 'L' : 'M'}${x} ${(Y(x) + o).toFixed(1)}`; return d; };
  const st = ph ? 34 : 46;
  let up = '', net = '';
  for (let x = ph ? 10 : 14; x < W; x += st) {
    const a = Y(x) + 9, x2 = x + st, b = Y(x2) + 9;
    if (a > BV_FL - 30) continue;
    up += `M${x} ${a.toFixed(1)}V${BV_FL}`;
    if (b < BV_FL - 20 && (ph || x2 <= W)) for (let yy = BV_FL; yy - 44 > Math.max(a, b); yy -= 44) net += `M${x} ${yy}L${x2} ${yy - 44}M${x2} ${yy}L${x} ${yy - 44}M${x} ${yy - 44}H${x2}`;
  }
  let tie = '';
  for (let l = G.lOf(-16); l < G.lOf(W + 20); l += ph ? 11 : 14) { const x = G.xOf(l); tie += `M${x.toFixed(1)} ${Y(x).toFixed(1)}v8`; }
  const pk = fill(T.usd, { 0: f2(loc, BV_PEAK) }), t1 = T.tag.replace('{p}', '').trim(), tag = ph ? t1 : `${t1} \u200e${pk}`, tw = Math.round([...tag].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 12 : ph ? 6.7 : 7.2), 16)), lx = ph ? 2 : 30;
  const clouds = ph ? cloud(W * .03, 66, .8) + cloud(W * .34, 84, .6) : cloud(W * .06, 20, 1) + cloud(W * .36, 54, .8) + cloud(W * .88, 4, .8);
  return `<svg viewBox="0 0 ${W} ${BV_H}" width="${W}" height="${BV_H}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${clouds}
<path class="thin" d="${net}"/><path class="ink" style="stroke-width:1.7" d="${up}"/><path class="ink" style="stroke-width:7" d="${pts(8)}"/><path class="rl" d="${pts(8)}"/><path class="ink" style="stroke-width:1.5" d="${tie}"/><path class="ink" style="stroke-width:3" d="${pts()}"/>
<path class="rop" d="M${ph ? 2 : 30} ${yl}H${W - (ph ? 2 : 20)}"/><g transform="translate(${lx} ${yl - (ph ? 44 : 30)})"><rect class="rlr" width="${tw}" height="${ph ? 37 : 21}" rx="6"/><text class="rlt" x="${tw / 2}" y="14.500">${tag}</text>${ph ? `<text class="rlt" x="${tw / 2}" y="30">${pk}</text>` : ''}</g>
${[3, 2, 1, 0].map(k => car(k, n, P.cars[k])).join('')}
<g class="tg${P.up ? ' up' : ''}" transform="${P.tag}"><path class="bx" d="M0-13H${w - 8}q8 0 8 8v10q0 8-8 8H0L-11 0z"/><circle class="ink fill" cx="-1" r="2.6"/><text x="${w / 2 + 1}" y="4.500">${P.price}</text></g>
<circle class="rg" cx="${W * (ph ? .17 : .3)}" cy="${BV_FL - 60}" r="18"/><path class="ink" d="M0 ${BV_FL}H${W}"/></svg>`;
}
