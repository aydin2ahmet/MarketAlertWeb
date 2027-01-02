/**
 * Kripto alarm uygulaması sayfası (2027-01-02, tasarım A "Dokunarak dene", Ahmet). 92 gerçek uygulama ekranı; ziyaretçi istediği yere dokunur, kendi kendine tıklama yoktur.
 * Görseller public/app/{dil}/{ekran}-{l|d}.webp, dokunma yerleri ve cümleler public/app/{dil}/g.json (sayfaya gömülmez, açılınca indirilir).
 * Ekranlar uygulamanın tasarım kataloğundan, her dilin kendi metniyle çekildi. Fiyatlar örnektir.
 */
import first from '../i18n/ca-first.json';
import app from '../i18n/bn-app.json';
export const CA_VERSION = 'ca1';
export const caSrc = (code: string, k: string, th: 'l' | 'd') => `/app/${code}/${k}-${th}.webp?v=${CA_VERSION}`;
/** İlk cümle ("Gerçek uygulama ekranları. İstediğin yere dokun."), JS'den önce de görünür. */
export const caFirst = (code: string) => (first as any)[code] as string;
/** Örnek bildirim (başlık sunucunun metni, gövde PushNotificationTextBuilder biçiminde). */
export function caPush(code: string, loc: string): [string, string] {
  const n = (x: number) => new Intl.NumberFormat(loc).format(x);
  return [(app as any)[code].above.replace('{0}', 'BTC').replace('{1}', n(70000)), `↑ ${n(70012)} $ │ > ${n(70000)} $ ✓`];
}
/** Bölüm görselleri (kırpılmış): genişlik, yükseklik. */
export const CA_ROWS: [string, number, number][] = [['r1', 344, 452], ['r2', 344, 282], ['r3', 344, 420], ['r4', 344, 294]];
