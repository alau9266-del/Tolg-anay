/* YAKI MAKI: shop settings.
   Everything here is SAMPLE data. Replace it with the real values before launch. */
window.CONFIG = {
  currency: '₸',          // shown after every price
  deliveryFee: 990,       // SAMPLE delivery price
  promoCodes: {},         // e.g. { YAKI10: 10 } = 10% off. Empty: every code is rejected.
  demo: true,             // true: orders are only saved on the phone (no server yet)
  defaultLang: null,      // null: ask on first launch ('kk' | 'ru' | 'en')
  splashMs: 3400,         // how long the running mascot shows
  newYear: true,          // New Year look: falling snow, snow caps, garland. Set false after the holidays.

  // Pickup: the shop's one address (map point is approximate: the middle of Nursaya, move it to the exact building)
  pickup: {
    address: { kk: 'Атырау, Нұрсая ш/а, 47', ru: 'Атырау, мкр. Нурсая, 47', en: 'Atyrau, Nursaya 47' },
    hours: '10:00–23:00',  // SAMPLE opening hours
    readyMin: 20,          // "ready in about N minutes"
    lat: 47.1123, lng: 51.8600
  },
  // Map of Atyrau: the street data is in data/atyrau.json (from OpenStreetMap)
  map: { lat: 47.1060, lng: 51.9120, zoom: 14, bounds: [[47.03, 51.78], [47.18, 52.02]],
    // Used only if data/atyrau.json is missing. Fine for testing; for a busy launch use a paid map provider.
    tiles: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png' }
};
