/**
 * Tüm coinler bildirim modları sayfası (27. gün, tasarım C "Üç telefon", 2026-12-07 Ahmet). Mod adları ve açıklamaları
 * uygulamanın pushSound.delivery.* katalogundan, push başlıkları sunucunun Push.Event.RollingUp ve Notification.CoinSummary*
 * metinlerinden (nm-app.json). Zamanlama sunucunun PushSignalDeliveryPolicy kuralı: Anlık her eşleşme sesli; Dengeli ilki sesli,
 * devamı yüzde değişiminde saatin 5 sn katlarında sessiz grup (Android'de aynı kart güncellenir); Özet :00/:15/:30/:45'te tek bildirim.
 */
import sizes from '../i18n/nm-shots.json';
import app from '../i18n/nm-app.json';
import { fill } from './tp';
export const NM_SHOT_VERSION = 'nm1';
export const nmSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/nm-${k}.webp?v=${NM_SHOT_VERSION}`;
export const nmSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const nmApp = (code: string) => (app as any)[code] as Record<string, string>;
/** Örnek piyasa anı: "Pump 5 dk %3" tüm coinler alarmı (5 dakikada %3 yükseliş); [coin, 5 dk değişim %, eşleştiği saniye]. 25 saniyede 12 coin. */
export const NM_RL: [string, number, number][] = [['SOL', 6.2, 0.4], ['AVAX', 5.1, 1.6], ['DOGE', 4.8, 2.3], ['ARB', 4.1, 3.5], ['SUI', 7.4, 4.8], ['INJ', 3.6, 6.4], ['OP', 3.9, 7.7], ['TIA', 5.5, 10.2], ['SEI', 3.3, 12.9], ['NEAR', 4.4, 15.5], ['FET', 6.8, 21.2], ['WIF', 9.1, 24.3]];
export function nmCfg(code: string, loc: string, alarm: string) {
  const A = nmApp(code);
  const pf = (v: number, signed: boolean) => new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 2, signDisplay: signed ? 'always' : 'auto' }).format(v / 100);
  const single = (c: [string, number, number]) => [fill(A.rollUp, { 0: c[0], 1: pf(c[1], false), 4: 5 }), `↑ ${pf(c[1], true)}  │  Δ%·5m  ✓`];
  const rl = NM_RL.map(c => ({ c: c[0], v: c[1], t: c[2], line: `${c[0]} ${pf(c[1], true)}`, push: single(c) }));
  const modes = [A.immediate, A.balanced, A.digest];
  const hints = [`${A.immediate}: ${A.immediateHint}`, `${A.balanced} · ${A.recommended}: ${A.balancedHint}`, `${A.digest}: ${A.digestHint}`];
  return { A, rl, modes, hints, alarm, sumTitle: A.sumTitle, sumMore: A.sumMore };
}
