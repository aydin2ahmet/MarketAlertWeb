/**
 * E-posta kutusu (2026-12-31): MarketAlert API'nin /api/MailSubscription uçlarına yazar. Adres yalnız gönder düğmesiyle gider; onay e-postasındaki
 * bağlantıya dokunulmadan listeye girmez. Adres ölçüm araçlarına (maTrack) hiçbir zaman verilmez.
 */
import { zbPlay } from './zb';
const API = 'https://api.marketalertapp.com/api/MailSubscription/';

/** Yanıt: 'ok', hata kodu (ör. ERR1570005), hız sınırında '429', bağlantı yoksa 'net'. */
export async function post(path: string, body?: object): Promise<string> {
  try {
    const r = await fetch(API + path, { method: 'POST', ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(30000) });
    if (r.status === 429) return '429';
    const j = await r.json().catch(() => null);
    const v = (k: string) => j?.[k] ?? j?.[k[0].toUpperCase() + k.slice(1)];
    return r.ok && v('isSuccess') !== false ? 'ok' : v('errorCode') || 'net';
  } catch { return 'net'; }
}

export function mount(root: HTMLElement) {
  const $ = <E extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as E;
  const form = $<HTMLFormElement>('form'), mail = $<HTMLInputElement>('[type=email]'), ok = $<HTMLInputElement>('[type=checkbox]');
  const web = $<HTMLInputElement>('.mb-trap input'), err = $('.mb-err'), go = $<HTMLButtonElement>('.mb-go'), done = $('.mb-done'), zilba = $('[data-mb-zb]');
  const tips = [...root.querySelectorAll<HTMLElement>('[data-tip]')];
  let i = 0;
  $('.mb-nx button').onclick = () => {
    tips[i].classList.remove('on'); i = (i + 1) % tips.length; tips[i].classList.add('on');
    $('.mb-nx span').textContent = tips[i].dataset.tip!;
  };
  const fail = (k: string, el?: HTMLElement) => { err.textContent = root.dataset[k]!; el?.focus(); };
  form.onsubmit = async e => {
    e.preventDefault();
    err.textContent = '';
    const v = mail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return fail('mail', mail);
    if (!ok.checked) return fail('consent', ok);
    go.disabled = true;
    const r = await post('Subscribe', { mail: v, languageCode: root.dataset.lang, isConsentGiven: true, website: web.value });
    go.disabled = false;
    if (r !== 'ok') return r === 'ERR1570001' || r === 'ERR1570002' ? fail('mail', mail) : fail(r === '429' || r === 'ERR1570005' ? 'limit' : 'send');
    done.querySelector('b')!.textContent = v;
    form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
    zbPlay(zilba, 'zilba-el');
    (window as any).maTrack?.('tips_signup');
  };
  done.querySelector('button')!.onclick = () => { done.hidden = true; form.hidden = false; mail.focus(); };
  // Zilba kutu ilk göründüğünde bir kez el sallar.
  new IntersectionObserver(([x], o) => { if (x.isIntersecting) { o.disconnect(); zbPlay(zilba, 'zilba-el'); } }, { threshold: .6 }).observe(zilba);
}
