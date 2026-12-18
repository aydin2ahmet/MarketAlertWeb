/**
 * Kripto tarayıcı sayfası (36. gün, features/crypto-screener-alerts; tasarım A "Elek", 2026-12-18 Ahmet seçti).
 * Gerçekler mobil main 77a82ea: tüm coinler alarmı seçilen piyasadaki her coini ayrı değerlendirir; aktif tüm coinler alarmının detayında
 * "Yakın coinler" sekmesi (ALERTS-059): seviye kutuları, "N coin tarandı · X sn önce", en yakın 10 coin, coin alt sayfası; 30 sn'de bir yenilenir.
 * Hazır şablonlar → Piyasa taraması (ALERTS-062). ek-app.json: uygulama sözlüğünden sekme ve satır metinleri.
 * Ekranlar ek-shots.json (SCR-TPL-01-S03 şablonlar, SCR-ALRT-02-S47 Yakın coinler, SCR-ALRT-02-S50 coin alt sayfası).
 */
import sizes from '../i18n/ek-shots.json';
import app from '../i18n/ek-app.json';
export const EK_SHOT_VERSION = 'ek1';
export const ekSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/ek-${k}.webp?v=${EK_SHOT_VERSION}`;
export const ekSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const ekApp = (code: string) => (app as any)[code] as Record<string, string>;
