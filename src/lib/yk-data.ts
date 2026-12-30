/**
 * Stop seviyesi rehberi (45. gün, tasarım B "Yakıt göstergesi", 2026-12-30 Ahmet). Değerler örnektir, gerçek veri değildir; 1 adım = 5 dakika.
 * Kural (sunucu, PriceThreshold Below): pencerenin en DÜŞÜK işlem fiyatı hedeften KÜÇÜK olunca çalar, eşitlik yetmez. Fiyat alarmı bir kez çalar;
 * iki seviye = iki ayrı alarm. Uygulama emir açmaz. Push başlığı sunucunun Push.Event.PriceBelow metni (yk-app.json), gövde "↓ fiyat $ │ < hedef $ ✓".
 */
import sizes from '../i18n/yk-shots.json';
import app from '../i18n/yk-app.json';
import { snSize, snSrc } from './sn-data';
export const YK_SHOT_VERSION = 'yk1';
/** 'one' = "Bu alarmın sesi" ekranı, alarm sesi sayfasıyla ortak dosya. */
export const ykSrc = (code: string, theme: 'light' | 'dark', k: string) => k === 'one' ? snSrc(code, theme, k) : `/shots/${code}/${theme}/yk-${k}.webp?v=${YK_SHOT_VERSION}`;
export const ykSize = (code: string, theme: 'light' | 'dark', k: string) => k === 'one' ? snSize(code, theme, k) : (sizes as any)[code][theme][k] as [number, number];

export const YK_STOP = 85000, YK_EARLY = 86500;
/** ring: sonda stop alarmı çalar; e: erken uyarının çaldığı adım. */
export interface YkCase { p: number[]; ring: boolean; e?: number }
export const YK_C: YkCase[] = [
  { p: [88200, 87300, 86300, 85500, 84600], ring: true },
  { p: [88200, 87400, 86400, 85600, 84600], ring: true, e: 2 },
  { p: [88200, 86900, 85700, 85100, 86600], ring: false },
];
export const ykEnd = (s: YkCase) => s.p.length - 1;
export const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? String(o[k]) : m));
const f0 = (loc: string, x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0, useGrouping: 'always' } as any).format(Math.round(x / 10) * 10);

export interface YkT { usd: string; stop: string; early: string; start: string; step: string; first: string; near: string; hit: string; quiet: string }
export const ykUsd = (T: YkT, loc: string, x: number) => fill(T.usd, { 0: f0(loc, x) });
/** Sahnenin üstündeki tek cümle. */
export function ykSay(T: YkT, loc: string, s: YkCase, i: number) {
  const u = (x: number) => ykUsd(T, loc, x), o = { p: u(s.p[i]), d: u(s.p[i] - YK_STOP), s: u(YK_STOP), e: u(YK_EARLY) }, z = ykEnd(s);
  return fill(!i ? T.start : i === z ? (s.ring ? T.hit : T.quiet) : s.e === i ? T.first : !s.ring && i === z - 1 ? T.near : T.step, o);
}
/** Push metni (başlık, gövde). */
export const ykPush = (code: string, loc: string, h: number, p: number): [string, string] => [fill((app as any)[code].below, { 0: 'BTC', 1: f0(loc, h) }), `↓ ${f0(loc, p)} $ │ < ${f0(loc, h)} $ ✓`];

/* ---------- Çizim (kendi çizimimiz): yakıt göstergesi ve üstü açık araba ---------- */
export const YK_H = 446;
const ROAD = 404;
/** 84.000 solda (-78°), 88.500 sağda (+78°). */
export const ykAngle = (p: number) => -78 + (p - 84000) / 4500 * 156;
export interface YkGeo { ph: boolean; R: number; cx: number; cy: number; x0: number; cw: number; by: number; ct: number }
export function ykGeo(W: number): YkGeo {
  const ph = W < 760, cw = ph ? W - 24 : 560, by = ROAD - 24;
  return { ph, R: ph ? Math.min(128, W * .35) : 150, cx: W / 2, cy: ph ? 218 : 206, cw, x0: (W - cw) / 2, by, ct: by - (ph ? 44 : 54) };
}
export const ykAt = (s: YkCase, q: number) => { const i = Math.floor(q), f = q - i; return f ? s.p[i] + (s.p[i + 1] - s.p[i]) * f * f * (3 - 2 * f) : s.p[i]; };
export const ykNeedle = (G: YkGeo, p: number, j = 0) => `translate(${G.cx} ${G.cy}) rotate(${(ykAngle(p) + j).toFixed(2)})`;
const w8 = (s: string, k: number) => Math.round([...s].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? k * 1.7 : k), 12));
const head = (W: number, c: string) => `<svg class="${c}" viewBox="0 0 ${W} ${YK_H}" width="${W}" height="${YK_H}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">`;

