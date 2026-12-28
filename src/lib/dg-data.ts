/**
 * Dogecoin fiyat alarmı sayfası (43. gün, tasarım A "Bekçi köpek", 2026-12-28 Ahmet). Fiyatlar örnektir, gerçek veri değildir; ölçek 0,048 $.
 * 1 adım = 3 dakika. Fiyat alarmı hedefi GEÇİNCE çalar (kesin büyük / küçük); yüzde = şimdiki fiyat, 15 dakika (5 adım) önceki fiyata göre.
 * Push başlığı sunucunun Push.Event.PriceAbove / PriceBelow / RollingUp metni (bn-app.json), gövde PushNotificationTextBuilder biçiminde.
 */
import sizes from '../i18n/dg-shots.json';
import app from '../i18n/bn-app.json';
export const DG_SHOT_VERSION = 'dg1';
export const dgSrc = (code: string, theme: 'light' | 'dark', k: string) => `/shots/${code}/${theme}/dg-${k}.webp?v=${DG_SHOT_VERSION}`;
export const dgSize = (code: string, theme: 'light' | 'dark', k: string) => (sizes as any)[code][theme][k] as [number, number];

export interface DgCase { d: 1 | -1 | 0; t: number; c: number[] }
/** Düğmeler: d 1 üstüne çıkınca, -1 altına inince, 0 yüzde değişim (15 dakikada t %). */
export const DG_C: DgCase[] = [
  { d: 1, t: .05, c: [.0482, .0486, .0484, .0490, .0495, .0493, .0498, .05004] },
  { d: -1, t: .047, c: [.0482, .0479, .0481, .0476, .0473, .0475, .0471, .04692] },
  { d: 0, t: 3, c: [.0482, .0481, .0483, .0482, .0484, .0489, .0494, .0498] },
];
/** 15 dakika önceki fiyat (5 adım geri). */
export const dgRef = (s: DgCase, i: number) => s.c[Math.max(0, i - 5)];
/** Turuncu ip: hedef fiyat, yüzdede 15 dakika önceki fiyatın t % üstü. */
export const dgLine = (s: DgCase, i: number) => (s.d ? s.t : dgRef(s, i) * (1 + s.t / 100));
export const dgHit = (s: DgCase) => s.c.findIndex((v, i) => i > 0 && (s.d < 0 ? v < dgLine(s, i) : v > dgLine(s, i)));
export const dgPct = (s: DgCase, i: number) => (s.c[i] / dgRef(s, i) - 1) * 100;

export const dgFmt = (loc: string) => ({
  f4: (x: number) => new Intl.NumberFormat(loc, { minimumFractionDigits: 4, maximumFractionDigits: 4 }).format(x),
  f5: (x: number) => new Intl.NumberFormat(loc, { maximumFractionDigits: 5 }).format(x),
  pc: (x: number, sign = false) => new Intl.NumberFormat(loc, { style: 'percent', maximumFractionDigits: 1, signDisplay: sign ? 'exceptZero' : 'auto' }).format(x / 100),
});
export const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? String(o[k]) : m));

export interface DgT { usd: string; left: string; pctNow: string; hit: string; hitDn?: string; hitPct: string; tag: string; tagPct: string; woof: string }
/** Sahnenin üstündeki tek cümle: fiyat ve kalan, hedef adımında "geçildi: alarm çaldı". */
export function dgSay(T: DgT, loc: string, s: DgCase, i: number) {
  const F = dgFmt(loc), usd = (x: string) => fill(T.usd, { 0: x }), v = usd(F.f4(s.c[i]));
  if (i === dgHit(s)) return s.d ? fill(s.d < 0 ? T.hitDn || T.hit : T.hit, { t: usd(F.f5(s.t)) }) : fill(T.hitPct, { c: F.pc(dgPct(s, i)) });
  return s.d ? fill(T.left, { p: v, d: usd(F.f4(Math.abs(s.t - s.c[i]))) }) : fill(T.pctNow, { p: v, c: F.pc(dgPct(s, i), true) });
}
export const dgTag = (T: DgT, loc: string, s: DgCase) => { const F = dgFmt(loc); return s.d ? fill(T.tag, { t: fill(T.usd, { 0: F.f5(s.t) }) }) : fill(T.tagPct, { c: F.pc(s.t, true) }); };
/** Push metni (başlık, gövde). */
export function dgPush(code: string, loc: string, s: DgCase): [string, string] {
  const A = (app as any)[code] as { above: string; below: string; rollUp: string }, F = dgFmt(loc), i = dgHit(s), v = s.c[i];
  if (s.d > 0) return [fill(A.above, { 0: 'DOGE', 1: F.f5(s.t) }), `↑ ${F.f5(v)} $  │  > ${F.f5(s.t)} $  ✓`];
  if (s.d < 0) return [fill(A.below, { 0: 'DOGE', 1: F.f5(s.t) }), `↓ ${F.f5(v)} $  │  < ${F.f5(s.t)} $  ✓`];
  return [fill(A.rollUp, { 0: 'DOGE', 1: F.pc(dgPct(s, i)), 4: 15 }), `↑ ${F.pc(dgPct(s, i), true)}  │  Δ%·15m  ✓`];
}

