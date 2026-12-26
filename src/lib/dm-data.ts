/**
 * Destek ve direnç alarmı rehberi (41. gün, tasarım C "Baraj", 2026-12-26 Ahmet onayladı).
 * Gerçek kurallar: fiyat koşulu hedefi GEÇİNCE çalar (tam değme yetmez, iğne sayılır); içinde hedef fiyat olan alarm yalnız Bir kez kurulur
 * (RuleValidator); iki seviye tek alarmda VEYA ile birleşirse ilk kırılan çalar ve alarm kapanır. Coin grafiğinde aktif fiyat alarmları
 * en çok 3 turuncu kesikli çizgi (WATCHLISTS-010). Uygulama seviye hesaplamaz. Push metinleri sunucudan (dm-app.json). Fiyatlar uydurmadır.
 */
import sizes from '../i18n/dm-shots.json';
import app from '../i18n/dm-app.json';
export const DM_SHOT_VERSION = 'dm1';
export const dmSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/dm-${k}.webp?v=${DM_SHOT_VERSION}`;
export const dmSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const dmApp = (code: string) => (app as any)[code] as { push: string[] };
export const DM_S = 92000, DM_R = 100000, DM_E = 92500;
export const dmFill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (x, k) => (k in o ? String(o[k]) : x));
export const dmUsd = (loc: string) => { const nf = new Intl.NumberFormat(loc, { maximumFractionDigits: 0, useGrouping: true }); return (v: number) => nf.format(v) + '\u00a0$'; };
/** Bildirim: 0 = üstüne çıktı, 1 = altına indi; v ölçülen fiyat, t hedef. */
export const dmPush = (A: { push: string[] }, loc: string, i: 0 | 1, v: number, t: number) => {
  const F = dmUsd(loc);
  return { t: dmFill(A.push[i], { 0: 'BTC', 1: F(t).replace('\u00a0$', '') }), b: `${i ? '↓' : '↑'} ${F(v)}  │  ${i ? '<' : '>'} ${F(t)}  ✓` };
};
/** Senaryo yolları: [fiyat, süre ms, olay]; b = seviyeden döndü, e = erken uyarı, f = kırıldı. */
export type DmP = [number, number, string?];
export const DM_PATH: DmP[][] = [
  [[96000, 0], [99640, 1700, 'b'], [94300, 1500], [99700, 1700, 'b'], [97000, 1000], [100120, 1100, 'f'], [102300, 900], [101600, 700], [102100, 700]],
  [[96000, 0], [92340, 1600, 'b'], [97700, 1500], [92280, 1600, 'b'], [95200, 1000], [91940, 1000, 'f'], [89700, 650], [90100, 500], [89700, 500]],
  [[96000, 0], [93900, 1400], [96600, 1300], [92460, 1500, 'e'], [92900, 900], [92600, 900], [91940, 900, 'f'], [89700, 650], [90100, 500], [89700, 500]],
];
export interface DmG { W: number; H: number; xl: number; xd: number; yb: number; zs: number; ph: boolean; rx: number; y: (p: number) => number; zb: [number, number, number][] }
const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** Baraj kesiti: kabın genişliğine göre çizilir, 600 px altı telefon düzeni. lb = [direnç, destek, uyarı] tam etiketleri. */
export const dmDraw = (W: number, lb: string[], fit = false) => {
  const ph = W < 600, H = 396, xl = ph ? 76 : 170, xd = Math.round(W * (ph ? .55 : .62)), yt = 132, ys = 312, yb = 378, zs = ph ? 76 : 112, dw = ph ? 26 : 44, sl = ph ? 44 : 92;
  const y = (p: number) => { const top = yt + 8, bot = ys - 8; return p > 99700 ? top + (p - 99700) / 2600 * (yt - 20 - top) : p < 92300 ? bot + (92300 - p) / 2600 * (ys + 34 - bot) : bot + (p - 92300) / 7400 * (top - bot); };
  const n = (v: number) => v.toFixed(1);
  const dam = `<path class="ink fill" d="M${xd} ${yt}h${dw}l${sl} ${yb - yt}H${xd}z"/>` + Array.from({ length: 8 }, (_, i) => { const q = yt + 28 + i * 28; return `<path class="thin" d="M${xd} ${q}h${n(dw + sl * (q - yt) / (yb - yt))}${i % 2 ? `M${xd + 14} ${q}v28` : `M${n(xd + dw * .8)} ${q}v${i < 7 ? 28 : 0}`}"/>`; }).join('') + `<path class="ink" d="M${xd - 6} ${yt}h${dw + 12}"/>`;
  const gate = `<g class="gate"><rect class="ink hole" x="${xd - 2}" y="${ys - 9}" width="${ph ? 20 : 32}" height="24"/><path class="ink" d="M${xd + 4} ${ys - 9}v24M${xd + 11} ${ys - 9}v24"/></g>`;
  const staff = `<rect class="ink fill" x="${xl - (ph ? 34 : 30)}" y="${yt - 44}" width="${ph ? 20 : 24}" height="${yb - yt + 44}"/>` + [102, 100, 98, 96, 94, 92, 90].map(v => { const q = v === 100 ? yt : v === 92 ? ys : ys - (v - 92) / 8 * (ys - yt); return `<path class="ink" d="M${xl - (ph ? 14 : 6)} ${q}h-${v % 4 ? 7 : 12}"/>${ph ? '' : `<text class="num" x="${xl - 40}" y="${q + 4}" style="text-anchor:end">${v}</text>`}`; }).join('');
  const bed = `<path class="ink fill" d="M0 ${yt + 10}H${xl - (ph ? 40 : 36)}C${xl - 10} ${yt + 90} ${xl - 20} ${yb - 30} ${xl + 30} ${yb}H${W}V${H}H0z"/><path class="thin" d="${Array.from({ length: ph ? 7 : 18 }, (_, i) => `M${xl + 40 + i * 36} ${yb}l-7 9`).join('')}"/>`;
  const tx = xd + dw / 2;
  const tower = `<path class="ink fill" d="M${tx - 9} ${yt}v-46h18v46z"/><path class="thin" d="M${tx - 9} ${yt - 30}h18M${tx - 9} ${yt - 15}h18"/><g transform="translate(${tx} ${yt - 46})"><path class="beam" d="M0 -8L-60 -26V10zM0 -8L60 -26V10z"/><path class="ink dome" d="M-9 0v-6a9 9 0 0 1 18 0v6z"/></g>`;
  const eY = y(DM_E), LW = ph ? 146 : Math.max(146, Math.round(Math.max(...lb.map(x => x.length - 2)) * 7.1 + 18)), lx = ph ? W - LW - 2 : xd + 40;
  /* Uzun etiket (de, ru) kutuya sığana kadar küçülür. */
  const label = (x: number, q: number, t: string, c: string, h = 24) => { const s = Math.min(ph ? 11 : 11.5, (LW - 12) / ((t.length - 2) * (/[\u3000-\u9fff]/.test(t) ? .78 : .605))); return `<g class="lv ${c}"><rect x="${x}" y="${q}" width="${LW}" height="${h}" rx="5"/><text x="${x + LW / 2}" y="${q + h / 2 + 4}" style="font-size:${n(s)}px">${esc(t)}</text></g>`; };
  const cid = fit ? `dm-cs${W}` : 'dm-cl', y0 = fit ? y(102100) : y(96000);
  const wave = (o: number, a: number) => { let d = ''; for (let x = xl - 44; x <= xd + 4; x += 8) d += (d ? 'L' : 'M') + x + ' ' + n(y0 + o + Math.sin(x * .05 + o) * a); return d; };
  const size = fit ? `class="${ph ? 'ssr-m' : 'ssr-d'}" width="100%" viewBox="0 0 ${W} ${H}"` : `width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"`;
  const html = `<svg ${size} aria-hidden="true"><defs><clipPath id="${cid}"><path d="M${xl - (ph ? 40 : 36)} 0V${yt + 10}C${xl - 10} ${yt + 90} ${xl - 20} ${yb - 30} ${xl + 30} ${yb}H${xd}V0z"/></clipPath></defs><g clip-path="url(#${cid})"><path class="wat" d="${wave(0, 3)}L${xd + 4} ${yb + 10}L${xl - 44} ${yb + 10}z"/><path class="wl1" d="${wave(0, 3)}"/><path class="wl2" d="${wave(12, 2.4)}"/></g>${bed}${staff}<g class="ear"><path d="M${xl - 10} ${n(eY)}H${xd}"/><circle cx="${xd - 16}" cy="${n(eY)}" r="6"/></g>${dam}${gate}<path class="spill" d="M${xd - 8} ${yt - 7}h${dw + 8}q10 2 14 18l${ph ? 40 : 84} ${yb - yt - 22}q14 12 ${ph ? 24 : 60} 10M${xd} ${yt - 12}h${dw + 4}q14 2 20 20l${ph ? 38 : 80} ${yb - yt - 34}"/>${tower}${label(ph ? lx : xd + dw + 40, yt - 13, lb[0], 'R')}${label(lx, ys - (ph ? 20 : 6), lb[1], 'S')}${label(lx, Math.round(eY - (ph ? 34 : 30)), lb[2], 'E', 22)}</svg>`;
  const rx = ph ? (xl + xd) / 2 - 6 : (xl + xd) / 2;
  /* karakterler: [merkez x, taban y, boy]; ilki suyun üstünde yüzer */
  const G: DmG = { W, H, xl, xd, yb, zs, ph, rx, y, zb: [[rx, 0, zs], [ph ? W - 32 : W - 64, yb + 1, ph ? 64 : 116], [ph ? 22 : 66, yt + 12, ph ? 64 : 104]] };
  return { html, G };
};
