/**
 * Mum kapanışı sayfası (47. gün, learn/closed-candle-alerts, tasarım C "Fırın ve çaydanlık", 2026-12-31 Ahmet). Değerler örnektir.
 * Benzetme: kekin yüksekliği = açık mumdaki RSI, fırın zili = mumun kapanışı, çaydanlık = fiyat alarmı.
 * Kural (sunucu): RSI, MACD, SMA/EMA ve hacim yalnız KAPANMIŞ mumla değerlendirilir; fiyat alarmı canlı işleme bakar, kapanışı beklemez ve
 * fiyat hedeften KÜÇÜK olunca çalar (eşitlik yetmez). Push başlıkları sunucunun metinleri: rz-app.json (RSI) ve yk-app.json (fiyat).
 */
import sizes from '../i18n/fk-shots.json';
import rsiApp from '../i18n/rz-app.json';
import priceApp from '../i18n/yk-app.json';
export const FK_SHOT_VERSION = 'fk1';
export const fkSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/fk-${k}.webp?v=${FK_SHOT_VERSION}`;
export const fkSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];

export const FK_RSI = 30, FK_PRICE = 3000;
/** v: adımlardaki canlı değer (RSI ya da ETH fiyatı); c: koşul o an sağlanıyor mu. */
export interface FkCase { k: 'kal' | 'don' | 'fiy'; v: number[]; c: number[]; ring: boolean; pr?: boolean }
export const FK_C: FkCase[] = [
  { k: 'kal', v: [36.2, 33.4, 31.5, 29.2, 28.4], c: [0, 0, 0, 1, 1], ring: true },
  { k: 'don', v: [36.2, 29.1, 27.8, 31.3, 32.6], c: [0, 1, 1, 0, 0], ring: false },
  { k: 'fiy', v: [3060, 3024, 2996], c: [0, 0, 1], ring: true, pr: true },
];
export const fkEnd = (s: FkCase) => s.v.length - 1;
export interface FkT { usd: string; close: string; start: string; kal: string[]; don: string[]; fiy: string[] }
const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? String(o[k]) : m));
const f0 = (loc: string, x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0, useGrouping: 'always' } as any).format(Math.round(x));
const f1 = (loc: string, x: number) => new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(x);
export const fkUsd = (T: FkT, loc: string, x: number) => fill(T.usd, { 0: f0(loc, x) });
/** Sahnenin üstündeki tek cümle. */
export const fkSay = (T: FkT, loc: string, s: FkCase, i: number) => fill(s.pr ? T.fiy[i] : i ? T[s.k][i - 1] : T.start, { p: fkUsd(T, loc, FK_PRICE) });
/** Push metni (başlık, gövde). */
export const fkPush = (code: string, loc: string, s: FkCase): [string, string] => s.pr
  ? [fill((priceApp as any)[code].below, { 0: 'ETH', 1: f0(loc, FK_PRICE) }), `↓ ${f0(loc, s.v[fkEnd(s)])} $ │ < ${f0(loc, FK_PRICE)} $ ✓`]
  : [fill((rsiApp as any)[code].below, { 0: 'ETH', 1: FK_RSI }), `RSI(14)·1h ${f1(loc, s.v[fkEnd(s)])} │ < ${FK_RSI} ✓`];

/* ---------- Zaman: 1 saatlik mum ---------- */
const MIN = [0, 20, 40, 55, 60];
const at = (a: number[], q: number, ease: boolean) => { const i = Math.floor(q), f = q - i, g = ease ? f * f * (3 - 2 * f) : f; return f ? a[i] + (a[i + 1] - a[i]) * g : a[i]; };
export const fkVal = (s: FkCase, q: number) => at(s.v, q, true);
export const fkMin = (q: number) => Math.round(at(MIN, q, false));
/** Hindistan saati yarım saat kayık olduğu için 1 saatlik mum orada 14:30'da açılır (m0 = 30). */
export const fkClock = (m0: number, m: number) => { const t = 840 + m0 + m; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };

/* ---------- Çizim (kendi çizimimiz): mutfak, fırın, kek, çaydanlık ---------- */
export const FK_H = 446;
export interface FkGeo { ph: boolean; W: number; gr: number; ow: number; oh: number; ox: number; oy: number; pn: number; wx: number; wy: number; ww: number; wh: number; base: number; ly: number; bw: number; bx: number; by: number; kx: number }
export function fkGeo(W: number): FkGeo {
  const ph = W < 760, gr = ph ? 430 : 434, ow = ph ? Math.min(214, W * .58) : 310, oh = ph ? 236 : 290, ox = (W - ow) / 2, oy = gr - oh, pn = ph ? 44 : 52;
  const wx = ox + 18, wy = oy + pn + 22, ww = ow - 36, wh = oh - pn - 46, bw = ph ? W - 40 : ow;
  return { ph, W, gr, ow, oh, ox, oy, pn, wx, wy, ww, wh, base: wy + wh - (ph ? 24 : 30), ly: wy + wh * .42, bw, bx: (W - bw) / 2, by: ph ? 74 : 42, kx: ox + ow * .8 };
}
/** Kek: RSI 36 alçak, 30 tam çizgide, 27 çizginin üstünde. Fiyat düğmesinde kek yerinde durur. */
export function fkCake(G: FkGeo, s: FkCase, q: number) {
  const v = fkVal(s, q), top = G.base - (G.ph ? 24 : 32), h = (top - G.ly) * (s.pr ? .25 : Math.max(.16, (37.5 - v) / 7.5)), w = G.ww * .27, c = G.W / 2, b = 9 * Math.min(1, h / 40), n = (x: number) => x.toFixed(1);
  return `M${n(c - w + 2)} ${n(top + 4)}C${n(c - w - b)} ${n(top - h * .55)} ${n(c - w * .62)} ${n(top - h * 1.01)} ${n(c - w * .2)} ${n(top - h * .99)}Q${n(c)} ${n(top - h * 1.04)} ${n(c + w * .22)} ${n(top - h)}C${n(c + w * .62)} ${n(top - h * 1.01)} ${n(c + w + b)} ${n(top - h * .55)} ${n(c + w - 2)} ${n(top + 4)}z`;
}
export const fkDial = (q: number) => `rotate(${(-300 * (1 - fkMin(q) / 60)).toFixed(1)})`;
export const fkFill = (G: FkGeo, q: number) => Math.max(0, (G.bw - 4) * fkMin(q) / 60).toFixed(1);
export const fkLive = (T: FkT, loc: string, m0: number, s: FkCase, q: number) => `${fkClock(m0, fkMin(q))} · ${s.pr ? `ETH ${fkUsd(T, loc, fkVal(s, q))}` : `RSI ${f1(loc, fkVal(s, q))}`}`;

export function fkScene(W: number, s: FkCase, q: number, T: FkT, loc: string, m0: number, cls = '') {
  const G = fkGeo(W), { ph, gr, ow, oh, ox, oy, pn, wx, wy, ww, wh, base, ly, bw, bx, by, kx } = G, x0 = ph ? -8 : -900, x1 = W + (ph ? 8 : 900), c = W / 2, n = (v: number) => +v.toFixed(1);
  const st = ph ? 34 : 48, t0 = ph ? 120 : 70;
  let tiles = ''; for (let x = x0; x < x1; x += st) tiles += `M${x} ${t0}V${gr - 70}`; for (let y = t0; y < gr - 60; y += st) tiles += `M${x0} ${y}H${n(x1)}`;
  const cab = (a: number, b: number) => `<path class="ink fill" d="M${n(a)} ${oy + pn - 2}H${n(b)}V${gr}H${n(a)}z"/><path class="ink o1" d="M${n(a)} ${oy + pn - 14}H${n(b)}V${oy + pn - 2}H${n(a)}z"/>`;
  const rib = [-.12, 0, .12].map(f => `M${n(c + ww * f)} ${n(base - (ph ? 22 : 30))}v${ph ? 18 : 24}`).join('');
  return `<svg class="${cls}" viewBox="0 0 ${W} ${FK_H}" width="${W}" height="${FK_H}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path class="thin tl" d="${tiles}"/>${cab(x0, ox - 1)}${cab(ox + ow + 1, x1)}${ph ? '' : `<path class="ink" d="M${ox - 150} ${oy + pn}V${gr}M${ox + ow + 150} ${oy + pn}V${gr}M${ox - 130} ${oy + pn + 20}h34M${ox + ow + 170} ${oy + pn + 20}h34"/>`}
