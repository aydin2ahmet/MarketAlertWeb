/**
 * Alarm neden çalmadı sayfası (25. gün, ilk guides/ sayfası, C "Uyarı lambaları"): ekran ölçüleri, uygulamanın ve sunucunun metinleri,
 * beş sebep. Durum satırları uygulamanın metinleridir (alerts.live.toTarget / toPoints, alerts.health.line.planPending / cooldown /
 * noDevice, alerts.action.startTrial, alerts.health.fix.push); push başlıkları sunucunun Push.Event.PriceBelow / PriceAbove / RsiBelow
 * metinleri (wl-app.json). Fiyat kesin karşılaştırılır (tam hedef çalmaz); RSI kapanmış mumla hesaplanır.
 */
import sizes from '../i18n/wl-shots.json';
import app from '../i18n/wl-app.json';
import { fill } from './tp';
export const WL_SHOT_VERSION = 'wl1';
export const wlSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/wl-${k}.webp?v=${WL_SHOT_VERSION}`;
export const wlSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const wlApp = (code: string) => (app as any)[code] as Record<string, string>;
/** Beş sebep, alarmın yol sırasıyla: hedef → mum → deneme → bekleme → izin. side: 1 üstüne, -1 altına; base/amp canlı değerin titremesi. */
export const WL_SC = [
  { sym: 'BTC/USDT', rsi: false, side: -1, tgt: 85000, base: 85012, amp: 11.7, tone: 'calm', pass: 84990 },
  { sym: 'SOL/USDT', rsi: true, side: -1, tgt: 30, base: 31.2, amp: .9, tone: 'calm', pass: 28.4 },
  { sym: 'BTC/USDT', rsi: false, side: 1, tgt: 70000, base: 70040, amp: 9, tone: 'pend', pass: 70040 },
  { sym: 'BTC/USDT', rsi: false, side: -1, tgt: 85000, base: 84960, amp: 9, tone: 'calm', pass: 84960 },
  { sym: 'BTC/USDT', rsi: false, side: -1, tgt: 85000, base: 84970, amp: 9, tone: 'warn', pass: 84970 },
] as const;
/** Sebep başına: üst satırdaki kural, uygulamanın durum satırı, çözüm düğmesi ve çözümden sonra gelen push (başlık, gövde). */
export function wlCases(code: string, loc: string, wl: any) {
  const A = wlApp(code);
  const n0 = (v: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(v);
  const n1 = (v: number) => new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
  const pct = (v: number) => new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 2 }).format(v / 100);
  const time = new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(2026, 0, 1, 15, 5));
  const rule = (s: (typeof WL_SC)[number]) => s.rsi ? `RSI(14)·1h < ${s.tgt}` : `${A.price} ${s.side < 0 ? '<' : '>'} ${n0(s.tgt)} $`;
  const strip = [fill(A.toTarget, { percent: pct(.01) }), `RSI ${n1(31.2)} · ${fill(A.toPoints, { points: n1(1.2) })}`, A.pending, fill(A.cooldown, { time }), A.noDevice];
  const fix = [wl.fix[0], wl.fix[1], A.startTrial, wl.fix[2], A.fixPush];
  const push = [
    [fill(A.below, { 0: 'BTC', 1: n0(85010) }), `↓ ${n0(85000)} $  │  < ${n0(85010)} $  ✓`],
    [fill(A.rsiBelow, { 0: 'SOL', 1: 30 }), `RSI(14)·1h ${n1(28.4)}  │  < 30  ✓`],
    [fill(A.above, { 0: 'BTC', 1: n0(70000) }), `↑ ${n0(70040)} $  │  > ${n0(70000)} $  ✓`],
    [fill(A.below, { 0: 'BTC', 1: n0(85000) }), `↓ ${n0(84960)} $  │  < ${n0(85000)} $  ✓`],
    [fill(A.below, { 0: 'BTC', 1: n0(85000) }), `↓ ${n0(84970)} $  │  < ${n0(85000)} $  ✓`],
  ];
  return WL_SC.map((s, i) => ({ ...s, rule: rule(s), strip: strip[i], fix: fix[i], push: push[i] }));
}
