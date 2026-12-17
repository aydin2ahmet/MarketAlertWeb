/**
 * Misafir hesap sayfası (35. gün, features/guest-mode; tasarım A "Anahtar kartı", 2026-12-17 Ahmet seçti).
 * Gerçekler mobil main 5fffe80: giriş "Hesap açmadan dene" → GuestStart (SCR-AUTH-02) misafir/kalıcı tablosu; Profil (SCR-ACC-01)
 * "Hesabını kalıcı yap" → UpgradeGuest (SCR-ACC-03) kullanıcı adı + e-posta + parola, alarmlar korunur. Misafir hesap açmadan abone olur
 * (PLANS-008), "Geri yükle" eski misafir hesabı bulur (AUTH-009); çıkıştan sonra aynı telefonda aynı misafir hesaba dönülür (cihaz kimliği).
 * gm-app.json: uygulama sözlüğünden düğme ve kart metinleri. Ekranlar gm-shots.json (SCR-AUTH-01-S02 giriş, SCR-AUTH-02-S01 başlangıç, SCR-ACC-01-S05 profil).
 */
import sizes from '../i18n/gm-shots.json';
import app from '../i18n/gm-app.json';
export const GM_SHOT_VERSION = 'gm1';
export const gmSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/gm-${k}.webp?v=${GM_SHOT_VERSION}`;
export const gmSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export interface GmApp { guestTitle: string; guestSub: string; signIn: string; guest: string; perm: string; guestAcct: string; permAcct: string; deviceBound: string; alerts: string }
export const gmApp = (code: string) => (app as any)[code] as GmApp;
/** Telefondaki üç alarm satırı: [başlık, alt satır]; sayılar dilin biçimiyle. */
export function gmAlerts(loc: string): [string, string][] {
  const n = (x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 2 }).format(x);
  const p = (x: number) => new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 1 }).format(x / 100);
  return [[`BTC > ${n(100000)}`, 'Binance Spot'], [`ETH RSI < ${n(30)}`, 'Binance Spot'], [`SOL +${p(5)}`, 'Binance Spot']];
}