/* ---------- Çizim: shiba (kendi çizimimiz), kulübe, uçurtma ve hedef ipi ---------- */
const HEAD=(x: number, y: number, s: number, rot = 0) => `<g class="hdp" transform="translate(${x} ${y}) scale(${s}) rotate(${rot})"><g class="hdg"><g transform="translate(-84 -76)">
 <path class="mth" d="M137 60C134 82 120 92 106 84C100 80 100 72 106 68z"/><path class="tng" d="M126 68C126 80 118 84 112 80C110 74 116 68 126 68z"/>
 <path class="ink fur" d="M52 54C50 40 55 29 64 23C61 14 62 5 66 1C73 5 79 11 83 17C88 15 94 15 99 17C102 10 107 4 113 1C117 8 118 18 115 27C120 33 122 39 123 45C134 46 142 51 141 58C140 65 131 69 119 71C108 84 77 88 63 77C55 71 52 63 52 54z"/>
 <path class="crm" d="M123 46.5C133 47.500 140 52 139.500 57.500C138.500 63.500 130 67.500 118 69.500C107 81 80 85 66 76C78 76 88 71 93 62C97 54 108 47 123 46.500z"/>
 <path class="crm" d="M96 31c4-3 9-2 10 1s-7 5-10-1zM115 32c2-1 4 0 4 2s-4 1-4-2z"/>
 <path class="inr" d="M67 8c4 3 8 8 10 12c-4 0-7 1-9 3c-2-5-2-10-1-15zM111 9c2 5 2 10 0 14c-2-2-4-4-7-5c1-4 4-7 7-9z"/>
 <g class="eyo"><ellipse class="blk" cx="100" cy="42" rx="4.600" ry="5.200"/><circle class="hl" cx="101.800" cy="40" r="1.600"/><ellipse class="blk" cx="118" cy="41" rx="2.600" ry="4.200"/></g>
 <path class="eyc" d="M93 42c4 5 10 5 14 0M115 43c2 3 5 3 6 0"/>
 <path class="blk" d="M131 48c5-1 10 1 10.500 5c0 4-5 5-8 3s-5-6-2.500-8z"/><path class="ln" d="M137 57c-1 5-7 8-14 6M137 57c0 3 1 4 3 4"/>
 </g></g></g>`;
