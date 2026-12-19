/* YAKI MAKI: shop settings.
   Everything here is SAMPLE data. Replace it with the real values before launch. */
window.CONFIG = {
  currency: '₸',          // shown after every price
  deliveryFee: 990,       // SAMPLE delivery price
  promoCodes: {},         // e.g. { YAKI10: 10 } = 10% off. Empty: every code is rejected.
  demo: true,             // true: orders are only saved on the phone (no server yet)
  defaultLang: null,      // null: ask on first launch ('kk' | 'ru' | 'en')
  splashMs: 3400,         // how long the running mascot shows
  newYear: true           // New Year look: falling snow, snow caps, garland. Set false after the holidays.
};
