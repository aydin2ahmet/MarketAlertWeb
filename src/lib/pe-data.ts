/**
 * PEPE fiyat alarmı sayfası (48. gün, tasarım C "Damla ve bardak", 2027-01-01 Ahmet). Fiyatlar örnektir, gerçek veri değildir.
 * Su seviyesi = fiyat, her damla fiyatı artırır, Zilbe içtikçe düşer, turuncu çizgi = hedef. Değerler en küçük adım (0,00000001) cinsindendir: 375 = 0,00000375.
 * Fiyat alarmı hedefi GEÇİNCE çalar (kesin büyük / küçük). "Sıfır eksik": hedef 0,0000385 yazılmış, 10 kat yukarıda, alarm sessiz.
 * Push başlığı sunucunun metni (bn-app.json), gövde PushNotificationTextBuilder biçiminde; uygulama ve push sondaki sıfırları atar (0,########).
 */
import sizes from '../i18n/pe-shots.json';
import app from '../i18n/bn-app.json';
export const PE_SHOT_VERSION = 'pe1';
export const peSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/pe-${k}.webp?v=${PE_SHOT_VERSION}`;
export const peSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];

export interface PeCase { k: 'up' | 'dn' | 'zr'; v: number[]; t: number; ring: boolean }
export const PE_C: PeCase[] = [
  { k: 'up', v: [375, 380, 375, 380, 386], t: 385, ring: true },
  { k: 'dn', v: [375, 369, 375, 369, 364], t: 365, ring: true },
  { k: 'zr', v: [375, 380, 375, 380, 386], t: 3850, ring: false },
];
export interface PeT { goal: string; far: string; up: string[]; dn: string[]; zr: string[] }
export const peEnd = (s: PeCase) => s.v.length - 1;
export const peNum = (loc: string, x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 8 }).format(Math.round(x) / 1e8);
/** Fiyat kutusu: sıfırlar soluk, son üç hane vurgulu. */
export const peBox = (loc: string, x: number) => { const n = new Intl.NumberFormat(loc, { minimumFractionDigits: 8 }).format(Math.round(x) / 1e8); return `<i>${n.slice(0, -3)}</i><b>${n.slice(-3)}</b>`; };
export const peGoal = (T: PeT, loc: string, s: PeCase) => `${T.goal} <b dir="ltr">${peNum(loc, s.t)}</b>`;
/** Push metni (başlık, gövde). */
export function pePush(code: string, loc: string, s: PeCase): [string, string] {
  const A = (app as any)[code] as { above: string; below: string }, t = peNum(loc, s.t), v = peNum(loc, s.v[peEnd(s)]), up = s.k !== 'dn';
  return [(up ? A.above : A.below).replace('{0}', 'PEPE').replace('{1}', t), up ? `↑ ${v} $ │ > ${t} $ ✓` : `↓ ${v} $ │ < ${t} $ ✓`];
}

/* ---------- Çizim (kendi çizimimiz): musluk, bardak, pipet, hedef çizgisi ---------- */
export const PE_H = 446;
const lerp = (a: number, b: number, q: number) => a + (b - a) * q, n = (v: number) => +v.toFixed(1);
export function peGeo(W: number) {
  const ph = W < 760, gr = ph ? 412 : 410, cx = ph ? W * .47 : W / 2, gw = ph ? 68 : 104, gh = ph ? 216 : 262, gt = gr - gh - 8;
  return { ph, W, gr, cx, gw, gh, gt, yv: (v: number) => lerp(gr - 44, gt + 34, (v - 358) / 34), hw: (y: number) => lerp(gw * .78, gw, (gr - 8 - y) / gh) };
}
/** q adımındaki fiyat; adım arası yumuşak geçer. */
export const peVal = (s: PeCase, q: number) => { const i = Math.floor(q), f = q - i; return f ? lerp(s.v[i], s.v[i + 1], f * f * (3 - 2 * f)) : s.v[i]; };
/** Su yüzeyi: [çizgi, dolgu]. */
export function peWater(W: number, s: PeCase, q: number): [string, string] {
  const G = peGeo(W), y = G.yv(peVal(s, q)), a = G.cx - G.gw - 4, b = G.cx + G.gw + 4, A = q % 1 ? 3 : 1.2;
  const l = `M${n(a)} ${n(y)}Q${n(G.cx - G.gw * .5)} ${n(y - A * Math.sin(q * 22) * 2)} ${n(G.cx)} ${n(y)}T${n(b)} ${n(y)}`;
  return [l, `${l}V${G.gr}H${n(a)}z`];
}
/** Düşen damla: [görünür mü, transform]. */
export function peDrop(W: number, s: PeCase, q: number): [number, string] {
  const G = peGeo(W), i = Math.floor(q), f = q - i, up = f > 0 && s.v[i + 1] > s.v[i], p = (f * 4) % 1;
  return [up && f < .97 ? 1 : 0, `translate(${n(G.cx + 14)} ${n(lerp(G.gt - 12, G.yv(peVal(s, q)) - 4, p * p))})`];
}

/** id: kırpma yolunun adı (sayfada aynı anda birden çok çizim olabilir). */
export function peScene(W: number, s: PeCase, q: number, T: PeT, loc: string, id: string, cls = '') {
  const G = peGeo(W), { ph, gr, cx, gw, gh, gt, yv, hw } = G, x0 = ph ? -8 : -900, x1 = W + (ph ? 8 : 900), pipe = ph ? W : 1300, [wl, wf] = peWater(W, s, q), [dq, dt] = peDrop(W, s, q);
  let sc = '';
  for (let v = 360; v <= 390; v++) {
    const y = n(yv(v)), m = v % 5 === 0, x = cx + hw(y);
    sc += `<path class="ink" style="stroke-width:${m ? 2 : 1.1}" d="M${n(x - 3)} ${y}h-${m ? 15 : 8}"/>`;
    if (m) sc += `<text class="tk v${v}" x="${n(x - 20)}" y="${y + 4}">…${v}</text>`;
  }
  const line = (v: number, k: string) => { const y = n(yv(v)), w = hw(y), tw = ph ? 84 : 98; return `<g class="rk ${k}"><path class="rop" d="M${n(cx - w - (ph ? 10 : 18))} ${y}H${n(cx + w + (ph ? 10 : 18))}"/><g transform="translate(${n(cx + w + (ph ? 4 : 20))} ${n(y - 10)})"><rect class="rlr" width="${tw}" height="20" rx="6"/><text class="rlt" x="${tw / 2}" y="14.500">${peNum(loc, v)}</text></g></g>`; };
  /* Pipet Zilbe'nin ağzından bardağa (karakter yerleri pe.css ile aynı). */
  const zs = ph ? Math.min(104, W * .28) : 150, mx = W * (ph ? .13 : .2) + zs * .2, my = gr - zs * .42, straw = `M${n(mx)} ${n(my)}L${n(cx - gw - 8)} ${gt - 14}L${n(cx - gw * .38)} ${gr - 34}`, fw = ph ? 98 : 118;
  return `<svg class="${cls}" viewBox="0 0 ${W} ${PE_H}" width="${W}" height="${PE_H}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><clipPath id="${id}"><path d="M${n(cx - gw)} ${gt}H${n(cx + gw)}L${n(cx + gw * .78)} ${gr - 8}H${n(cx - gw * .78)}z"/></clipPath></defs>
