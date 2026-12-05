/**
 * Alarm sesi sayfasının ses oynatıcısı: uygulamanın kendi sesleri (public/sounds). Ses ancak ziyaretçi "Sesi aç"a basınca
 * kendiliğinden çalar; bir çana dokunmak her zaman o sesi çalar. Açık/kapalı hâli sayfadaki tüm düğmelerde aynıdır.
 */
let on = false;
const live = new Set<HTMLAudioElement>();
const btns = new Set<HTMLButtonElement>();
export const snOn = () => on;
const sync = () => btns.forEach(b => { b.setAttribute('aria-pressed', String(on)); const s = b.querySelector('span'); if (s) s.textContent = on ? b.dataset.on || '' : b.dataset.off || ''; });
export function snHush() { live.forEach(a => a.pause()); live.clear(); }
export function snBind(b: HTMLButtonElement) { btns.add(b); sync(); b.addEventListener('click', () => { on = !on; if (!on) snHush(); sync(); }); }
/** force: dokunulan çan gibi ziyaretçinin kendi isteği. vol 0..1; cres: kısık başlayıp ~1 sn'de düzeye çıkar. */
export function snHear(k: string, o: { force?: boolean; vol?: number; cres?: boolean } = {}) {
  if (!on && !o.force) return null;
  const vol = o.vol ?? 1, a = new Audio(`/sounds/ps_${k}.mp3`);
  a.volume = o.cres ? vol * .15 : vol;
  a.play().catch(() => {}); live.add(a); a.onended = () => live.delete(a);
  if (o.cres) { const t0 = performance.now(); const up = () => { const p = Math.min(1, (performance.now() - t0) / 1000); a.volume = vol * (.15 + .85 * p); if (p < 1 && !a.paused) requestAnimationFrame(up); }; up(); }
  return a;
}
export const snVolume = (v: number) => live.forEach(a => { a.volume = v; });
