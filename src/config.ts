/** Sitenin sabitleri. Mağaza adresleri yayın öncesi doldurulmalı. */
export const SITE = 'https://www.marketalertapp.com';
/** Google'da görünecek site adı (Ahmet 2026-11-09): sayfa başlıklarıyla aynı 'MarketAlert'; yedekler 'Market Alert', 'MarketAlert App'. Alan adı görünmesin. */
export const SITE_NAME = 'MarketAlert';
export const SITE_ALT_NAMES = ['Market Alert', 'MarketAlert App'];
export const UPDATED = '2026-12-11';

/** Resmî sosyal hesaplar: sayfa altındaki bağlantılar ve yapılandırılmış verideki sameAs buradan. */
export const SOCIAL = [
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/marketalert.en/' },
  { id: 'tiktok', name: 'TikTok', url: 'https://www.tiktok.com/@marketalertapp' },
  { id: 'x', name: 'X', url: 'https://x.com/marketalert_en' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/@marketalertapp' },
];

/** Uygulamanın 11 dili; sıra uygulamadaki dil listesiyle aynı. */
export const LOCALES = [
  { code: 'tr', hreflang: 'tr', name: 'Türkçe', app: 'tr', dir: 'ltr' },
  { code: 'en', hreflang: 'en', name: 'English', app: 'en', dir: 'ltr' },
  { code: 'zh', hreflang: 'zh-Hans', name: '中文', app: 'zh', dir: 'ltr' },
  { code: 'es', hreflang: 'es', name: 'Español', app: 'es', dir: 'ltr' },
  { code: 'hi', hreflang: 'hi', name: 'हिन्दी', app: 'hi', dir: 'ltr' },
  { code: 'ar', hreflang: 'ar', name: 'العربية', app: 'ar', dir: 'rtl' },
  { code: 'pt-br', hreflang: 'pt-BR', name: 'Português', app: 'pt', dir: 'ltr' },
  { code: 'fr', hreflang: 'fr', name: 'Français', app: 'fr', dir: 'ltr' },
  { code: 'ru', hreflang: 'ru', name: 'Русский', app: 'ru', dir: 'ltr' },
  { code: 'de', hreflang: 'de', name: 'Deutsch', app: 'de', dir: 'ltr' },
  { code: 'ja', hreflang: 'ja', name: '日本語', app: 'ja', dir: 'ltr' },
] as const;
export type LocaleCode = (typeof LOCALES)[number]['code'];

/**
 * Boş adres "Yakında" rozeti gösterir. Play yayında (2026-11-19); App Store adresi onaydan sonra girilecek.
 */
export const STORE = {
  appStore: 'https://apps.apple.com/app/id6828913929',
  play: 'https://play.google.com/store/apps/details?id=com.marketalertapp',
};

/** Arama motoru doğrulama kodları (Yandex Webmaster, Bing Webmaster Tools). Boşken etiket basılmaz. */
export const VERIFY = { yandex: '', bing: '' };

/** Google Analytics 4 ölçüm kimliği (G-XXXXXXXXXX). Boşken Analytics ve çerez bandı yüklenmez. */
export const GA_ID = 'G-8QXDNRJWRG';

/** Önizleme ve ekranın piksel yoğunluğuna göre seçilecek net görsel adresleri. */
export const shotSources = (src: string) => ({
  preview: src.replace('.webp', '.preview.webp'),
  src: src.replace('.webp', '.sharp-full.webp'),
  srcset: ['360', '720', 'full'].map(size => `${src.replace('.webp', `.sharp-${size}.webp`)} ${size === 'full' ? (src.includes('/rsi/') ? 1170 : 1080) : size}w`).join(', '),
});

/** Yasal belgeler bu sitede: /xx/legal/privacy/ ve /xx/legal/terms/. */
export const legalUrl = (doc: 'privacy' | 'terms', code: string) => `/${code}/legal/${doc}/`;

/** Hesap silme talepleri için e-posta (Google Play zorunluluğu). Boşken "uygulamaya erişemiyorsan" bölümü gizlenir. */
export const SUPPORT_EMAIL = '';
