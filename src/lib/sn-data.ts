/**
 * Alarm sesi sayfası (26. gün, A "Zil kulesi" + B "Ses izi", 2026-12-05 Ahmet: ikisi tek sayfada). Sesler uygulamanın kendi
 * dosyaları (marketalertapp modules/push-sound/sounds/raw/ps_*.wav → public/sounds/*.mp3); adları, tarifleri, olay ve çalma
 * süresi metinleri uygulamanın pushSound.* katalogundan, push başlıkları sunucunun Push.Event.* / Notification.NewAlerts
 * metinlerinden (sn-app.json). Ses seçme planla kısıtlı değil; telefondan ses dosyası ekleme henüz yok.
 */
import sizes from '../i18n/sn-shots.json';
import app from '../i18n/sn-app.json';
import wlApp from '../i18n/wl-app.json';
import { fill } from './tp';
export const SN_SHOT_VERSION = 'sn1';
export const snSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/sn-${k}.webp?v=${SN_SHOT_VERSION}`;
export const snSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const snApp = (code: string) => (app as any)[code] as Record<string, string>;
/** Uygulamanın 8 sesi, katalog sırasıyla (pushSoundCatalog.ts); d = süre (sn), p = dalga tepe değerleri (0..1, 60 parça). */
export const SN_KEYS = ['crystal', 'pulse', 'rise', 'fall', 'gong', 'radar', 'bell', 'alert'] as const;
export const SN_PEAKS = {"alert": {"d": 2.0, "p": [0.99, 0.79, 0.6, 0.46, 0.35, 0.27, 0.01, 0.99, 0.9, 0.67, 0.53, 0.4, 0.3, 0.01, 0.01, 1.0, 0.79, 0.6, 0.45, 0.34, 0.25, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.79, 0.6, 0.46, 0.35, 0.27, 0.01, 0.99, 0.9, 0.67, 0.53, 0.4, 0.3, 0.01, 0.01, 1.0, 0.79, 0.6, 0.45, 0.34, 0.25, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]}, "bell": {"d": 2.05, "p": [0.76, 1.0, 0.8, 0.94, 1.0, 0.93, 0.93, 0.65, 1.0, 0.93, 0.75, 1.0, 0.88, 0.93, 1.0, 0.69, 0.93, 1.0, 0.86, 0.27, 0.11, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.79, 0.79, 1.0, 0.94, 0.65, 1.0, 0.93, 0.8, 1.0, 0.64, 0.93, 1.0, 0.75, 0.93, 1.0, 0.87, 0.93, 0.6, 1.0, 0.38, 0.13, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]}, "crystal": {"d": 1.7, "p": [0.69, 0.58, 0.47, 0.37, 0.92, 0.82, 0.64, 0.52, 0.91, 0.85, 0.67, 0.53, 0.81, 1.0, 0.85, 0.69, 0.64, 0.54, 0.45, 0.36, 0.31, 0.27, 0.27, 0.23, 0.2, 0.17, 0.15, 0.13, 0.12, 0.1, 0.09, 0.08, 0.07, 0.06, 0.05, 0.05, 0.04, 0.04, 0.03, 0.03, 0.03, 0.02, 0.02, 0.02, 0.02, 0.02, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0]}, "fall": {"d": 0.95, "p": [0.74, 0.64, 0.5, 0.41, 0.32, 0.26, 0.84, 0.8, 0.66, 0.56, 0.46, 0.35, 0.83, 0.87, 0.73, 0.62, 0.52, 0.43, 0.35, 1.0, 0.88, 0.73, 0.62, 0.59, 0.53, 0.47, 0.39, 0.34, 0.31, 0.27, 0.25, 0.23, 0.2, 0.17, 0.15, 0.14, 0.12, 0.11, 0.1, 0.09, 0.08, 0.07, 0.07, 0.06, 0.05, 0.05, 0.04, 0.04, 0.04, 0.03, 0.03, 0.03, 0.02, 0.02, 0.02, 0.02, 0.02, 0.01, 0.01, 0.0]}, "gong": {"d": 2.7, "p": [1.0, 0.95, 0.84, 0.7, 0.67, 0.57, 0.43, 0.39, 0.32, 0.25, 0.25, 0.3, 0.31, 0.32, 0.35, 0.35, 0.35, 0.36, 0.34, 0.31, 0.29, 0.27, 0.23, 0.19, 0.17, 0.14, 0.1, 0.09, 0.07, 0.08, 0.08, 0.09, 0.11, 0.11, 0.11, 0.12, 0.11, 0.11, 0.1, 0.1, 0.09, 0.08, 0.07, 0.05, 0.05, 0.03, 0.03, 0.02, 0.02, 0.03, 0.03, 0.04, 0.04, 0.04, 0.04, 0.04, 0.04, 0.04, 0.03, 0.0]}, "pulse": {"d": 1.05, "p": [0.98, 0.76, 0.51, 0.36, 0.25, 0.18, 0.12, 0.08, 0.05, 1.0, 0.8, 0.54, 0.37, 0.26, 0.19, 0.13, 0.09, 0.06, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 1.0, 0.76, 0.52, 0.36, 0.25, 0.18, 0.12, 0.08, 0.06, 1.0, 0.81, 0.55, 0.38, 0.26, 0.19, 0.13, 0.09, 0.06, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]}, "radar": {"d": 1.65, "p": [1.0, 0.75, 0.5, 0.35, 0.51, 0.43, 0.27, 0.18, 0.12, 0.08, 0.05, 0.03, 0.02, 0.02, 0.0, 0.0, 0.0, 0.0, 0.5, 0.4, 0.27, 0.19, 0.25, 0.23, 0.15, 0.1, 0.06, 0.04, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.33, 0.29, 0.19, 0.14, 0.17, 0.17, 0.11, 0.07, 0.05, 0.03, 0.02, 0.01, 0.01, 0.01, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0]}, "rise": {"d": 0.95, "p": [0.78, 0.67, 0.53, 0.42, 0.34, 0.27, 0.91, 0.84, 0.67, 0.55, 0.48, 0.39, 0.68, 0.99, 0.77, 0.62, 0.54, 0.44, 0.36, 1.0, 0.94, 0.81, 0.71, 0.6, 0.52, 0.48, 0.44, 0.38, 0.33, 0.3, 0.26, 0.24, 0.21, 0.18, 0.16, 0.14, 0.13, 0.12, 0.11, 0.1, 0.09, 0.08, 0.07, 0.06, 0.06, 0.05, 0.05, 0.04, 0.04, 0.03, 0.03, 0.03, 0.03, 0.02, 0.02, 0.02, 0.02, 0.02, 0.01, 0.0]}} as Record<string, { d: number; p: number[] }>;
/** Örnek kullanıcının olay sesleri (Olaya göre ses açık); seçilmeyen olay genel sesi (Kristal) çalar. */
export const SN_EV = [
  { ev: 'up', snd: 'rise', who: 'zilbe', sym: 'BTC/USDT', a: 99930, b: 100040, dp: 0 },
  { ev: 'down', snd: 'fall', who: 'zilba', sym: 'ETH/USDT', a: 3012, b: 2996, dp: 0 },
  { ev: 'indicator', snd: 'radar', who: 'zilbo', sym: 'SOL/USDT', a: 31.2, b: 28.4, dp: 1 },
  { ev: 'volume', snd: 'pulse', who: 'zilbo', sym: 'DOGE/USDT', a: 2.1, b: 3.4, dp: 1 },
  { ev: 'batch', snd: 'gong', who: 'zilbo', sym: '', a: 1, b: 3, dp: 0 },
] as const;
const secTpl = (A: Record<string, string>) => A.sec.replace('{description}', '').replace(/^[\s·・،,\-]+|[\s·・،,\-]+$/g, '');
export function snCfg(code: string, loc: string) {
  const A = snApp(code), W = (wlApp as any)[code] as Record<string, string>;
  const n0 = (v: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(v);
  const n1 = (v: number) => new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
  const n2 = (v: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 2 }).format(v);
  const sec = (v: number) => fill(secTpl(A), { seconds: n2(v) });
  const rule = [`${W.price} > ${n0(100000)} $`, `${W.price} < ${n0(3000)} $`, 'RSI(14)·1h < 30', `${A.pVol}·15m ≥ ${fill(A.pAvg, { 0: 3, 1: 20 })}`, A.eh_batch];
  const b0 = `↓ ${n0(2996)} $  │  < ${n0(3000)} $  ✓`, b1 = `RSI(14)·1h  ${n1(28.4)}  │  < 30  ✓`, b2 = `↑ ${n0(100040)} $  │  > ${n0(100000)} $  ✓`;
  const push = [
    [fill(A.above, { 0: 'BTC', 1: n0(100000) }), b2],
    [fill(A.below, { 0: 'ETH', 1: n0(3000) }), b0],
    [fill(A.rsiBelow, { 0: 'SOL', 1: 30 }), b1],
    [fill(A.vol, { 0: 'DOGE', 1: 3 }), `${A.pVol}·15m  ${n1(48.2)}M  │  ≥ ${fill(A.pAvg, { 0: 3, 1: 20 })}  ✓`],
    [fill(A.batch, { 0: 3 }), `ETH/USDT: ${b0}\nSOL/USDT: ${b1}\nBTC/USDT: ${b2}`],
  ];
  const ev = SN_EV.map((e, i) => ({ ...e, name: A['e_' + e.ev], hint: A['eh_' + e.ev], rule: rule[i], push: push[i], cap: `${A['e_' + e.ev]} · ${A['eh_' + e.ev]} → ${A['n_' + e.snd]}` }));
  const snd = SN_KEYS.map(k => ({ k, name: A['n_' + k], desc: A['d_' + k], d: SN_PEAKS[k].d, card: fill(A.sec, { description: A['d_' + k], seconds: n2(SN_PEAKS[k].d) }) }));
  const rp = [['short', 'shortHint'], ['normal', 'normalHint'], ['persistent', 'persistentHint'], ['alarm', 'alarmHintAndroid']].map(([k, h]) => ({ k: A['r_' + k], cap: `${A['r_' + k]}: ${A['rh_' + h]}` }));
  return { A, ev, snd, rp, ios: A.rh_alarmHintIos, sec0: secTpl(A), bell: sec(SN_PEAKS.bell.d) };
}