<rect class="ink fill" x="${n(ox)}" y="${oy}" width="${n(ow)}" height="${oh}" rx="9"/><path class="ink" d="M${n(ox)} ${oy + pn}h${n(ow)}"/><path class="ink bk" d="M${n(ox + 14)} ${gr}v-6h18v6zM${n(ox + ow - 32)} ${gr}v-6h18v6z"/>
<g transform="translate(${n(c)} ${oy + pn / 2})"><circle class="ink o1" r="${n(pn * .4)}"/><circle class="rg" r="${n(pn * .4)}"/><g class="tn" transform="${fkDial(q)}"><path class="ink" style="stroke-width:3" d="M0 0V-${n(pn * .31)}"/></g><circle class="bk" r="3"/></g>
${[.14, .29, .71, .86].map(f => `<circle class="ink fill" cx="${n(ox + ow * f)}" cy="${oy + pn / 2}" r="${ph ? 8 : 10}"/><path class="ink" d="M${n(ox + ow * f)} ${oy + pn / 2 - 2}v-${ph ? 5 : 7}"/>`).join('')}
<path class="ink" style="stroke-width:5" d="M${n(wx + 10)} ${oy + pn + 11}H${n(wx + ww - 10)}"/><rect class="ink glw" x="${n(wx)}" y="${wy}" width="${n(ww)}" height="${wh}" rx="8"/><path class="thin" d="M${n(wx + 6)} ${base + 1}h${n(ww - 12)}M${n(wx + 6)} ${base + 7}h${n(ww - 12)}M${n(wx + 14)} ${wy + 14}l22-8M${n(wx + 14)} ${wy + 26}l36-14"/>
<path class="ck ink o2" d="${fkCake(G, s, q)}"/><path class="ink g1" d="M${n(c - ww * .27)} ${base - (ph ? 26 : 34)}H${n(c + ww * .27)}L${n(c + ww * .23)} ${base}H${n(c - ww * .23)}z"/><path class="thin" d="${rib}"/>
<g class="lim"><path class="rop" d="M${n(wx + 4)} ${n(ly)}h${n(ww - 8)}"/><g transform="translate(${n(wx + 4)} ${n(ly - 22)})"><rect class="rlr" width="${ph ? 50 : 62}" height="19" rx="6"/><text class="rlt" x="${ph ? 25 : 31}" y="14">RSI ${FK_RSI}</text></g></g>
<path class="ink" d="M${n(kx - 26)} ${oy}v-5h52v5"/><g transform="translate(${n(kx)} ${oy - 5}) scale(${ph ? .8 : 1.12})"><circle class="rg k" cy="-20" r="20"/><g class="ktl"><path class="ink fill" d="M-24 0C-30-14-24-32-12-36H12C24-32 30-14 24 0z"/><path class="ink o2" d="M-27-13H27C27-8 26-4 24 0H-24C-26-4-27-8-27-13z"/><path class="ink fill" d="M-25-16L-41-27L-37-32L-21-26z"/><path class="ink" style="stroke-width:3.500" d="M-14-37C-14-58 16-58 16-37"/><path class="ink bk" d="M-5-36h10v-5h-10z"/></g><path class="stm" d="M-44-34q-6-7 0-13t0-13"/><path class="stm" style="animation-delay:-.5s" d="M-53-32q-6-6 0-11t0-11"/><path class="stm" style="animation-delay:-.9s" d="M-36-40q-5-6 0-12t0-10"/></g>
<g transform="translate(${n(bx)} ${by})"><text class="sm" x="0" y="-7" style="text-anchor:start">${fkClock(m0, 0)}</text><text class="sm" x="${n(bw)}" y="-7" style="text-anchor:end">${fill(T.close, { t: fkClock(m0, 60) })}</text><rect class="br0" width="${n(bw)}" height="13" rx="6.500"/><rect class="br1" x="2" y="2" width="${fkFill(G, q)}" height="9" rx="4.500"/><path class="ink" d="M${n(bw)} -4V17"/><text class="sm vl" x="${n(bw * (ph ? .5 : .28))}" y="29">${fkLive(T, loc, m0, s, q)}</text></g>
<path class="ink" d="M${x0} ${gr}H${n(x1)}"/></svg>`;
}