<g transform="translate(${n(cx + 14)} ${gt - (ph ? 22 : 26)}) scale(${ph ? .86 : 1.1})"><path class="ink fill" d="M${n(pipe)}-34H20C2-34-10-24-10-8V2H10V-8C10-13 14-14 20-14H${n(pipe)}z"/><path class="ink g1" d="M-13 2H13V9H-13z"/><path class="ink g1" d="M40-34V-45H56V-34"/><path class="ink o2" d="M26-54Q48-61 70-54L68-45H28z"/><path class="thin" d="M24-28H${n(pipe)}"/></g>
<g clip-path="url(#${id})"><path class="wtr" d="${wf}"/><path class="wtl ink" d="${wl}"/><g class="bub">${[[-.4, 0], [.1, .8], [.35, 1.6]].map(([a, d]) => `<circle cx="${n(cx + gw * a)}" cy="${gr - 26}" r="3" style="animation-delay:-${d}s"/>`).join('')}</g></g>
<path class="ink" style="stroke-width:3.200" d="M${n(cx - gw)} ${gt}L${n(cx - gw * .78)} ${gr - 4}Q${n(cx)} ${gr + 2} ${n(cx + gw * .78)} ${gr - 4}L${n(cx + gw)} ${gt}"/><path class="ink" style="stroke-width:1.700" d="M${n(cx - gw * .76)} ${gr - 14}Q${n(cx)} ${gr - 7} ${n(cx + gw * .76)} ${gr - 14}"/><path class="ink" style="stroke-width:4;opacity:.16" d="M${n(cx - gw * .84)} ${gt + 22}L${n(cx - gw * .74)} ${gr - 70}"/>${sc}
<path class="ink" style="stroke-width:7" d="${straw}"/><path class="stw" d="${straw}"/>${line(385, 'up')}${line(365, 'dn')}<circle class="rg up" cx="${n(cx)}" cy="${n(yv(386))}" r="20"/><circle class="rg dn" cx="${n(cx)}" cy="${n(yv(364))}" r="20"/>
<g class="drp" style="opacity:${dq}" transform="${dt}"><path class="ink" d="M0-10C4-3 6 0 6 4A6 6 0 0 1-6 4C-6 0-4-3 0-10z"/></g>
<g class="far" transform="translate(${ph ? 50 : n(W * .22)} ${ph ? 56 : 52})"><g class="aw"><path class="ink" d="M0-4V-32M-10-21L0-33L10-21"/></g><rect x="${-fw / 2}" y="4" width="${fw}" height="38" rx="9"/><text y="20">${peNum(loc, 3850)}</text><text class="fl" y="35">${T.far}</text></g>
<path class="ink fill" d="M${x0} ${gr}H${n(x1)}V${gr + 14}H${x0}z"/><path class="thin" d="M${x0} ${gr + 24}H${n(x1)}"/></svg>`;
}
