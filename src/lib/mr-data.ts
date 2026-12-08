/**
 * MACD ve RSI birlikte alarm sayfası (28. gün, tasarım A "Çift anahtar", 2026-12-08 Ahmet). Örnek veri: BTC 1 saatlik 48 mum;
 * MACD(12,26,9) ve RSI(14) bu kapanışlardan gerçekten hesaplandı. VE alarmı sunucunun son doğrulamasında (ConditionRevalidationService)
 * her koşulu kendi son kapanmış mumunda yeniden hesaplar: MACD kesişimi (tek mumluk olay) ile RSI bölgesi (durum) aynı kapanmış mumda
 * buluşmazsa alarm çalmaz. RSI eşiği: altında en fazla 35, üstünde en az 65 (RuleValidator). Push başlığı ilk koşuldan
 * (Push.Event.MacdCrossUp/Down), gövde iki koşul "∧" ile (PushNotificationTextBuilder.BuildMultiBody); metinler mr-app.json.
 */
import sizes from '../i18n/mr-shots.json';
import app from '../i18n/mr-app.json';
export const MR_SHOT_VERSION = 'mr1';
export const mrSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/mr-${k}.webp?v=${MR_SHOT_VERSION}`;
export const mrSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const mrApp = (code: string) => (app as any)[code] as { up: string; down: string; signal: string };
/** [kapanış, MACD, sinyal, RSI] · Pzt 01:00'den Çar 00:00'a 48 saatlik mum. */
export const MR_D: [number, number, number, number][] = [[71182,554.2,572.2,69.6],[71046,539.3,565.7,66.5],[71451,553.8,563.3,70.7],[71459,559.5,562.5,70.8],[71653,573.1,564.7,72.7],[71912,597.8,571.3,75],[71741,596.8,576.4,70.7],[71828,596.1,580.3,71.6],[71875,592.5,582.8,72.1],[72243,612.3,588.7,75.7],[72224,619.3,594.8,75.1],[72217,617.2,599.3,74.9],[72383,621.7,603.8,76.6],[72310,612.4,605.5,74.3],[72593,620.7,608.5,77.2],[72190,587.9,604.4,65.7],[71693,515.9,586.7,54.9],[71011,399.2,549.2,44.2],[70886,293.3,498,42.5],[70449,172.1,432.8,37.3],[69804,23.7,351,31.2],[69429,-122.7,256.3,28.3],[68779,-287.9,147.4,24.2],[68358,-447.6,28.4,21.9],[68263,-575.3,-92.3,21.4],[67799,-705.7,-215,19.2],[67551,-819.6,-335.9,18.1],[67892,-872.4,-443.2,24.4],[67722,-917.3,-538,23.5],[67375,-969.7,-624.4,21.6],[67650,-977.8,-695.1,26.6],[67791,-961.7,-748.4,29.1],[67510,-960.6,-790.8,27.1],[67833,-923,-817.3,32.8],[68130,-859.4,-825.7,37.7],[67900,-818,-824.2,35.5],[67846,-780.6,-815.5,35],[67943,-734.7,-799.3,36.8],[67871,-696.1,-778.7,36],[67494,-688,-760.5,32.2],[67204,-696.9,-747.8,29.6],[67255,-691.9,-736.6,30.7],[66899,-708.5,-731,27.6],[66597,-737.5,-732.3,25.3],[66976,-721.6,-730.2,32.9],[67149,-687.1,-721.6,36.1],[66738,-685.1,-714.3,32.2],[66665,-681.5,-707.7,31.5]];
/** Kesişim için ilk mumdan önceki mum (MACD, sinyal). */
export const MR_PREV: [number, number] = [524.2, 572.2];
/** Düğmeler: yön (1 yukarı, -1 aşağı) ve RSI eşiği. */
export const MR_V: { d: 1 | -1; t: number }[] = [{ d: 1, t: 35 }, { d: 1, t: 30 }, { d: -1, t: 65 }, { d: -1, t: 70 }];
export const mrCross = (i: number, d: number) => { const p = i ? MR_D[i - 1] : [0, ...MR_PREV]; const [, m, s] = MR_D[i]; return d > 0 ? p[1] <= p[2] && m > s : p[1] >= p[2] && m < s; };
export const mrZone = (i: number, v: { d: number; t: number }) => (v.d > 0 ? MR_D[i][3] < v.t : MR_D[i][3] > v.t);
/** Son hâl (JS yokken): ilk düğmede alarmın çaldığı mum. */
export const MR_HIT = 44;
