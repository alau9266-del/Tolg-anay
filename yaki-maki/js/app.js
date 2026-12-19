/* YAKI MAKI: app logic (plain JavaScript, no build step). */
{
  const C = window.CONFIG, M = window.MENU, L = window.I18N;
  const app = document.getElementById('app');
  const KEY = 'yakimaki.v1';

  // ---------- state ----------
  const S = Object.assign(
    { lang: C.defaultLang, cart: [], fav: [], orders: [], address: '', cat: 'all', q: '', form: {}, promo: null, pay: 'cash' },
    load()
  );
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() {
    try {
      const { lang, cart, fav, orders, address, form, pay } = S;
      localStorage.setItem(KEY, JSON.stringify({ lang, cart, fav, orders, address, form, pay }));
    } catch (e) { /* private mode: keep working without storage */ }
  }

  // ---------- helpers ----------
  const t = (k) => (L[S.lang] || L.ru)[k] ?? k;
  const loc = (o) => (o && (o[S.lang] || o.ru)) || '';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n) => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ') + ' ' + C.currency;
  const item = (id) => M.items.find((x) => x.id === id);
  const addon = (id) => M.addons.find((x) => x.id === id);
  const lineKey = (id, adds) => id + '|' + [...adds].sort().join(',');
  const linePrice = (l) => (item(l.id).price + l.addons.reduce((s, a) => s + addon(a).price, 0)) * l.qty;
  const cartCount = () => S.cart.reduce((s, l) => s + l.qty, 0);
  const subtotal = () => S.cart.reduce((s, l) => s + linePrice(l), 0);
  const discount = () => (S.promo ? Math.round(subtotal() * S.promo.pct / 100) : 0);
  const total = () => subtotal() - discount() + (S.cart.length ? C.deliveryFee : 0);

  const I = {
    pin: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    down: '<svg class="i" style="width:15px;height:15px" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    bag: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    search: '<svg class="i" style="width:19px;height:19px" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    plus: '<svg class="i" style="width:18px;height:18px" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    back: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
    heart: (on) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="${on ? 'fill:#FF4D64;color:#FF4D64' : ''}"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`,
    home: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    menu: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
    user: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    check: '<svg class="i" style="width:14px;height:14px;stroke-width:3" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    trash: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    arrow: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };

  // ---------- routing (plain #name) ----------
  const go = (v) => { if (location.hash === '#' + v) render(); else location.hash = v; };
  const view = () => location.hash.slice(1) || 'home';
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

  // ---------- pieces ----------
  const cartBtn = () => `<button class="glass" data-go="cart" aria-label="${esc(t('cart'))}">${I.bag}${cartCount() ? `<span class="badge" id="cbadge">${cartCount()}</span>` : ''}</button>`;
  const nav = (cur) => `<nav class="nav">${[['home', I.home], ['menu', I.menu], ['fav', I.heart(false)], ['profile', I.user]]
    .map(([v, ic]) => `<button data-go="${v}" class="${cur === v ? 'on' : ''}" aria-label="${esc(t(v))}">${ic}${cur === v ? '' : `<span>${esc(t(v))}</span>`}</button>`).join('')}</nav>`;
  const card = (x) => `<div class="card"><button data-go="item-${x.id}" style="display:block;width:100%;text-align:left" aria-label="${esc(loc(x.name))}">
      <div class="ph"><img src="${x.img}" alt="" loading="lazy"></div>
      <div class="body" style="padding-bottom:4px"><div class="serif nm">${esc(loc(x.name))}</div><div class="muted" style="font-size:12px">${x.pcs} ${esc(t('pcs'))}</div></div></button>
      <div class="between" style="padding:4px 12px 12px"><span class="price">${money(x.price)}</span><button class="plus" data-add="${x.id}" aria-label="${esc(t('addToCart'))}">${I.plus}</button></div></div>`;
  const row = (x, right) => `<div class="li"><button data-go="item-${x.id}" class="row grow" style="text-align:left;gap:14px">
      <div class="ph"><img src="${x.img}" alt="" loading="lazy"></div>
      <div class="grow"><div class="serif" style="font-size:20px;line-height:1.1">${esc(loc(x.name))}</div><div class="muted" style="font-size:12px;margin-top:2px">${esc(loc(x.desc))}</div><div class="price" style="margin-top:6px">${money(x.price)}</div></div></button>${right}</div>`;

  // ---------- views ----------
  const V = {};

  V.lang = () => `<section class="view lang">
      <img class="mascot" src="img/mascot-run.png" alt="YAKI MAKI">
      <h1 class="serif">${esc(S.lang ? t('chooseLang') : L.kk.chooseLang)}</h1>
      <p class="sub">Тілді таңдаңыз · Выберите язык · Choose language</p>
      ${['kk', 'ru', 'en'].map((k) => `<button class="lopt ${S.lang === k ? 'on' : ''}" data-lang="${k}" aria-pressed="${S.lang === k}">
          <span class="code">${k.toUpperCase()}</span><b>${L[k].langName}</b><span class="tick">${S.lang === k ? I.check : ''}</span></button>`).join('')}
      <button class="btn-red shine" data-go="home" ${S.lang ? '' : 'disabled'} style="margin-top:24px">${esc(S.lang ? t('continue') : 'Continue')} ${I.arrow}</button>
    </section>`;

  V.home = () => {
    const q = S.q.trim().toLowerCase();
    const list = M.items.filter((x) => (S.cat === 'all' || x.cat === S.cat) && (!q || (loc(x.name) + ' ' + loc(x.desc)).toLowerCase().includes(q)));
    const chef = M.items.find((x) => x.chef) || M.items[0];
    const [h1, h2, h3] = t('headline');
    return `<section class="view">
      <div class="between">
        <div class="row"><div class="avatar"><img src="img/avatar.jpg" alt=""></div>
          <div><div class="eyebrow">${esc(t('deliverTo'))}</div><button class="addr" data-sheet="address">${esc(S.address || t('pickAddress'))} ${I.down}</button></div></div>
        ${cartBtn()}
      </div>
      <div style="margin-top:18px"><div class="serif silver" style="font-style:italic;font-weight:600;font-size:20px">${esc(t('welcome'))}</div>
        <h1 class="serif headline">${esc(h1)}<br><span class="silver">${esc(h2)}</span> ${esc(h3)}</h1></div>
      <label class="search">${I.search}<input id="q" type="search" value="${esc(S.q)}" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}"></label>
      ${q ? '' : `<button class="hero gborder" data-go="item-${chef.id}"><img src="${chef.img}" alt=""><div class="shade"></div>
        <span class="pill-white shine">${esc(t('chefPick'))}</span>
        <div class="cap"><div><div class="serif" style="font-size:28px;line-height:1">${esc(loc(chef.name))}</div><div style="font-size:13px;margin-top:4px;color:#DADADA">${esc(loc(chef.desc))}</div></div>
        <span class="plus shine" style="width:44px;height:44px" data-add="${chef.id}" role="button" aria-label="${esc(t('addToCart'))}">${I.plus}</span></div></button>`}
      <div class="tabs" role="tablist">${[{ id: 'all', name: null }, ...M.categories].map((c) =>
        `<button class="tab ${S.cat === c.id ? 'on' : ''}" data-cat="${c.id}" role="tab" aria-selected="${S.cat === c.id}">${esc(c.name ? loc(c.name) : t('all'))}</button>`).join('')}</div>
      <div class="between sec"><h2 class="serif" style="font-size:24px;margin:0">${esc(S.cat === 'all' && !q ? t('popular') : (S.cat === 'all' ? t('all') : loc(M.categories.find((c) => c.id === S.cat).name)))}</h2>
        <button class="silver" style="font-size:13px;font-weight:600" data-go="menu">${esc(t('seeAll'))}</button></div>
      ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : `<div class="empty"><b>${esc(t('noResults'))}</b></div>`}
    </section>${nav('home')}`;
  };

  V.menu = () => `<section class="view">
      <div class="topbar"><h1 class="serif">${esc(t('menu'))}</h1>${cartBtn()}</div>
      ${M.categories.map((c) => `<h2 class="serif" style="font-size:24px;margin:18px 0 2px">${esc(loc(c.name))}</h2>
        ${M.items.filter((x) => x.cat === c.id).map((x) => row(x, `<button class="plus" data-add="${x.id}" aria-label="${esc(t('addToCart'))}">${I.plus}</button>`)).join('')}`).join('')}
    </section>${nav('menu')}`;

  V.fav = () => {
    const list = S.fav.map(item).filter(Boolean);
    return `<section class="view"><div class="topbar"><h1 class="serif">${esc(t('fav'))}</h1>${cartBtn()}</div>
      ${list.length ? list.map((x) => row(x, `<button class="plus" data-add="${x.id}" aria-label="${esc(t('addToCart'))}">${I.plus}</button>`)).join('')
        : `<div class="empty"><img src="img/mascot-run.png" alt=""><b>${esc(t('favEmpty'))}</b>${esc(t('favHint'))}</div>`}
    </section>${nav('fav')}`;
  };

  V.profile = () => `<section class="view">
      <div class="topbar"><h1 class="serif">${esc(t('profile'))}</h1>${cartBtn()}</div>
      <div class="profile-head"><div class="avatar"><img src="img/avatar.jpg" alt=""></div>
        <div><div class="serif silver" style="font-size:22px">${esc(t('hello'))}</div><div style="font-weight:600">${esc(S.form.name || t('guest'))}</div></div></div>
      <div class="hair"></div>
      <h2 class="serif" style="font-size:22px;margin:16px 0 0">${esc(t('language'))}</h2>
      <div class="lang-mini">${['kk', 'ru', 'en'].map((k) => `<button class="${S.lang === k ? 'on' : ''}" data-lang="${k}" data-stay="1">${L[k].langName}</button>`).join('')}</div>
      <h2 class="serif" style="font-size:22px;margin:24px 0 4px">${esc(t('myOrders'))}</h2>
      ${S.orders.length ? S.orders.slice().reverse().map((o) => `<div class="order-row between"><div><b>${esc(t('order'))} №${o.n}</b><div class="muted" style="font-size:12px">${esc(new Date(o.at).toLocaleString(S.lang === 'en' ? 'en-GB' : 'ru-RU'))} · ${o.count} ${esc(t('items'))}</div></div><span class="price">${money(o.total)}</span></div>`).join('')
        : `<p class="muted">${esc(t('noOrders'))}</p>`}
    </section>${nav('profile')}`;

  V.item = (id) => {
    const x = item(id); if (!x) return V.home();
    const sel = S.sel && S.sel.id === id ? S.sel : (S.sel = { id, addons: [], qty: 1 });
    const price = (x.price + sel.addons.reduce((s, a) => s + addon(a).price, 0)) * sel.qty;
    const faved = S.fav.includes(id);
    return `<section class="view" style="padding-bottom:calc(var(--bot) + 110px)">
      <div class="pd-photo"><img src="${x.img}" alt="${esc(loc(x.name))}"><div class="shade"></div></div>
      <div class="pd-top"><button class="glass" data-back aria-label="${esc(t('back'))}">${I.back}</button>
        <button class="glass" data-fav="${id}" aria-pressed="${faved}" aria-label="${esc(t('fav'))}">${I.heart(faved)}</button></div>
      <div style="margin-top:-28px;position:relative">
        <div class="silver" style="font-size:11px;letter-spacing:2px;font-weight:700">${esc(loc(M.categories.find((c) => c.id === x.cat).name).toUpperCase())} · ${x.pcs} ${esc(t('pcs').toUpperCase())}</div>
        <h1 class="serif pd-name">${esc(loc(x.name))}</h1>
        <p style="color:#BDBDBD;margin:10px 0 0">${esc(loc(x.desc))}</p>
        <div class="chips">${(x.tags[S.lang] || x.tags.ru).map((g) => `<span class="chip">${esc(g)}</span>`).join('')}</div>
        <div class="hair" style="margin-top:20px"></div>
        <h2 class="serif" style="font-size:22px;margin:14px 0 2px">${esc(t('addons'))}</h2>
        ${M.addons.map((a) => { const on = sel.addons.includes(a.id); return `<button class="addon ${on ? 'on' : ''}" data-addon="${a.id}" role="checkbox" aria-checked="${on}">
          <span class="row" style="gap:12px"><span class="box">${on ? I.check : ''}</span>${esc(loc(a.name))}</span><span class="muted">+${money(a.price)}</span></button>`; }).join('')}
      </div></section>
      <div class="bar"><div class="step"><button data-q="-1" aria-label="-1">−</button><b>${sel.qty}</b><button data-q="1" aria-label="+1">+</button></div>
        <button class="btn-red shine" data-put="${id}"><span>${esc(t('addToCart'))}</span><span>${money(price)}</span></button></div>`;
  };

  V.cart = () => {
    if (!S.cart.length) return `<section class="view"><div class="topbar"><button class="glass" data-back aria-label="${esc(t('back'))}">${I.back}</button><h1 class="serif">${esc(t('cart'))}</h1><span style="width:44px"></span></div>
      <div class="empty"><img src="img/mascot-run.png" alt=""><b>${esc(t('cartEmpty'))}</b>${esc(t('cartEmptyHint'))}</div>
      <button class="btn-red shine" data-go="menu" style="width:100%">${esc(t('toMenu'))} ${I.arrow}</button></section>`;
    return `<section class="view" style="padding-bottom:calc(var(--bot) + 110px)">
      <div class="topbar"><button class="glass" data-back aria-label="${esc(t('back'))}">${I.back}</button><h1 class="serif">${esc(t('cart'))}</h1>
        <button class="glass" data-clear aria-label="${esc(t('clear'))}">${I.trash}</button></div>
      ${S.cart.map((l, i) => { const x = item(l.id); return `<div class="li"><div class="ph"><img src="${x.img}" alt=""></div>
        <div class="grow"><div class="serif" style="font-size:20px;line-height:1.1">${esc(loc(x.name))}</div>
          <div class="muted" style="font-size:12px;margin-top:2px">${x.pcs} ${esc(t('pcs'))}${l.addons.map((a) => ' · ' + esc(loc(addon(a).name))).join('')}</div>
          <div class="price" style="margin-top:6px">${money(linePrice(l))}</div></div>
        <div class="step"><button data-line="${i}" data-d="-1" aria-label="-1">−</button><b>${l.qty}</b><button data-line="${i}" data-d="1" aria-label="+1">+</button></div></div>`; }).join('')}
      <form class="promo" id="promoForm"><input id="promo" placeholder="${esc(t('promo'))}" autocomplete="off" aria-label="${esc(t('promo'))}" value="${esc(S.promo ? S.promo.code : '')}"><button class="silver">${esc(t('apply'))}</button></form>
      <div class="note ${S.promoNote ? S.promoNote[0] : ''}" id="promoNote">${S.promoNote ? esc(t(S.promoNote[1])) : ''}</div>
      ${summary()}
    </section>
    <div class="bar"><button class="btn-red shine" data-go="checkout"><span>${esc(t('checkout'))}</span><span>${money(total())}</span></button></div>`;
  };

  const summary = () => `<div class="sum">
      <div class="between"><span class="muted">${esc(t('subtotal'))}</span><span>${money(subtotal())}</span></div>
      ${discount() ? `<div class="between"><span class="muted">${esc(t('discount'))}</span><span>−${money(discount())}</span></div>` : ''}
      <div class="between"><span class="muted">${esc(t('delivery'))}</span><span>${money(C.deliveryFee)}</span></div>
      <div class="hair" style="margin:8px 0"></div>
      <div class="between"><span class="serif silver" style="font-size:22px">${esc(t('total'))}</span><b class="silver" style="font-size:18px">${money(total())}</b></div></div>`;

  V.checkout = () => {
    if (!S.cart.length) return V.cart();
    const f = S.form, e = S.errors || {};
    const fld = (id, label, attrs, ta) => `<label class="field ${e[id] ? 'err' : ''}"><span>${esc(label)}</span>
      ${ta ? `<textarea id="f_${id}" rows="2" ${attrs}>${esc(f[id] || '')}</textarea>` : `<input id="f_${id}" ${attrs} value="${esc(f[id] || (id === 'address' ? S.address : '') || '')}">`}
      ${e[id] ? `<em>${esc(t(e[id]))}</em>` : ''}</label>`;
    return `<section class="view" style="padding-bottom:calc(var(--bot) + 110px)">
      <div class="topbar"><button class="glass" data-back aria-label="${esc(t('back'))}">${I.back}</button><h1 class="serif">${esc(t('orderDetails'))}</h1><span style="width:44px"></span></div>
      <form id="orderForm" novalidate>
        ${fld('name', t('name'), 'autocomplete="name"')}
        ${fld('phone', t('phone'), 'type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (___) ___-__-__"')}
        ${fld('address', t('address'), `autocomplete="street-address" placeholder="${esc(t('addressPh'))}"`)}
        ${fld('comment', t('comment'), `placeholder="${esc(t('commentPh'))}"`, true)}
        <div class="field"><span>${esc(t('payment'))}</span><div class="seg">
          <button type="button" data-pay="cash" class="${S.pay === 'cash' ? 'on' : ''}" aria-pressed="${S.pay === 'cash'}">${esc(t('cash'))}</button>
          <button type="button" data-pay="card" class="${S.pay === 'card' ? 'on' : ''}" aria-pressed="${S.pay === 'card'}">${esc(t('card'))}</button></div></div>
      </form>
      ${summary()}
    </section>
    <div class="bar"><button class="btn-red shine" data-place><span>${esc(t('placeOrder'))}</span><span>${money(total())}</span></button></div>`;
  };

  V.done = () => {
    const o = S.orders[S.orders.length - 1];
    return `<section class="view done">
      <img src="img/mascot-run.png" alt="" style="animation:bounce .44s ease-in-out infinite">
      <h1 class="serif silver">${esc(t('doneTitle'))}</h1>
      <p style="font-size:17px;margin:0">${esc(t('doneText').replace('{n}', o ? o.n : ''))}</p>
      ${C.demo ? `<p class="muted" style="font-size:13px;max-width:300px;margin:12px auto 0">${esc(t('demoNote'))}</p>` : ''}
      <button class="btn-red shine" data-go="home" style="width:100%;margin-top:30px">${esc(t('backHome'))}</button></section>`;
  };

  // ---------- render ----------
  function render() {
    let v = view();
    if (!S.lang && v !== 'lang') v = 'lang';
    document.documentElement.lang = S.lang || 'ru';
    app.innerHTML = v.startsWith('item-') ? V.item(v.slice(5)) : (V[v] || V.home)();
    const q = document.getElementById('q');
    if (q && S.focusQ) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
  }

  // ---------- actions ----------
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 1600);
  }
  function addToCart(id, adds = [], qty = 1) {
    const k = lineKey(id, adds);
    const l = S.cart.find((x) => lineKey(x.id, x.addons) === k);
    if (l) l.qty += qty; else S.cart.push({ id, addons: [...adds], qty });
    save();
  }
  function bumpBadge() { const b = document.getElementById('cbadge'); if (b) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); } }
  function addressSheet() {
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = `<form class="sheet" id="addrForm"><h2 class="serif" style="font-size:26px;margin:0 0 4px">${esc(t('address'))}</h2>
      <label class="field"><span>${esc(t('addressPh'))}</span><input id="addrInput" autocomplete="street-address" value="${esc(S.address)}"></label>
      <button class="btn-red shine" style="width:100%;margin-top:18px">${esc(t('save'))}</button></form>`;
    document.body.appendChild(bg);
    bg.addEventListener('click', (e) => { if (e.target === bg) bg.remove(); });
    bg.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault(); S.address = bg.querySelector('#addrInput').value.trim(); save(); bg.remove(); render();
    });
    setTimeout(() => bg.querySelector('#addrInput').focus(), 50);
  }
  function readForm() {
    ['name', 'phone', 'address', 'comment'].forEach((k) => { const el = document.getElementById('f_' + k); if (el) S.form[k] = el.value; });
  }
  function placeOrder() {
    readForm();
    const f = S.form, err = {};
    if (!f.name || !f.name.trim()) err.name = 'required';
    const digits = (f.phone || '').replace(/\D/g, '');
    if (!digits) err.phone = 'required'; else if (digits.length < 11) err.phone = 'phoneBad';
    if (!f.address || !f.address.trim()) err.address = 'required';
    S.errors = err;
    if (Object.keys(err).length) { render(); return; }
    const order = {
      n: 1000 + S.orders.length + 1, at: Date.now(), lang: S.lang,
      items: S.cart.map((l) => ({ id: l.id, name: item(l.id).name.ru, addons: l.addons, qty: l.qty, sum: linePrice(l) })),
      count: cartCount(), subtotal: subtotal(), discount: discount(), delivery: C.deliveryFee, total: total(),
      customer: { name: f.name.trim(), phone: f.phone.trim(), address: f.address.trim(), comment: (f.comment || '').trim() }, pay: S.pay
    };
    S.orders.push(order); S.address = order.customer.address;
    sendOrder(order);
    S.cart = []; S.promo = null; S.promoNote = null; S.form.comment = ''; save();
    go('done');
  }
  // Where orders go. Demo: nowhere yet. Later: Telegram bot or your server.
  function sendOrder(order) { if (!C.demo && typeof window.onOrder === 'function') window.onOrder(order); }

  // phone mask: +7 (XXX) XXX-XX-XX
  function maskPhone(el) {
    let d = el.value.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d && !d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
    el.value = d ? '+7' + (p[0] ? ' (' + p[0] : '') + (p[0].length === 3 ? ') ' : '') + p[1] + (p[2] ? '-' + p[2] : '') + (p[3] ? '-' + p[3] : '') : '';
  }

  app.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add],[data-go],[data-lang],[data-cat],[data-fav],[data-addon],[data-q],[data-put],[data-line],[data-clear],[data-back],[data-sheet],[data-pay],[data-place]');
    if (!b) return;
    const d = b.dataset;
    if (d.add) { e.preventDefault(); e.stopPropagation(); addToCart(d.add); render(); bumpBadge(); toast(t('added')); return; }
    if (d.lang) { S.lang = d.lang; save(); render(); return; }
    if (d.cat) { S.cat = d.cat; render(); return; }
    if (d.fav) { S.fav = S.fav.includes(d.fav) ? S.fav.filter((x) => x !== d.fav) : [...S.fav, d.fav]; save(); render(); return; }
    if (d.addon) { const a = S.sel.addons; S.sel.addons = a.includes(d.addon) ? a.filter((x) => x !== d.addon) : [...a, d.addon]; render(); return; }
    if (d.q) { S.sel.qty = Math.max(1, S.sel.qty + +d.q); render(); return; }
    if (d.put) { addToCart(d.put, S.sel.addons, S.sel.qty); S.sel = null; toast(t('added')); history.back(); return; }
    if (d.line) { const l = S.cart[+d.line]; l.qty += +d.d; if (l.qty < 1) S.cart.splice(+d.line, 1); if (!S.cart.length) S.promo = null; save(); render(); return; }
    if (d.clear !== undefined) { S.cart = []; S.promo = null; S.promoNote = null; save(); render(); return; }
    if (d.back !== undefined) { if (history.length > 1) history.back(); else go('home'); return; }
    if (d.sheet) { addressSheet(); return; }
    if (d.pay) { readForm(); S.pay = d.pay; save(); render(); return; }
    if (d.place !== undefined) { placeOrder(); return; }
    if (d.go) { if (d.go === 'checkout') S.errors = null; go(d.go); }
  });
  app.addEventListener('input', (e) => {
    if (e.target.id === 'q') { S.q = e.target.value; S.focusQ = true; render(); S.focusQ = false; }
    if (e.target.id === 'f_phone') maskPhone(e.target);
    if (e.target.id && e.target.id.startsWith('f_')) {
      const k = e.target.id.slice(2); S.form[k] = e.target.value; save();
      if (S.errors && S.errors[k]) { delete S.errors[k]; const f = e.target.closest('.field'); f.classList.remove('err'); f.querySelector('em')?.remove(); }
    }
  });
  app.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.id === 'promoForm') {
      const code = document.getElementById('promo').value.trim().toUpperCase();
      const pct = C.promoCodes[code];
      S.promo = pct ? { code, pct } : null;
      S.promoNote = code ? (pct ? ['ok', 'promoOk'] : ['bad', 'promoBad']) : null;
      render();
    }
  });

  // ---------- start ----------
  const splash = document.getElementById('splash');
  if (S.lang) document.querySelector('.sp-txt').textContent = t('loading');
  if (!S.lang && location.hash !== '#lang') history.replaceState(null, '', '#lang');
  render();
  setTimeout(() => { splash.classList.add('out'); setTimeout(() => splash.remove(), 500); }, C.splashMs);
}