/** Arka çizim: tepeler, ağaçlar, yol ve gösterge. Sunucuda son hâl iki genişlikte çizilir; tarayıcıda gerçek genişlikle yeniden. */
export function ykScene(W: number, s: YkCase, q: number, T: YkT, loc: string, c = '') {
  const G = ykGeo(W), { ph, R, cx, cy } = G, an = ykAngle, L = ph ? -8 : -900, X = W + (ph ? 8 : 900);
  const pt = (a: number, r: number) => { const t = (a - 90) * Math.PI / 180; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; };
  const P = (a: number, r: number) => pt(a, r).map(v => v.toFixed(1)).join(' ');
  const arc = (a: number, b: number, r1: number, r2: number) => `M${P(a, r1)}A${r1} ${r1} 0 0 1 ${P(b, r1)}L${P(b, r2)}A${r2} ${r2} 0 0 0 ${P(a, r2)}z`;
  const hill = (h: number, y: number) => { let d = `M0 ${y}`; for (let i = 0; i < 4; i++) d += `q${W / 8} ${-h * (i % 2 ? 1 : .6)} ${W / 4} 0`; return d; };
  const tree = (x: number, k: number) => `<g transform="translate(${x} ${ROAD - 22}) scale(${k})"><path class="ink fill" style="stroke-width:1.800" d="M-3 0V-20H3V0zM-16-18C-24-30-14-40-10-42C-8-54 10-54 11-42C20-38 22-24 14-18z"/></g>`;
  const tick = Array.from({ length: 19 }, (_, i) => {
    const p = 84000 + i * 250, a = an(p), m = p % 1000 === 0, t = pt(a, R - 29);
    return `<path class="${m ? 'ink' : 'thin'}" d="M${P(a, R - 3)}L${P(a, R - (m ? 15 : 9))}"/>${m ? `<text x="${t[0].toFixed(1)}" y="${(t[1] + 4).toFixed(1)}" style="font-size:${ph ? 11 : 12.5}px">${p / 1000}</text>` : ''}`;
  }).join('');
  const st = ykUsd(T, loc, YK_STOP), sw = Math.max(ph ? 64 : 80, w8(st, ph ? 6.7 : 7), w8(T.stop, ph ? 6.7 : 7)), a = pt(an(YK_STOP), R + 11), sx = a[0] + (ph ? 42 : -12) - sw;
  const et = `${T.early} · ${f0(loc, YK_EARLY)}`, ew = w8(et, ph ? 6.7 : 7), b = pt(an(YK_EARLY), R + 11), tiles = ph ? [0, 1] : [-1, 0, 1, 2], p = ykAt(s, q), r = ph ? 13 : 15;
  return `${head(W, c)}<g class="scr" style="--w:${W}px;--d:22s">${tiles.map(k => `<path class="thin" transform="translate(${k * W} 0)" d="${hill(ph ? 50 : 70, ROAD - 22)}"/>`).join('')}</g>
<g class="scr" style="--w:${W}px;--d:${ph ? 5 : 9}s">${tiles.map(k => `<g transform="translate(${k * W} 0)">${(ph ? [[.1, .9], [.62, .7]] : [[.05, 1.1], [.33, .8], [.8, 1]]).map(([f, z]) => tree(W * f, z)).join('')}</g>`).join('')}</g>
<path class="ink" d="M${L} ${ROAD + 4}H${X}M${L} ${ROAD + 38}H${X}"/><g class="scr" style="--w:60px;--d:.6s"><path class="ink" style="stroke-width:3" d="${Array.from({ length: Math.ceil((X - L) / 60) + 2 }, (_, i) => `M${L + i * 60} ${ROAD + 22}h30`).join('')}"/></g>
<path class="ink fill" d="M${P(-90, R + 11)}A${R + 11} ${R + 11} 0 0 1 ${P(90, R + 11)}V${cy + 20}q0 10-10 10H${cx - R - 1}q-10 0-10-10z"/>
<path class="o2" d="${arc(an(84000), an(YK_STOP), R - 1, R - 9)}"/><path class="eg o3" d="${arc(an(YK_STOP), an(YK_EARLY), R - 1, R - 9)}"/>
<path class="ink" style="stroke-width:1.500" d="M${P(-78, R)}A${R} ${R} 0 0 1 ${P(78, R)}"/>${tick}
<path class="ink mk" d="M${P(an(YK_STOP), R + 7)}L${P(an(YK_STOP), R - 18)}"/><path class="eg ink mk" style="stroke-width:3" d="M${P(an(YK_EARLY), R + 7)}L${P(an(YK_EARLY), R - 14)}"/>
<g transform="translate(${sx.toFixed(1)} ${(a[1] - (ph ? 40 : 22)).toFixed(1)})"><rect class="rlr" width="${sw}" height="${ph ? 34 : 37}" rx="7"/><text class="rlt" x="${sw / 2}" y="14">${T.stop}</text><text class="rlt" x="${sw / 2}" y="28">${st}</text></g>
<g class="eg" transform="translate(${(b[0] - (ph ? 20 : 50)).toFixed(1)} ${(b[1] - (ph ? 25 : 27)).toFixed(1)})"><rect class="rlr e" width="${ew}" height="20" rx="6"/><text class="rlt e" x="${ew / 2}" y="14">${et}</text></g>
<circle class="rg" cx="${cx + R * .45}" cy="${cy + 6}" r="18"/>
<g class="lmp" transform="translate(${cx + R * .45} ${cy + 6})"><circle class="ink fill" r="${r}"/><circle class="on ink o2" r="${r}"/><path class="ink" style="stroke-width:1.700" d="M0-7C5-7 5-1 5 1C5 3 7 4 7 5H-7C-7 4-5 3-5 1C-5-1-5-7 0-7zM-1.500 8h3"/></g>
<text class="pr" x="${cx - R * .42}" y="${cy + 13}" style="font-size:${ph ? 16 : 19}px">${ykUsd(T, loc, p)}</text><text x="${cx - R * .42}" y="${cy - 7}" style="font-size:10px;opacity:.6">BTC</text>
<g class="ndl" transform="${ykNeedle(G, p)}"><path class="ink o2" d="M-5 0L0 ${-(R - 20)}L5 0z"/></g><circle class="ink bk" cx="${cx}" cy="${cy}" r="8"/><circle class="fill" cx="${cx}" cy="${cy}" r="2.500"/></svg>`;
}
/** Ön çizim: araba, karakterlerin önünde durur; arkaları açık arabanın içinde kalır. */
export function ykCar(W: number, c = '') {
  const { ph, x0, cw, by, ct } = ykGeo(W), n = (v: number) => v.toFixed(1), top = ct - (ph ? 46 : 58);
  const whl = (x: number) => `<g transform="translate(${n(x)} ${ROAD - 18})"><circle class="ink bk" r="${ph ? 19 : 23}"/><g class="rol"><circle class="ink fill" r="${ph ? 11 : 13}"/><path class="ink" style="stroke-width:1.700" d="M-9 0H9M0-9V9M-6-6L6 6M-6 6L6-6"/></g><circle class="ink o2" r="3.400"/></g>`;
  return `${head(W, c)}<g class="crb"><path class="ink o1" d="M${x0 + 6} ${by}C${x0 - 4} ${by - 4} ${x0 - 2} ${ct + 16} ${x0 + 6} ${ct + 8}C${x0 + 14} ${ct - 2} ${x0 + 30} ${ct} ${x0 + 44} ${ct}H${n(x0 + cw * .82)}C${n(x0 + cw * .88)} ${ct} ${n(x0 + cw * .97)} ${ct + 8} ${n(x0 + cw - 3)} ${ct + 22}C${x0 + cw + 3} ${by - 8} ${x0 + cw} ${by} ${x0 + cw - 8} ${by}z"/>
<path class="ink" d="M${n(x0 + cw * .82)} ${ct}L${n(x0 + cw * .775)} ${top}"/><path class="ink fill" style="fill-opacity:.35" d="M${n(x0 + cw * .835)} ${ct}L${n(x0 + cw * .785)} ${top}h7L${n(x0 + cw * .855)} ${ct}z"/>
<path class="thin" d="M${n(x0 + cw * .36)} ${ct + 3}V${by - 3}M${n(x0 + cw * .64)} ${ct + 3}V${by - 3}M${x0 + 8} ${by - 14}H${x0 + cw - 6}"/><path class="ink" d="M${n(x0 + cw * .4)} ${ct + 12}h14M${n(x0 + cw * .68)} ${ct + 12}h14"/>
<circle class="ink fill" cx="${x0 + cw - 12}" cy="${ct + 23}" r="6"/><path class="ink o2" d="M${x0 - 2} ${ct + 20}h9v10h-9z"/><path class="ink fill" d="M${x0 - 6} ${by - 8}h22v9h-22zM${x0 + cw - 16} ${by - 8}h22v9h-22z"/></g>${whl(x0 + cw * .19)}${whl(x0 + cw * .82)}</svg>`;
}
