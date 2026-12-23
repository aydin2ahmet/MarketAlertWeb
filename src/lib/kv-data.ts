/**
 * MACD nedir sayfası (38. gün, ikinci learn/ sayfası; tasarım A "Kovalamaca", 2026-12-23 Ahmet seçti).
 * Örnek BTC 1 saatlik kapanış serisi uydurmadır (gerçek piyasa değil). MACD sunucudaki MacdIndicatorCalculator ile aynı yolla hesaplanır:
 * hızlı ve yavaş EMA (çarpan 2 ÷ (n + 1), ilk değer ilk n kapanışın basit ortalaması), MACD = hızlı − yavaş,
 * sinyal = MACD'nin EMA'sı (ilk değer ilk "sinyal" adet MACD'nin ortalaması), histogram = MACD − sinyal.
 * Kesişim MacdSignalCrossIndex gibi: yukarı = önceki mumda MACD ≤ sinyal ve kapanan mumda MACD > sinyal; aşağı tersi.
 * Bildirim başlıkları macd-messages.json (sunucu Push.Event.MacdCrossUp / Down); ekranlar Gün 28 ve 7'nin katalog görüntüleri.
 */
import sizes from '../i18n/kv-shots.json';
export const KV_SHOTS: Record<string, [string, string]> = { mac: ['mr-mac', 'mr1'], grid: ['mc-grid', 'mc1'], form: ['mr-form', 'mr1'] };
export const kvSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/${KV_SHOTS[k][0]}.webp?v=${KV_SHOTS[k][1]}`;
export const kvSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const kvFill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (x, k) => (k in o ? String(o[k]) : x));
export const KV_SETS: [number, number, number][] = [[12, 26, 9], [8, 17, 9], [5, 35, 5]];
export const KV_W = 40;

/** Örnek kapanışlar: yatay, düşüş, yükseliş, düşüş, yükseliş (107 mum, 90.000 $ civarı). */
export const KV_CLOSES: number[] = (() => {
  let s = 11;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 - .5; };
  const seg: [number, number, number][] = [[34, .0006, .0035], [18, -.0042, .0035], [20, .0046, .0035], [16, -.0038, .0035], [18, .0040, .0035]];
  let p = 90000; const c = [p];
  for (const [n, m, v] of seg) for (let i = 0; i < n; i++) { p = p * (1 + m + rnd() * 2 * v); c.push(Math.round(p)); }
  return c;
})();

export interface KvRun { F: number; S: number; G: number; f: number[]; s: number[]; m: number[]; g: number[]; i0: number; mx: number }
export function kvMacd(F: number, S: number, G: number, c: number[] = KV_CLOSES): KvRun {
  const n = c.length;
  const ema = (P: number) => { const e: number[] = Array(n).fill(NaN); let v = 0; for (let i = 0; i < P; i++) v += c[i]; v /= P; e[P - 1] = v; const k = 2 / (P + 1); for (let i = P; i < n; i++) { v = (c[i] - v) * k + v; e[i] = v; } return e; };
  const f = ema(F), s = ema(S), m: number[] = Array(n).fill(NaN), g = m.slice();
  for (let i = S - 1; i < n; i++) m[i] = f[i] - s[i];
  let a = 0; for (let i = S - 1; i < S - 1 + G; i++) a += m[i];
  let v = a / G; g[S + G - 2] = v; const k = 2 / (G + 1);
  for (let i = S + G - 1; i < n; i++) { v = (m[i] - v) * k + v; g[i] = v; }
  let mx = 0; for (let i = S + G - 2; i < n; i++) mx = Math.max(mx, Math.abs(m[i]), Math.abs(g[i]));
  return { F, S, G, f, s, m, g, i0: S + G - 1, mx: mx * 1.08 };
}
/** 1 = yukarı kesişim, −1 = aşağı kesişim, 0 = yok (i ≥ i0). */
export const kvCross = (R: KvRun, i: number) => (R.m[i - 1] <= R.g[i - 1] && R.m[i] > R.g[i] ? 1 : R.m[i - 1] >= R.g[i - 1] && R.m[i] < R.g[i] ? -1 : 0);
/** Pencere: kapanan mum i sağ uçta, son KV_W mum; SVG 400 × 100 (fiyat) ve 400 × 200 (MACD). */
export function kvFrame(R: KvRun, i: number, marks: [number, number][], c: number[] = KV_CLOSES) {
  const N = KV_W - 1, a = Math.max(0, i - N), am = Math.max(R.S - 1, a), ag = Math.max(R.i0 - 1, a);
  const x = (j: number) => (j - (i - N)) / N * 400, Y = (v: number) => 100 - v / R.mx * 96;
  let pl = Infinity, ph = -Infinity; for (let j = a; j <= i; j++) { pl = Math.min(pl, c[j]); ph = Math.max(ph, c[j]); }
  const pr = (ph - pl) || 1;
  const line = (b: number, y: (j: number) => number) => 'M' + Array.from({ length: i - b + 1 }, (_, q) => `${x(b + q).toFixed(1)} ${y(b + q).toFixed(1)}`).join('L');
  const bars: { x: number; y: number; h: number; n: boolean }[] = [];
  for (let j = Math.max(R.i0, a); j <= i; j++) { const d = R.m[j] - R.g[j], y = Y(d); bars.push({ x: +(x(j) - 3.4).toFixed(1), y: +Math.min(y, 100).toFixed(1), h: +Math.abs(y - 100).toFixed(1), n: d < 0 }); }
  return {
    price: line(a, j => 92 - (c[j] - pl) / pr * 84), mac: line(am, j => Y(R.m[j])), sig: line(ag, j => Y(R.g[j])), bars,
    marks: marks.filter(([j]) => j >= a).map(([j, d]) => ({ x: +x(j).toFixed(1), y: +Y(R.m[j]).toFixed(1), d })),
    ym: Y(R.m[i]) / 2, yg: Y(R.g[i]) / 2,
  };
}
