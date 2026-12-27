/**
 * 42. gün: EMA ile SMA farkı, tasarım C "Şemsiye" (2026-12-27 Ahmet seçti).
 * Benzetme: yağmur = fiyat hareketi, şemsiye = alarm. Ortalamalar elle yazılmaz, `seFive` ile hesaplanır: periyot 5, geçmiş 0 (kuru);
 * EMA çarpanı 2 ÷ (5 + 1) = 1/3, SMA son 5 günün düz ortalaması. Şemsiye ortalama SE_LIM'i geçince açılır.
 * Gerçek alarm kuralı (backend 1037f584): SMA = son N kapanışın ortalaması; EMA en eski N kapanışın ortalamasıyla başlar, çarpan 2/(N+1);
 * periyot 2-200 tam sayı; yalnız kapanan mum; "Üstüne çıkarsa" = önceki kapanış ortalamanın altında ya da eşit, bu kapanış üstünde.
 */
import sizes from '../i18n/se-shots.json';
export const SE_SHOT_VERSION = 'se1';
export const seSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/se-${k}.webp?v=${SE_SHOT_VERSION}`;
export const seSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const SE_LIM = 25;
export const SE_RAIN = [[80, 80, 80, 80], [80, 0, 0, 80, 0, 0, 80], [100, 0, 0, 0]];
export type SeT = { day: string; who: string[]; wx: string[] };
export type SeG = { W: number; ph: boolean; H: number; fl: number; zs: number; x: number[]; R: number; uy: number; cw: number };
export const seFive = (q: number[]) => {
  const c = [0, 0, 0, 0, ...q]; let m = 0;
  return q.map((v, i) => { m = v / 3 + m * 2 / 3; return { e: m > SE_LIM, s: c.slice(i, i + 5).reduce((a, b) => a + b) / 5 > SE_LIM }; });
};
export const seBold = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const seGeo = (W: number): SeG => {
  const ph = W < 600, fl = 436, zs = ph ? 112 : 132, cw = ph ? 46 : 96;
  return { W, ph, H: 440, fl, zs, x: [W * (ph ? .17 : .2), W * .5, W * (ph ? .83 : .8)], R: ph ? 56 : 78, uy: fl - zs - (ph ? 20 : 24), cw: Math.min(cw, (W - 24) / 7) };
};
/** Kubbe: iki dilimli, dalgalı etekli şemsiye. */
export const seCan = (R: number) => `M${-R} 0C${-R} ${-R * 1.05} ${R} ${-R * 1.05} ${R} 0q${-R * .17} ${-R * .17} ${-R * .333} 0t${-R * .333} 0t${-R * .333} 0t${-R * .333} 0t${-R * .333} 0t${-R * .333} 0z`;
const um = (x: number, c: string, R: number, on: boolean) => `<g class="um ${c}${on ? ' open' : ''}" transform="translate(${x} 0)"><g class="umo"><path class="ink fill can" d="${seCan(R)}"/><path class="thin" d="M${-R * .33} -3C${-R * .3} ${-R * .5} ${-R * .1} ${-R * .75} 0 ${-R * .79}C${R * .1} ${-R * .75} ${R * .3} ${-R * .5} ${R * .33} -3"/><path class="ink" d="M0 ${-R * .79}v-8M0 -4V${R * 1.02}q0 9 8 9t8 -9"/></g></g>`;
export const seDays = (G: SeG, T: SeT, q: number[], i: number) => {
  const w = G.cw, gap = (G.W - 7 * w) / 6, off = (7 - q.length) * (w + gap) / 2;
  return q.map((v, j) => `<g class="dy${j === i ? ' now' : ''}" transform="translate(${(off + j * (w + gap)).toFixed(1)} 6)"><rect class="ink fill" width="${w}" height="62" rx="6"/><path class="ink" d="M0 17H${w}"/><text x="${w / 2}" y="13">${G.ph ? j + 1 : T.day.replace('{n}', String(j + 1))}</text>${j > i ? `<text class="qm" x="${w / 2}" y="45">?</text>` : v ? `<path class="ink fill" transform="translate(${w / 2} 38)" d="M-14 6h28a5 5 0 0 0 -1 -10a8 8 0 0 0 -14 -4a6 6 0 0 0 -10 4a5 5 0 0 0 -3 10z"/><path class="ink" d="M${w / 2 - 8} 49l-3 7M${w / 2} 49l-3 7M${w / 2 + 8} 49l-3 7"/>` : `<circle class="sun" cx="${w / 2}" cy="40" r="8"/><path class="ink" d="M${w / 2} 25v3M${w / 2} 52v3M${w / 2 - 15} 40h3M${w / 2 + 12} 40h3"/>`}</g>`).join('');
};
/** Yağan damlalar; açık şemsiyenin altına düşmez. */
export const seRain = (G: SeG, v: number, a: boolean, b: boolean) => {
  if (!v) return ''; let d = '';
  for (let i = 0; i < (G.ph ? 44 : 90); i++) {
    const x = (i * 97.3) % G.W, ux = [a ? G.x[0] : -1, b ? G.x[2] : -1].some(c => c > 0 && Math.abs(x - c) < G.R * .95), k = ((i * 37) % 70) / 100;
    d += `<path style="--h:${((ux ? G.uy - G.R * .6 : G.fl) - 88).toFixed(0)}px;--k:${(k / .7).toFixed(2)};animation-delay:-${k}s;animation-duration:${ux ? .45 : .7}s" d="M${x.toFixed(1)} 88l-4 13"/>`;
  }
  return d;
};
/** Sahne çizimi. `end`: JS gelmeden önce duran son hâl (ilk senaryo: iki şemsiye de açık). */
export const seDraw = (W: number, T: SeT, end = false) => {
  const G = seGeo(W), { ph, fl, zs, R, uy, x } = G, ly = uy - R * .8, q = SE_RAIN[0], n = q.length - 1;
  const html = `<svg class="${ph ? 'ssr-m' : 'ssr-d'}" width="${W}" height="${G.H}"><g class="days">${end ? seDays(G, T, q, n) : ''}</g><g class="rain">${end ? seRain(G, 80, true, true) : ''}</g><g transform="translate(0 ${uy})">${um(x[0], 'uE', R, end)}${um(x[2], 'uS', R, end)}</g>
<path class="ink" d="M0 ${fl}H${W}"/>${Array.from({ length: Math.ceil((W - 14) / 33) }, (_, i) => `<path class="thin" d="M${i * 33 + 8} ${fl}l-6 7"/>`).join('')}<g class="pud"><ellipse class="thin" cx="${x[2] + 30}" cy="${fl + 3}" rx="34" ry="4"/></g>
<text class="who o" x="${x[0]}" y="${ly - 34}">EMA</text><text class="whs" x="${x[0]}" y="${ly - 18}">${T.who[0]}</text><text class="who" x="${x[2]}" y="${ly - 34}">SMA</text><text class="whs" x="${x[2]}" y="${ly - 18}">${T.who[1]}</text>
<g transform="translate(${x[1]} ${fl - zs - (ph ? 70 : 74)})"><rect class="ink fill" x="${ph ? -44 : -62}" y="-4" width="${ph ? 88 : 124}" height="58" rx="6"/><text class="wt1" y="17">${end ? T.day.replace('{n}', String(n + 1)) : T.wx[0]}</text><text class="wt2" y="40">${end ? T.wx[2] : T.wx[1]}</text></g></svg>`;
  return { G, html };
};
