/**
 * VEYA koşullu alarm sayfası (40. gün, tasarım A "Paralel devre" 2. tur, 2026-12-25 Ahmet onayladı).
 * Gerçek kural (backend AlertRuleAggregator): VEYA = eşleşen koşul sayısı > 0. Bildirim anlık görüntüsünde VEYA'da yalnız o olayı
 * tetikleyen koşul saklanır (AlertRuleTriggerService.BuildNotificationSnapshot) -> başlıkta çalan koşul yazar.
 * Tekrarla: çalınca bekleme başlar, en az 15 dk (Math.Max(900, CooldownSeconds)); beklemede gelen eşleşme bastırılır.
 * Push başlıkları sunucudan (Domain/Localization/*.json Push.Event.RollingUp / RsiBelow / Low24h), seçim etiketi uygulamadan (or-app.json).
 * İlk koşul bilerek yüzde değişim: içinde hedef fiyat (PriceThreshold) olan alarm yalnız Bir kez kurulabilir (RuleValidator), Tekrarla ile gösterilmez.
 * Örnek değerler uydurmadır (BTC 100.000 $ civarı, gerçek piyasa değil).
 */
import sizes from '../i18n/or-shots.json';
import app from '../i18n/or-app.json';
export const OR_SHOT_VERSION = 'or2';
export const orSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/or-${k}.webp?v=${OR_SHOT_VERSION}`;
export const orSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];
export const orApp = (code: string) => (app as any)[code] as { push: string[]; any: string; low: string };
export const orFill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (x, k) => (k in o ? String(o[k]) : x));
/** Yüzde değişim koşulu: 60 dakikada %5, örnek çalma değeri %5,1. */
export const OR_PC = 5, OR_PCV = 5.1, OR_MIN = 60;
/** Düğme i: önce i. koşul çalar, sonra NEXT[i] beklemede gelir (fiyat yine yükselir · RSI'dan sonra dip · dipten sonra RSI). */
export const OR_NEXT = [0, 2, 1];
export const orNum = (loc: string) => {
  const nf = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  const df = new Intl.NumberFormat(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pf = (v: number, s = false) => new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 2, signDisplay: s ? 'always' : 'auto' }).format(v / 100);
  return { pc: pf, p: (v: number) => nf.format(v) + ' $', n: (v: number) => nf.format(v), d: (v: number) => df.format(v) };
};
/** Bildirim başlığı ve gövdesi (gövde: ölçülen değer │ eşik ✓). */
export const orPush = (A: { push: string[]; low: string }, loc: string, i: number) => {
  const F = orNum(loc);
  const t = orFill(A.push[i], { 0: 'BTC', 1: i === 0 ? F.pc(OR_PCV) : i === 1 ? '30' : '', 4: OR_MIN }).replace(/\s+/g, ' ').trim();
  const b = [`↑ ${F.pc(OR_PCV, true)}  │  Δ%·${OR_MIN}m  ✓`, `RSI ${F.d(29.4)}  │  < 30  ✓  · 1h`, `↓ ${F.p(91840)}  │  ${A.low} ${F.p(91900)}  ✓`][i];
  return { t, b };
};
export interface OrTx { chips: string[]; src: string; lcd: string; fuse: string; ready: string }
export interface OrG { W: number; H: number; ys: number[]; sx: number; sl: number; zs: number; ph: boolean }
/** Devre panosu (SVG + pirinç etiketler), kabın genişliğine göre çizilir; 600 px altı telefon düzeni. */
const esc = (x: string) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const orDraw = (W: number, X: OrTx, fit = false) => {
  const ph = W < 600, H = 330;
  const ys = ph ? [62, 152, 242] : [50, 165, 280], ym = ys[1], Lx = ph ? 18 : 132, sx = ph ? Math.round(W * .25) : 338, sl = ph ? 58 : 96, Rx = ph ? Math.round(W * .68) : 650, fx = ph ? Rx + 14 : 700, fw = ph ? 52 : 76, bx = ph ? W - 30 : 842;
  const zs = ph ? 54 : 100;
  const scr = (x: number, y: number, c = '') => `<g class="scr ${c}"><circle cx="${x}" cy="${y}" r="7"/><path d="M${x - 4} ${y + 3}L${x + 4} ${y - 3}"/></g>`;
  const src = ph ? `<g class="srcb"><rect x="${Lx - 12}" y="8" width="24" height="16" rx="4"/><path d="M${Lx - 5} 8V2M${Lx + 5} 8V2"/></g><text class="t-src" x="${Lx + 16}" y="20" style="text-anchor:start">${esc(X.src)}</text>`
    : `<g class="srcb"><rect x="6" y="${ym - 52}" width="92" height="104" rx="10"/><rect x="18" y="${ym - 38}" width="68" height="26" rx="4" class="lcd"/><text class="t-lcd" x="52" y="${ym - 20}">${esc(X.lcd)}</text><path class="bolt" d="M56 ${ym - 2}l-12 20h10l-6 18 16-24h-10l6-14z"/><text class="t-src" x="52" y="${ym + 70}">${esc(X.src)}</text>${scr(98, ym)}</g>`;
  const end = bx - (ph ? 18 : 30);
  const wire = [ph ? `M${Lx} 24V${ys[2]}` : `M98 ${ym}H${Lx}M${Lx} ${ys[0]}V${ys[2]}`, `M${Rx} ${ys[0]}V${ys[2]}`, `M${Rx} ${ym}H${fx}`, `M${fx + fw} ${ym}H${end}`].concat(ys.map(y => `M${Lx} ${y}H${sx}M${sx + sl} ${y}H${Rx}`)).join('');
  const head0 = ph ? `M${Lx} 24` : `M98 ${ym}H${Lx}`;
  const cu = ys.map((y, i) => `<path class="cu c${i}" d="${head0}V${y}H${sx}M${sx + sl} ${y}H${Rx}V${ym}H${fx}"/><path class="cu2 c${i}" d="M${fx} ${ym}H${fx + fw}H${end}"/>`).join('');
  const sw = ys.map((y, i) => `<g class="sw s${i}">${scr(sx, y)}<g class="clip"><path d="M${sx + sl - 6} ${y - 9}V${y + 9}M${sx + sl + 6} ${y - 9}V${y + 9}"/>${scr(sx + sl, y + .01, 'tiny')}</g><g class="blade" style="transform-origin:${sx}px ${y}px"><rect x="${sx}" y="${y - 4}" width="${sl + 8}" height="8" rx="3"/><path d="M${sx + sl + 8} ${y}h${ph ? 10 : 16}"/><circle class="knob" cx="${sx + sl + (ph ? 20 : 28)}" cy="${y}" r="${ph ? 7 : 9}"/></g><g class="spark" transform="translate(${sx + sl} ${y})"><path d="M0 -14V-22M10 -10l6 -6M-10 -10l-6 -6M12 2h8M-12 2h-8"/></g></g>`).join('');
  const jn = [[Lx, ys[0]], [Lx, ys[2]], [Rx, ys[0]], [Rx, ys[2]], [Lx, ym], [Rx, ym]].map(([x, y]) => `<circle class="jn" cx="${x}" cy="${y}" r="4.5"/>`).join('');
  const fuse = `<g class="fuse"><rect x="${fx}" y="${ym - (ph ? 34 : 42)}" width="${fw}" height="${ph ? 68 : 84}" rx="8"/><rect class="win" x="${fx + 6}" y="${ym + (ph ? 2 : 6)}" width="${fw - 12}" height="${ph ? 22 : 26}" rx="3"/><text class="t-win" x="${fx + fw / 2}" y="${ym + (ph ? 17 : 24)}">${esc(X.ready)}</text><g class="lev" style="transform-origin:${fx + fw / 2}px ${ym - (ph ? 12 : 16)}px"><rect x="${fx + fw / 2 - 5}" y="${ym - (ph ? 30 : 38)}" width="10" height="${ph ? 18 : 22}" rx="3"/></g><circle cx="${fx + fw / 2}" cy="${ym - (ph ? 12 : 16)}" r="3"/><text class="t-cap" x="${fx + fw / 2}" y="${ym - (ph ? 40 : 50)}">${esc(X.fuse)}</text></g><g class="bz" transform="translate(${fx - 2} ${ym})"><path d="M0 -10l6 6-6 4 6 6"/></g>`;
  const R = ph ? 16 : 34, hx = bx - R - (ph ? 2 : 6), hy = bx - R - (ph ? 2 : 4);
  const bell = `<g class="bell"><rect class="base" x="${bx - R - 6}" y="${ym + R + 4}" width="${2 * R + 12}" height="${ph ? 8 : 10}" rx="3"/><path class="post" d="M${bx} ${ym + R + 4}V${ym + R - 2}"/><circle class="dome" cx="${bx}" cy="${ym}" r="${R}"/><circle class="domei" cx="${bx}" cy="${ym}" r="${R * .45}"/><g class="ham" style="transform-origin:${hx}px ${ym + R}px"><path d="M${hx} ${ym + R}L${hy} ${ym - R * .2}"/><circle cx="${hy}" cy="${ym - R * .2}" r="${ph ? 4 : 6}"/></g><g class="rings"><path d="M${bx + R + 6} ${ym - R * .6}a${R} ${R} 0 0 1 0 ${R * 1.2}M${bx + R + 14} ${ym - R}a${R * 1.6} ${R * 1.6} 0 0 1 0 ${R * 2}"/></g></g>`;
  const size = fit ? `width="100%" viewBox="0 0 ${W} ${H}"` : `width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"`;
  const lbs = ys.map((y, i) => `<b class="or-lb l${i}" dir="auto" style="left:${ph ? Lx + 10 : Lx + 18}px;top:${y + (ph ? 10 : -36)}px"><i></i>${esc(X.chips[i])}<i></i></b>`).join('');
  const html = `<svg ${size} aria-hidden="true">${src}<path class="wr" d="${wire}"/>${cu}${jn}${sw}${fuse}${bell}</svg>${fit ? '' : lbs}`;
  const G: OrG = { W, H, ys, sx, sl, zs, ph };
  return { html, G };
};
