/**
 * Kuruluş fiyatından yüzdeyle fiyat alarmı sayfası (39. gün, tasarım B "Hesap fişi", 2026-12-24 Ahmet seçti).
 * Gerçek kural (backend AiSymbolResolutionService.ApplyRelativePriceTargetsAsync + AiAlertDraftMapper.CalculateRelativeTargetPrice):
 * hedef = son fiyat × (1 + yüzde / 100), 6 anlamlı basamağa yuvarlanır; eksi yüzde "altına inerse". Alarm motoru yalnız hedefi ve yönü okur.
 * Örnek seri uydurmadır (BTC 90.000 $ civarı, gerçek piyasa değil). Kart satırı ve push başlıkları hf-app.json (uygulama + sunucu metinleri).
 */
import sizes from '../i18n/hf-shots.json';
import app from '../i18n/hf-app.json';
export const HF_SHOT_VERSION = 'hf1';
export const hfSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/hf-${k}.webp?v=${HF_SHOT_VERSION}`;
export const hfSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const hfApp = (code: string) => (app as any)[code] as { setup: string; above: string; below: string };
export const hfFill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (x, k) => (k in o ? String(o[k]) : x));
export const HF_P0 = 90000;
export const HF_W = 46;
const sig6 = (v: number) => { const d = Math.max(0, Math.min(8, 6 - (Math.floor(Math.log10(v)) + 1))); const k = 10 ** d; return Math.round(v * k) / k; };
export interface HfRun { p: number; t: number; s: number; c: number[]; hit: number; lo: number; hi: number }
/** Düğmeler +5, −3, +10: önce ters yöne gider, sonra hedefe değer, biraz geri çekilir. */
export const HF_KN: HfRun[] = [5, -3, 10].map(p => {
  const t = sig6(HF_P0 * (1 + p / 100)), s = Math.sign(p); let z = 7;
  const rnd = () => { z = (z * 9301 + 49297) % 233280; return z / 233280 - .5; };
  const c = [HF_P0]; let v = HF_P0;
  const go = (n: number, m: number, w: number) => { for (let i = 0; i < n; i++) { v = v * (1 + m + rnd() * 2 * w); c.push(Math.round(v)); } };
  go(10, -s * .0018, .0022); go(8, 0, .0022);
  const need = Math.log(t / v), n = Math.max(18, Math.round(Math.abs(p) * 5.2)); go(n - 1, need / n, .0026);
  let hit = -1; for (let i = 1; i < c.length; i++) if (s > 0 ? c[i] >= t : c[i] <= t) { hit = i; break; }
  if (hit < 0) { c.push(Math.round(t * (1 + s * .0004))); hit = c.length - 1; } else { c.length = hit + 1; c[hit] = Math.round(t * (1 + s * .0004)); }
  c.push(Math.round(t * (1 - s * .0025)), Math.round(t * (1 - s * .004)));
  let lo = Math.min(...c, HF_P0), hi = Math.max(...c, t); const pad = (hi - lo) * .1;
  return { p, t, s, c, hit, lo: lo - pad, hi: hi + pad };
});
/** Dikey konum yüzde (0 = üst). */
export const hfY = (K: HfRun, v: number) => (K.hi - v) / (K.hi - K.lo) * 100;
/** Son HF_W adımlık çizgi, soldan başlar; SVG 400 × 200. */
export const hfPath = (K: HfRun, i: number) => { const a = Math.max(0, i - HF_W + 1); return 'M' + Array.from({ length: i - a + 1 }, (_, q) => `${(q / (HF_W - 1) * 400).toFixed(1)} ${(hfY(K, K.c[a + q]) * 2).toFixed(1)}`).join('L'); };
export const hfNum = (loc: string) => {
  const nf = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  const pf = new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 1 });
  const df = new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return {
    p: (v: number) => nf.format(v) + ' $',
    n: (v: number) => nf.format(v),
    pc: (v: number) => (v > 0 ? '+' : '−') + pf.format(Math.abs(v) / 100),
    mul: (v: number) => df.format(1 + v / 100),
  };
};