const TAIL=(x: number, y: number) => `<g class="tl" transform="translate(${x} ${y})"><g class="tlg"><path class="ink fur" d="M2 6C-16 4-26-12-20-26C-14-40 8-42 14-28C18-17 8-8 0-13C-5-17-1-24 4-22C2-28-8-27-10-19C-12-9-4-3 8-6z"/><path class="crm" d="M-17-22C-13-35 5-37 11-26C5-33-10-32-14-19C-16-11-13-5-9-1C-15-6-19-14-17-22z"/></g></g>`;
const COL=(x: number, y: number, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path class="col" d="M-21-3C-9 5 9 5 21-3L20 5C8 13-8 13-20 5z"/><g class="cb"><path class="ink fill" d="M-7 19C-7 10-4 8 0 8s7 2 7 11z"/><circle class="blk" cy="21" r="2.200"/></g></g>`;
const SIT=`<g class="d-sit">${TAIL(31,139)}<path class="ink fur" d="M62 66C40 84 24 116 25 146C25 161 36 168 54 168H112C120 168 119 158 110 157L105 156C112 132 116 100 106 72z"/><path class="crm" d="M88 80C104 84 112 98 109 118C107 134 104 146 102 155C94 136 86 108 88 80z"/><path class="ln" d="M80 116C86 132 86 150 84 167M30 142C36 116 68 114 74 142C76 154 70 164 60 167M96 167v-5M103 167v-5M50 167v-4M57 167v-4"/>${COL(86,78,4)}${HEAD(86,76,1)}</g>`;
const LIE=`<g class="d-lie">${TAIL(16,134)}<path class="ink fur" d="M14 168C2 150 12 116 48 112C78 106 108 112 122 130C130 142 132 158 128 168z"/><path class="ln" d="M20 156C24 130 60 128 66 152C68 160 64 166 58 168"/><path class="ink crmf" d="M92 168C90 158 98 154 108 155H150C160 155 160 168 150 168z"/><path class="ln" d="M146 167v-5M139 167v-5"/><g class="brt">${HEAD(120,155,.92,6)}</g></g>`;
const LO = .0463, HI = .0506;
export const DG_H = 440, DG_FL = 436;
const grass = (W: number, n: number) => `<path class="ink" d="M0 ${DG_FL}H${W}"/>` + Array.from({ length: n }, (_, i) => { const x = (i * 61.8 + 13) % W; return `<path class="thin" d="M${x.toFixed(0)} ${DG_FL}q-2-6-5-8M${(x + 3).toFixed(0)} ${DG_FL}q0-7 1-10M${(x + 6).toFixed(0)} ${DG_FL}q2-5 5-7"/>`; }).join('');
export interface DgGeo { W: number; ph: boolean; zs: number; K: number; kx: number; kw: number; dx: number; px: number; cx: number; hx: number; hy: number; y: (p: number) => number }
/** Sahnenin ölçüleri; karakterlerin yeri dg.css ile aynı oranlardır (telefon %52,5 / 72 / 90,5, masaüstü %42 / 60 / 79). */
export function dgGeo(W: number): DgGeo {
  const ph = W < 600, zs = ph ? Math.min(90, W * .24) : 140, K = ph ? 1 : 1.28, kw = 126 * K, kx = ph ? 2 : 40, zx = W * (ph ? .905 : .79);
  return { W, ph, zs, K, kw, kx, dx: kx + kw * .66, px: W - (ph ? 20 : 60), cx: W * (ph ? .55 : .6), hx: zx - zs * .3, hy: DG_FL - zs * .52, y: p => (ph ? 274 : 296) - (p - LO) / (HI - LO) * (ph ? 204 : 222) };
}
/** q. adımdaki (ara değerler dahil) uçurtma, ip ve fiyat etiketi. */
export function dgPose(G: DgGeo, s: DgCase, q: number, loc: string) {
  const F = dgFmt(loc), i = Math.floor(q), f = q - i, mix = (a: number, b: number) => a + (b - a) * f;
  const v = f ? mix(s.c[i], s.c[i + 1]) : s.c[i], L = f ? mix(dgLine(s, i), dgLine(s, i + 1)) : dgLine(s, i);
  const y = G.y(v), x = G.cx + Math.sin(q * 1.7) * (G.ph ? 10 : 26), ly = G.y(L), past = s.d > 0 ? v > s.t : s.d < 0 && v < s.t;
  return {
    kite: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(Math.sin(q * 2.3) * 7 - 6).toFixed(1)}) scale(${G.ph ? .84 : 1})`,
    str: `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + G.hx) / 2 - 10).toFixed(1)} ${((y + G.hy) / 2 + 34).toFixed(1)} ${G.hx.toFixed(1)} ${G.hy.toFixed(1)}`,
    rope: `M${G.ph ? 4 : 20} ${ly.toFixed(1)}Q${G.W / 2} ${(ly + 3).toFixed(1)} ${G.px} ${ly.toFixed(1)}`,
    tag: `translate(${G.ph ? 4 : 226} ${(ly - 11).toFixed(1)})`,
    price: past ? F.f5(+v.toFixed(5)) : F.f4(v),
  };
}
/** Sahnenin tamamı. Sunucuda son hâl (hedef adımı) iki genişlikte çizilir; tarayıcıda gerçek genişlikle yeniden. */
export function dgScene(W: number, s: DgCase, q: number, T: DgT, loc: string, dog: 'slp' | 'brk') {
  const G = dgGeo(W), { ph, K, kw, kx, dx } = G, ky = DG_FL, P = dgPose(G, s, q, loc), F = dgFmt(loc), tag = dgTag(T, loc, s);
  const pl = (y: number) => `M${kx + 8} ${y}H${kx + kw - 8}`, tw = Math.round([...tag].reduce((a, ch) => a + (ch.charCodeAt(0) > 0x2e80 ? 12.5 : 7.4), 16));
  const ticks = [.048, .049].map(v => `<path class="ink" d="M${G.px - 9} ${G.y(v)}h18"/><text class="tk" x="${G.px - 14}" y="${G.y(v) + 4}">${F.f5(v)}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${DG_H}" width="${W}" height="${DG_H}" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path class="thin" d="M${W * .1} 70q4-16 22-12q8-16 26-6q18-4 20 12q12 4 4 12h-66q-14-2-6-6zM${W * .66} 34q3-11 16-8q6-11 19-4q13-3 14 8q9 3 3 9h-47q-10-2-5-5z"/>
<path class="ink" d="M${G.px - 3.5} ${ky}V${G.y(HI) - 8}h7V${ky}"/>${ticks}<path class="rop" d="${P.rope}"/><g class="rlb" transform="${P.tag}"><rect class="rlr" width="${tw}" height="22" rx="6"/><text class="rlt" x="${tw / 2}" y="15">${tag}</text></g>
<path class="str" d="${P.str}"/><g class="kite" transform="${P.kite}"><path class="ink kt1" d="M0-34L24 0L0 40L-24 0z"/><path class="ink kt2" d="M0-34L24 0H-24z"/><path class="ink" d="M0-34V40M-24 0H24M0 40q8 9 0 18t2 18t-2 14"/><path class="ink fill" d="M-6 54l12 6v-6l-12 6zM-5 74l12 6v-6l-12 6z"/><g><rect class="ink fill" x="30" y="-13" width="${ph ? 64 : 72}" height="26" rx="8"/><text class="kp" x="${ph ? 62 : 66}" y="5">${P.price}</text></g></g>
<path class="ink fill" d="M${kx + 8} ${ky}V${ky - 116 * K}L${kx + kw / 2} ${ky - 172 * K}L${kx + kw - 8} ${ky - 116 * K}V${ky}z"/><path class="thin" d="${[18, 36, 54, 72, 90, 108].map(v => pl(ky - v * K)).join('')}M${kx + 30} ${ky - 18 * K}v${-18 * K}M${kx + kw - 34} ${ky - 54 * K}v${-18 * K}M${kx + 26} ${ky - 72 * K}v${-18 * K}"/><path class="hole" d="M${kx + kw / 2 - 30 * K} ${ky}V${ky - 44 * K}a${30 * K} ${30 * K} 0 0 1 ${60 * K} 0V${ky}z"/>
<path class="ink roof" d="M${kx - 4} ${ky - 108 * K}L${kx + kw / 2} ${ky - 184 * K}L${kx + kw + 4} ${ky - 108 * K}L${kx + kw - 6} ${ky - 100 * K}L${kx + kw / 2} ${ky - 166 * K}L${kx + 6} ${ky - 100 * K}z"/><rect class="ink fill" x="${kx + kw / 2 - 25 * K}" y="${ky - 134 * K}" width="${50 * K}" height="${18 * K}" rx="4"/><text x="${kx + kw / 2}" y="${ky - 121 * K}" style="font-size:${11.5 * K}px">DOGE</text>
<g class="zz"><text x="${kx + kw * .98}" y="${ky - 74 * K}">z</text><text x="${kx + kw * 1.07}" y="${ky - 92 * K}" style="font-size:19px">z</text><text x="${kx + kw * 1.18}" y="${ky - 114 * K}" style="font-size:25px">Z</text></g>
<circle class="rg" cx="${dx + 8}" cy="${ky - (ph ? 64 : 84)}" r="18"/><g class="dog ${dog}" transform="translate(${dx} ${ky}) scale(${ph ? Math.min(.72, W * .00192) : .98}) translate(-75 -168)">${LIE}${SIT}</g>
<g class="woof" transform="translate(${dx + (ph ? 58 : 74)} ${ky - (ph ? 112 : 142)})"><path class="ink" d="M0 0l14-8M2 9h16M0 18l14 8"/><text x="24" y="15">${T.woof}</text></g>${grass(W, ph ? 9 : 20)}</svg>`;
}
