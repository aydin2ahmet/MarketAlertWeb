/**
 * Yapay zekâyla alarm yönetimi sayfası (31. gün, tasarım C "Mandal ipi", 2026-12-11 Ahmet). Üç örnek alarm (gerçek alarm değil):
 * ETH aşırı satım (RSI(14) 30 altı, 1h), BTC alt sınır (85.000 altı, sonra 90.000), SOL hedef (200 üstü).
 * Sohbet metinleri ma-app.json: kullanıcı cümleleri sayfanın örneği; yapay zekâ cevapları sunucudan (AiAlertRuleListReady,
 * AiAlertRuleUpdatePreviewReady, AiAlertRuleDeactivatePreviewReady), düğmeler uygulamadan (aiChat.update.confirm/confirmed,
 * aiChat.deactivate.confirm/cancel/done, aiChat.list.hint). Ekranlar ma-shots.json (ui-katalog SCR-AI-01 S19/S15/deactivate kartı, örnek veriyle).
 */
import sizes from '../i18n/ma-shots.json';
import app from '../i18n/ma-app.json';
export const MA_SHOT_VERSION = 'ma1';
export const maSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/ma-${k}.webp?v=${MA_SHOT_VERSION}`;
export const maSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
type App = { u: string[]; t: string[]; srv: string[]; hint: string; save: string; saved: string; close: string; cancel: string; closed: string };
export const maApp = (code: string) => (app as any)[code] as App;
export const maFill = (s: string, o: Record<string, string>) => s.replace(/\{(\w+)\}/g, (x, k) => (k in o ? o[k] : x));
/** Yerel sayılar ve kullanıcı cümleleri ("İkincisini 90 bin yap" / "Change the second one to 90,000"). */
export const maNums = (loc: string) => { const f = (x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(x); return { p85: f(85000), p90: f(90000), p200: f(200) }; };
export const maUser = (code: string, loc: string) => { const n = maNums(loc); return maApp(code).u.map(s => maFill(s, n)); };
