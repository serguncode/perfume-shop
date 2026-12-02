/* ============================================================
   NOIR — script.js
   Каталог (данные + рендер + фильтры), корзина с localStorage,
   slide-in drawer, checkout-валидация, reveal, page-fade.
   Three-флакон вынесен в three-bottle.js (ES-модуль).
   ============================================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     ДАННЫЕ КАТАЛОГА
     Правится здесь: добавить товар = новый объект в массиве.
     gender: women | men | unisex
     family: amber | wood | floral  (семейство)
     img / fb: реальные фото Unsplash (fb — запасной реальный id)
     ============================================================ */
  var U = 'https://images.unsplash.com/photo-';
  var Q = '?w=1200&q=80&auto=format&fit=crop';

  // g — галерея из 3 реальных photo-id (главное + две миниатюры)
  var PRODUCTS = [
    {
      id: 'cendre', name: 'Cendre', brand: 'Noir', gender: 'unisex', family: 'amber',
      price: 240, vol: '100 ml', num: 'N° 01',
      notes: 'Ладан, мирра, амбра, бензоин',
      top: 'Ладан, розовый перец, шафран',
      heart: 'Мирра, фиалка, сухой кедр',
      base: 'Амбра, бензоин, ваниль',
      desc: 'Ладан, мирра, бензоин, капля амбры. Дым холодный, почти без сладости.',
      story: 'Началось с костра в Оверни ноябрьским вечером: дым въелся в куртки и выветрился через три дня. Формулу переписывали 23 раза, амброксан заменили на натуральный абсолю амбра.',
      g: ['1541643600914-78b084683601', '1585386959984-a4155224a1ad', '1550684848-fac1c5b4e853']
    },
    {
      id: 'vetiver', name: 'Vétiver Noir', brand: 'Noir', gender: 'men', family: 'wood',
      price: 230, vol: '100 ml', num: 'N° 02',
      notes: 'Бергамот, ветивер, кедр, пачули',
      top: 'Бергамот, грейпфрут, лайм',
      heart: 'Ветивер, кипарис, ирис',
      base: 'Кедр, пачули, мускус',
      desc: 'Ветивер, кедр, бергамот. Мокрые корни, земля, холодная цедра. Совсем без сахара.',
      story: 'Гаитянский ветивер моем и сушим сами, иначе тянет сырой землёй. На одну базу ушло восемь месяцев.',
      g: ['1592945403244-b3fbafd7f539', '1547887538-e3a2f32cb1cc', '1532187863486-abf9dbad1b69']
    },
    {
      id: 'iris', name: 'Iris Cendrée', brand: 'Noir Privé', gender: 'women', family: 'floral',
      price: 260, vol: '100 ml', num: 'N° 03',
      notes: 'Альдегиды, ирис, жасмин, замша',
      top: 'Альдегиды, мандарин, бергамот',
      heart: 'Ирис, жасмин, фиалка',
      base: 'Замша, мускус, кедр',
      desc: 'Ирис, замша, холодный камень. Альдегиды дают искру на старте, дальше всё стихает.',
      story: 'Корни ириса из Кастеля держат три года, прежде чем отдать масло. Самый долгий и дорогой материал в нашей палитре.',
      g: ['1615634260167-c8cdede054de', '1590736969955-71cc94901144', '1596462502278-27bfdc403348']
    },
    {
      id: 'oud', name: 'Oud Fumé', brand: 'Noir Privé', gender: 'unisex', family: 'wood',
      price: 310, vol: '100 ml', num: 'N° 04',
      notes: 'Шафран, уд, роза, кожа',
      top: 'Шафран, кардамон, кумин',
      heart: 'Уд, роза дамасская, ладан',
      base: 'Смола, кожа, ветивер',
      desc: 'Уд, кожа, одна роза, которую приглушила смола. Без восточного базара. Слышно только вблизи.',
      story: 'Ассамский уд настаиваем шесть недель и кладём ровно 4% — больше не нужно. Розу из Испарты льём в два приёма, иначе получится варенье.',
      g: ['1585386959984-a4155224a1ad', '1541643600914-78b084683601', '1519681393784-d120267933ba']
    },
    {
      id: 'ambre', name: 'Ambre Nocturne', brand: 'Noir Atelier', gender: 'women', family: 'amber',
      price: 250, vol: '100 ml', num: 'N° 05',
      notes: 'Лаванда, амбра, ваниль, сандал',
      top: 'Лаванда, ладан, пачули',
      heart: 'Амбра, ваниль, карамель',
      base: 'Бензоин, пачули, сандал',
      desc: 'Амбра, лаванда, сандал, ваниль. Тёплый, восковой, без липкой сладости. Самый мягкий из шести.',
      story: 'Серую амбру держали с сандалом четыре месяца — так ушла лишняя сладость и появилась глубина.',
      g: ['1547887538-e3a2f32cb1cc', '1592945403244-b3fbafd7f539', '1550684848-fac1c5b4e853']
    },
    {
      id: 'neroli', name: 'Néroli Secret', brand: 'Noir Atelier', gender: 'women', family: 'floral',
      price: 270, vol: '100 ml', num: 'N° 06',
      notes: 'Нероли, флердоранж, тубероза, мускус',
      top: 'Нероли, петитгрейн, лайм',
      heart: 'Флердоранж, тубероза, жасмин',
      base: 'Белый мускус, сандал, амбра',
      desc: 'Нероли, флердоранж, тубероза, белый мускус. Горчит апельсиновой коркой. Держится часов восемь.',
      story: 'Марокканский нероли дистиллируем при 92°C. На градус выше — и он становится мыльным.',
      g: ['1590736969955-71cc94901144', '1615634260167-c8cdede054de', '1596462502278-27bfdc403348']
    }
  ];

  // Приводим галерею к pole формату с параметрами размера
  PRODUCTS.forEach(function (p) {
    p.img = U + p.g[0] + Q;
    p.fb = U + p.g[1] + Q;
    p.gallery = p.g.map(function (id, i) { return U + id + (i === 0 ? Q : '?w=600&q=80&auto=format&fit=crop'); });
    p.galleryFb = p.g.map(function (id, i) { return U + p.g[(i + 1) % p.g.length] + (i === 0 ? Q : '?w=600&q=80&auto=format&fit=crop'); });
  });

  var FAMILY_RU = { amber: 'Амбровый', wood: 'Древесный', floral: 'Цветочный' };

  function byId(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }
  function eur(n) { return '€ ' + n.toLocaleString('ru-RU'); }

  /* ============================================================
     КОРЗИНА + localStorage
     Хранилище: { "cendre": 2, "oud": 1 } — id -> количество.
     ============================================================ */
  var LS_KEY = 'noir.cart.v1';

  function getCart() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      var obj = raw ? JSON.parse(raw) : {};
      // чистим от удалённых товаров и мусора
      var clean = {};
      Object.keys(obj).forEach(function (id) {
        if (byId(id) && obj[id] > 0) clean[id] = Math.min(obj[id] | 0, 99);
      });
      return clean;
    } catch (e) { return {}; }
  }

  function saveCart(cart) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(cart)); } catch (e) {}
    renderAll();
  }

  function addToCart(id, qty) {
    var cart = getCart();
    cart[id] = Math.min((cart[id] || 0) + (qty || 1), 99);
    saveCart(cart);
    bumpBadge();
  }

  function setQty(id, qty) {
    var cart = getCart();
    if (qty <= 0) delete cart[id];
    else cart[id] = Math.min(qty, 99);
    saveCart(cart);
  }

  function removeFromCart(id) { setQty(id, 0); }
  function clearCart() { saveCart({}); }

  function cartCount() {
    var c = getCart(), n = 0;
    Object.keys(c).forEach(function (k) { n += c[k]; });
    return n;
  }
  function cartTotal() {
    var c = getCart(), sum = 0;
    Object.keys(c).forEach(function (k) {
      var p = byId(k);
      if (p) sum += p.price * c[k];
    });
    return sum;
  }

  function bumpBadge() {
    var btn = document.getElementById('cartBtn');
    if (!btn || reduce) return;
    btn.classList.remove('bump');
    void btn.offsetWidth;   // перезапуск анимации
    btn.classList.add('bump');
  }

  /* ---------- Рендер счётчика и drawer ---------- */
  function renderAll() {
    var badge = document.getElementById('cartBadge');
    if (badge) {
      var n = cartCount();
      badge.textContent = n > 9 ? '9+' : n;
      badge.classList.toggle('is-empty', n === 0);
    }
    renderDrawer();
    renderCheckoutSummary();
  }

  function renderDrawer() {
    var body = document.getElementById('drawerBody');
    var foot = document.getElementById('drawerFoot');
    if (!body || !foot) return;

    var cart = getCart();
    var ids = Object.keys(cart);

    if (!ids.length) {
      body.innerHTML =
        '<div class="drawer-empty">' +
        '<p class="cap">Корзина пуста</p>' +
        '<p style="margin-top:14px">Ничего не добавлено.</p>' +
        '<a class="btn btn-sm" href="catalog.html">Смотреть ароматы</a>' +
        '</div>';
      foot.innerHTML = '';
      return;
    }

    var html = '';
    ids.forEach(function (id) {
      var p = byId(id);
      if (!p) return;
      html +=
        '<div class="ci" data-id="' + id + '">' +
          '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
          '<div>' +
            '<div class="ci-name">' + p.name + '</div>' +
            '<div class="ci-brand">' + p.brand + ' · ' + p.vol + '</div>' +
            '<div class="ci-price">' + eur(p.price) + '</div>' +
          '</div>' +
          '<div class="ci-right">' +
            '<div class="qty">' +
              '<button type="button" data-act="dec" aria-label="Меньше">−</button>' +
              '<span>' + cart[id] + '</span>' +
              '<button type="button" data-act="inc" aria-label="Больше">+</button>' +
            '</div>' +
            '<button type="button" class="ci-del" data-act="del">Удалить</button>' +
          '</div>' +
        '</div>';
    });
    body.innerHTML = html;

    var total = cartTotal();
    foot.innerHTML =
      '<div class="sum-row"><span>Товары (' + cartCount() + ')</span><span>' + eur(total) + '</span></div>' +
      '<div class="sum-row"><span>Доставка по Европе</span><span>€ 0</span></div>' +
      '<div class="sum-row total"><span>Итого</span><span>' + eur(total) + '</span></div>' +
        '<a class="btn" href="checkout.html">Оформить</a>';
  }

  /* ---------- Клик по drawer: +/−/удалить ---------- */
  function initDrawerEvents() {
    var body = document.getElementById('drawerBody');
    if (!body) return;
    body.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var row = btn.closest('.ci');
      if (!row) return;
      var id = row.getAttribute('data-id');
      var act = btn.getAttribute('data-act');
      var cur = getCart()[id] || 0;
      if (act === 'inc') setQty(id, cur + 1);
      if (act === 'dec') setQty(id, cur - 1);
      if (act === 'del') removeFromCart(id);
    });
  }

  /* ---------- Открытие/закрытие drawer ---------- */
  function initDrawer() {
    var drawer = document.getElementById('cartDrawer');
    var backdrop = document.getElementById('backdrop');
    var openBtn = document.getElementById('cartBtn');
    var closeBtn = document.getElementById('drawerClose');
    if (!drawer || !backdrop) return;

    function open() {
      drawer.classList.add('open');
      backdrop.classList.add('show');
      document.body.classList.add('no-scroll');
    }
    function close() {
      drawer.classList.remove('open');
      backdrop.classList.remove('show');
      document.body.classList.remove('no-scroll');
    }
    if (openBtn) openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    // Открытие по клику на «В корзину» — drawer появляется сам
    document.addEventListener('noir:added', open);
  }

  /* ============================================================
     РЕНДЕР КАРТОЧЕК (используется на index / catalog / aroma)
     ============================================================ */
  function cardHTML(p) {
    return '' +
      '<article class="card stagger" data-id="' + p.id + '" ' +
        'data-gender="' + p.gender + '" data-brand="' + p.brand + '" ' +
        'data-price="' + p.price + '" data-family="' + p.family + '">' +
        '<a class="card-media" href="aroma.html?id=' + p.id + '" aria-label="' + p.name + '">' +
          '<img src="' + p.img + '" data-fallback="' + p.fb + '" alt="Флакон Noir ' + p.name + '" loading="lazy">' +
          '<span class="card-tag">' + p.num + ' · ' + FAMILY_RU[p.family] + '</span>' +
          '<div class="card-notes"><b>Ноты</b> · ' + p.notes + '</div>' +
        '</a>' +
        '<div class="card-body">' +
          '<div class="card-brand">' + p.brand + '</div>' +
          '<h3 class="card-name"><a href="aroma.html?id=' + p.id + '">' + p.name + '</a></h3>' +
          '<div class="card-row">' +
            '<span class="card-price">' + eur(p.price) + '</span>' +
            '<span class="card-vol">' + p.vol + '</span>' +
          '</div>' +
          '<div class="card-actions">' +
            '<button type="button" class="btn-cart" data-add="' + p.id + '">В корзину</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function mountCards(el, list) {
    if (!el) return;
    el.innerHTML = list.map(cardHTML).join('');
    // Если у контейнера есть .reveal — видимостью управляет IntersectionObserver,
    // иначе включаем сразу (иначе .stagger остались бы невидимыми).
    if (!el.classList.contains('reveal')) el.classList.add('is-visible');
    bindAddButtons(el);
    initImageFallback(el);
  }

  /* ---------- Обработчики «В корзину» ---------- */
  function bindAddButtons(scope) {
    scope.querySelectorAll('[data-add]').forEach(function (btn) {
      if (btn.dataset.bound === '1') return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        addToCart(btn.getAttribute('data-add'), 1);
        btn.classList.add('added');
        btn.textContent = 'Добавлено ✓';
        setTimeout(function () {
          btn.classList.remove('added');
          btn.textContent = 'В корзину';
        }, 1400);
        document.dispatchEvent(new CustomEvent('noir:added'));
      });
    });
  }

  /* ============================================================
     ФИЛЬТРЫ КАТАЛОГА (пол / бренд / цена / сортировка)
     ============================================================ */
  function initCatalog() {
    var grid = document.getElementById('catalogGrid');
    if (!grid) return;

    mountCards(grid, PRODUCTS);

    var state = { gender: 'all', brand: 'all', maxPrice: 400, sort: 'default' };
    var chips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter="gender"]'));
    var brandSel = document.getElementById('brandFilter');
    var priceRange = document.getElementById('priceRange');
    var priceVal = document.getElementById('priceVal');
    var sortSel = document.getElementById('sortSelect');
    var countEl = document.getElementById('filterCount');
    var emptyEl = document.getElementById('emptyState');
    var resetBtn = document.getElementById('resetFilters');

    function paintRange() {
      if (!priceRange) return;
      var min = +priceRange.min, max = +priceRange.max;
      var pct = ((+priceRange.value - min) / (max - min)) * 100;
      priceRange.style.setProperty('--fill', pct + '%');
      if (priceVal) priceVal.textContent = 'до ' + eur(+priceRange.value);
    }

    function apply() {
      var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));

      // 1) сортировка — меняем порядок узлов
      var sorted = cards.slice();
      if (state.sort === 'asc') sorted.sort(function (a, b) { return +a.dataset.price - +b.dataset.price; });
      if (state.sort === 'desc') sorted.sort(function (a, b) { return +b.dataset.price - +a.dataset.price; });
      sorted.forEach(function (c) { grid.appendChild(c); });

      // 2) фильтры с плавным fade
      var shown = 0;
      cards.forEach(function (card) {
        var ok =
          (state.gender === 'all' || card.dataset.gender === state.gender) &&
          (state.brand === 'all' || card.dataset.brand === state.brand) &&
          (+card.dataset.price <= state.maxPrice);

        if (ok) shown++;

        if (ok && card.classList.contains('is-hidden')) {
          card.classList.remove('is-hidden');
          card.classList.add('fading');
          requestAnimationFrame(function () {
            requestAnimationFrame(function () { card.classList.remove('fading'); });
          });
        } else if (!ok && !card.classList.contains('is-hidden')) {
          card.classList.add('fading');
          setTimeout(function () { card.classList.add('is-hidden'); }, reduce ? 0 : 360);
        }
      });

      if (countEl) countEl.textContent = (shown < 10 ? '0' + shown : shown) + ' COMPOSITIONS';
      if (emptyEl) emptyEl.hidden = shown !== 0;
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        chip.classList.add('is-active');
        state.gender = chip.getAttribute('data-value');
        apply();
      });
    });

    if (brandSel) brandSel.addEventListener('change', function () {
      state.brand = brandSel.value; apply();
    });
    if (priceRange) priceRange.addEventListener('input', function () {
      state.maxPrice = +priceRange.value; paintRange(); apply();
    });
    if (sortSel) sortSel.addEventListener('change', function () {
      state.sort = sortSel.value; apply();
    });
    if (resetBtn) resetBtn.addEventListener('click', function () {
      state = { gender: 'all', brand: 'all', maxPrice: +priceRange.max, sort: 'default' };
      chips.forEach(function (c) { c.classList.toggle('is-active', c.dataset.value === 'all'); });
      brandSel.value = 'all';
      priceRange.value = priceRange.max;
      sortSel.value = 'default';
      paintRange();
      apply();
    });

    paintRange();
  }

  /* ============================================================
     СТРАНИЦА ТОВАРА: количество + «В корзину» + похожие
     ============================================================ */
  /* ---------- Страница товара: заполнение из ?id= ---------- */
  function fillAromaPage() {
    var nameEl = document.getElementById('pName');
    if (!nameEl) return;
    var id = (new URLSearchParams(location.search).get('id') || 'cendre').toLowerCase();
    var p = byId(id) || PRODUCTS[0];

    var famEn = { amber: 'Ambre', wood: 'Bois', floral: 'Floral' };
    var set = function (sel, val) { var el = document.querySelector(sel); if (el) el.textContent = val; };

    set('#pNum', p.num + ' / 06 · ' + famEn[p.family]);
    nameEl.textContent = p.name;
    set('#pFam', FAMILY_RU[p.family] + ' · ' + p.brand);
    set('#pDesc', p.desc);
    set('#pTop', p.top);
    set('#pHeart', p.heart);
    set('#pBase', p.base);
    set('#pPrice', eur(p.price));
    set('#pVol', 'Extrait · ' + p.vol + ' · партия 200');
    set('#pStory', p.story);
    set('#pCap', p.name.toUpperCase() + ' · EXTRAIT DE PARFUM · ' + p.vol.toUpperCase() + ' · 2024');
    document.title = p.name + ' — Noir';

    // Главное фото + миниатюры из галереи товара
    var main = document.getElementById('pdpMain');
    if (main) {
      main.src = p.gallery[0];
      main.setAttribute('data-fallback', p.galleryFb[0]);
      main.alt = 'Флакон Noir ' + p.name;
      main.dataset.fbApplied = '';
    }
    var thumbs = document.querySelectorAll('#pdpThumbs img');
    thumbs.forEach(function (t, i) {
      if (!p.gallery[i]) return;
      t.src = p.gallery[i];
      t.setAttribute('data-fallback', p.galleryFb[i]);
      t.dataset.fbApplied = '';
    });

    // Кнопка «В корзину» должна добавлять именно этот товар
    var addBtn = document.getElementById('pdpAdd');
    if (addBtn) addBtn.setAttribute('data-id', p.id);

    // Спецификация: пол и шлейф зависят от товара
    var genderRu = { women: 'Женский', men: 'Мужский', unisex: 'Унисекс' };
    var specEls = document.querySelectorAll('#pSpecs li span:last-child');
    if (specEls.length >= 6) {
      specEls[1].textContent = p.vol;
      specEls[4].textContent = genderRu[p.gender];
    }
  }

  function initPDP() {
    var qtyVal = document.getElementById('qtyVal');
    if (!qtyVal) return;

    fillAromaPage();

    var qty = 1;
    function paint() { qtyVal.textContent = qty; }

    var minus = document.getElementById('qtyMinus');
    var plus = document.getElementById('qtyPlus');
    if (minus) minus.addEventListener('click', function () { qty = Math.max(1, qty - 1); paint(); });
    if (plus) plus.addEventListener('click', function () { qty = Math.min(99, qty + 1); paint(); });

    var addBtn = document.getElementById('pdpAdd');
    var note = document.getElementById('pdpNote');
    if (addBtn) addBtn.addEventListener('click', function () {
      var id = addBtn.getAttribute('data-id') || 'cendre';
      addToCart(id, qty);
      if (note) { note.style.color = 'var(--ok)'; note.textContent = 'Добавлено в корзину: ' + qty + ' × ' + eur(byId(id).price); }
      document.dispatchEvent(new CustomEvent('noir:added'));
    });

    // Миниатюры меняют главное фото
    var main = document.getElementById('pdpMain');
    var thumbs = document.querySelectorAll('.pdp-thumbs img');
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () {
        if (main) { main.src = t.src; main.dataset.fallback = t.getAttribute('data-fallback') || main.dataset.fallback; }
      });
    });
  }

  function initRelated() {
    var el = document.getElementById('relatedGrid');
    if (!el) return;
    var current = new URLSearchParams(location.search).get('id');
    var list = PRODUCTS.filter(function (p) { return p.id !== current; }).slice(0, 3);
    mountCards(el, list);
  }

  function initFeatured() {
    var el = document.getElementById('featuredGrid');
    if (el) mountCards(el, PRODUCTS.slice(0, 3));
  }

  /* ============================================================
     CHECKOUT: сводка + валидация + экран «Спасибо»
     ============================================================ */
  var RE = {
    email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
    phone: /^\+?[\d\s()-]{10,18}$/,
    zip: /^\d{4,6}$/,
    card: /^\d{13,19}$/,
    exp: /^(0[1-9]|1[0-2])\/\d{2}$/
  };

  function renderCheckoutSummary() {
    var items = document.getElementById('coItems');
    if (!items) return;
    var cart = getCart();
    var ids = Object.keys(cart);
    if (!ids.length) {
      items.innerHTML = '<li style="color:var(--ink-3);padding:14px 0">Корзина пуста — <a class="link" href="catalog.html">добавьте аромат</a>.</li>';
    } else {
      items.innerHTML = ids.map(function (id) {
        var p = byId(id);
        if (!p) return '';
        return '<li class="co-item">' +
          '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy">' +
          '<div><div class="co-item-name">' + p.name + '</div>' +
          '<div class="co-item-qty">' + p.brand + ' · ' + cart[id] + ' × ' + eur(p.price) + '</div></div>' +
          '<span class="co-item-sum">' + eur(p.price * cart[id]) + '</span>' +
        '</li>';
      }).join('');
    }
    var sub = document.getElementById('coSub');
    var tot = document.getElementById('coTotal');
    if (sub) sub.textContent = eur(cartTotal());
    if (tot) tot.textContent = eur(cartTotal());
  }

  function initCheckout() {
    var form = document.getElementById('checkoutForm');
    if (!form) return;

    var payWrap = document.getElementById('payMethods');
    var cardFields = document.getElementById('cardFields');

    // Переключатели оплаты: подсветка выбранной карточки
    if (payWrap) {
      payWrap.addEventListener('change', function () {
        payWrap.querySelectorAll('.pay').forEach(function (l) {
          l.classList.toggle('sel', l.querySelector('input').checked);
        });
        var method = (form.querySelector('[name=pay]:checked') || {}).value;
        if (cardFields) cardFields.hidden = method !== 'card';
      });
    }

    // Формат номера карты: группы по 4 цифры
    var cardIn = form.querySelector('[name=card]');
    if (cardIn) cardIn.addEventListener('input', function () {
      var digits = cardIn.value.replace(/\D/g, '').slice(0, 19);
      cardIn.value = digits.replace(/(.{4})/g, '$1 ').trim();
    });
    var expIn = form.querySelector('[name=exp]');
    if (expIn) expIn.addEventListener('input', function () {
      var d = expIn.value.replace(/\D/g, '').slice(0, 4);
      expIn.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
    });

    function fail(fieldId, errId, msg) {
      var f = document.getElementById(fieldId);
      var e = document.getElementById(errId);
      if (f) f.classList.add('invalid');
      if (e) e.textContent = msg;
      return false;
    }
    function pass(fieldId, errId) {
      var f = document.getElementById(fieldId);
      var e = document.getElementById(errId);
      if (f) f.classList.remove('invalid');
      if (e) e.textContent = '';
      return true;
    }

    function validate() {
      var ok = true;
      var v = function (n) { return (form.querySelector('[name=' + n + ']') || {}).value || ''; };

      ok = v('name').trim().length >= 2 ? pass('fldName', 'errName') : fail('fldName', 'errName', 'Укажите имя и фамилию');

      var phone = v('phone').replace(/\s/g, '');
      if (!RE.phone.test(phone)) ok = fail('fldPhone', 'errPhone', 'Телефон — минимум 10 цифр') && ok;
      else pass('fldPhone', 'errPhone');

      if (!RE.email.test(v('email').trim())) ok = fail('fldEmail', 'errEmail', 'Некорректная почта') && ok;
      else pass('fldEmail', 'errEmail');

      if (v('address').trim().length < 6) ok = fail('fldAddress', 'errAddress', 'Укажите улицу и дом') && ok;
      else pass('fldAddress', 'errAddress');

      if (v('city').trim().length < 2) ok = fail('fldCity', 'errCity', 'Укажите город') && ok;
      else pass('fldCity', 'errCity');

      if (!RE.zip.test(v('zip').trim())) ok = fail('fldZip', 'errZip', 'Индекс — 4–6 цифр') && ok;
      else pass('fldZip', 'errZip');

      var method = (form.querySelector('[name=pay]:checked') || {}).value;
      if (method === 'card') {
        if (!RE.card.test(v('card').replace(/\s/g, ''))) ok = fail('fldCard', 'errCard', 'Номер карты — 13–19 цифр') && ok;
        else pass('fldCard', 'errCard');
        if (!RE.exp.test(v('exp'))) ok = fail('fldExp', 'errExp', 'Срок в формате MM/YY') && ok;
        else pass('fldExp', 'errExp');
      }
      return ok;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = document.getElementById('coStatus');

      if (!cartCount()) {
        if (status) { status.style.color = 'var(--danger)'; status.textContent = 'Корзина пуста — сначала добавьте аромат.'; }
        return;
      }
      if (!validate()) {
        if (status) { status.style.color = 'var(--danger)'; status.textContent = 'Проверьте выделенные поля.'; }
        var bad = form.querySelector('.fld.invalid input, .fld.invalid textarea');
        if (bad) bad.focus();
        return;
      }

      // Имитация обработки платежа
      var btn = document.getElementById('coSubmit');
      if (btn) { btn.disabled = true; btn.textContent = 'Обработка…'; }
      if (status) { status.style.color = 'var(--ink-3)'; status.textContent = 'Проводим платёж…'; }

      setTimeout(function () {
        var email = (form.querySelector('[name=email]') || {}).value || '';
        var no = 'NR-' + Date.now().toString(36).toUpperCase().slice(-6);
        clearCart();

        document.getElementById('coForm').hidden = true;
        document.getElementById('coThanks').hidden = false;
        document.getElementById('orderNo').textContent = no;
        document.getElementById('orderEmail').textContent = email;
        // Все шаги оформления — выполненные
        document.querySelectorAll('.co-step').forEach(function (s) {
          s.classList.add('done');
          s.classList.remove('now');
        });
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }, 1100);
    });
  }

  /* ============================================================
     ПОЯВЛЕНИЕ СЕКЦИЙ — IntersectionObserver
     .reveal / .reveal-lines получают .is-visible при входе в
     вьюпорт; CSS делает fade-up (opacity 0→1, translateY 24→0,
     600ms) и stagger 80ms для .stagger-детей. Unobserve —
     чтобы анимация не повторялась при обратной прокрутке.
     ============================================================ */
  function initReveal() {
    var targets = document.querySelectorAll('.reveal, .reveal-lines');
    if (!targets.length) return;

    if (reduce || !('IntersectionObserver' in window)) {
      targets.forEach(function (t) { t.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ============================================================
     HERO: скролл докручивает 3D-банку на 360°, затем она уходит
     за текст (.is-behind) и медленно крутится на фоне.

     Геометрия: .hero = текст (sticky) + банка (sticky, 100vh) +
     спейсер (100vh). Прогресс p = scrollY / (heroH - viewportH).
     Угол = p * 2π через lerp (плавное догоняние без рывков).
     Модель даёт three-bottle.js: window.bottleModel.
     Если 3D не поднялось — банка CSS-запаска, её крутим transform.
     ============================================================ */
  function initHeroScroll() {
    var hero = document.getElementById('hero');
    var bottleEl = document.getElementById('heroBottle');
    var word = document.getElementById('heroWord');
    var rule = document.getElementById('heroRule');
    var ruleLabel = document.getElementById('heroRuleLabel');
    var hint = document.getElementById('heroHint');
    if (!hero || !bottleEl) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var TAU = Math.PI * 2;
    var target = 0;      // прогресс, которого хочет скролл (0..1)
    var current = 0;     // lerp-значение, плавно догоняет target
    var behind = false;  // банка уже ушла за текст
    var raf = 0;

    function readTarget() {
      var travel = hero.offsetHeight - window.innerHeight;
      target = travel > 0 ? Math.min(Math.max(window.scrollY / travel, 0), 1) : 0;
    }

    function tick() {
      raf = requestAnimationFrame(tick);

      // lerp: 0.08 — плавно, но отзывчиво; при reduce — мгновенно
      current += reduce ? 1 : (target - current) * 0.08;
      if (Math.abs(target - current) < 0.0005) current = target;

      var model = window.bottleModel;   // Three.js-объект или undefined

      if (behind) {
        // Докрутили: медленное фоновое вращение (или стояка при reduce)
        if (model && !reduce) model.rotation.y += 0.0022;
        if (!model && !reduce) {
          bottleEl.style.setProperty('--spin', (parseFloat(bottleEl.dataset.spin || 0) + 0.13) % 360 + 'deg');
        }
      } else {
        // Скролл докручивает ровно 360°
        if (model) model.rotation.y = current * TAU;
        if (!model) {
          bottleEl.dataset.spin = (current * 360).toFixed(2);
          bottleEl.style.setProperty('--spin', (current * 360).toFixed(2) + 'deg');
        }
      }

      // Волосатая линия растягивается вместе с докруткой
      if (rule) rule.style.transform = 'scaleX(' + current.toFixed(3) + ')';
      if (ruleLabel) ruleLabel.classList.toggle('show', current > 0.85);

      // Слово «Noir» проявляется следом
      if (word) {
        var w = Math.min(Math.max(current, 0), 1);
        word.style.opacity = (w * 0.85).toFixed(3);
        word.style.transform = 'scale(' + (0.92 + w * 0.08).toFixed(3) + ')';
      }

      if (hint) hint.classList.toggle('hide', current > 0.03);

      // Порог ухода за текст: с небольшим гистерезисом,
      // чтобы на границе класс не мигал
      if (!behind && current >= 0.995) {
        behind = true;
        bottleEl.classList.add('is-behind');
        hero.classList.add('hero--behind');
      } else if (behind && target < 0.96) {
        behind = false;
        bottleEl.classList.remove('is-behind');
        hero.classList.remove('hero--behind');
        if (model) model.rotation.y = current * TAU;
      }
    }

    function onScroll() {
      readTarget();
      if (!raf) tick();
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', readTarget);
    readTarget();
    current = target;           // при перезагрузке в середине — сразу на место
    tick();
  }

  /* ============================================================
     ШАПКА: glass при скролле + мобильное меню
     ============================================================ */
  function initHeader() {
    var head = document.getElementById('siteHead');
    if (head) {
      var onScroll = function () { head.classList.toggle('solid', window.scrollY > 30); };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
    var toggle = document.getElementById('navToggle');
    var menu = document.getElementById('mobileMenu');
    if (toggle && menu) {
      toggle.addEventListener('click', function () {
        var open = menu.classList.toggle('open');
        toggle.classList.toggle('open', open);
      });
      menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          menu.classList.remove('open');
          toggle.classList.remove('open');
        });
      });
    }
  }

  /* ============================================================
     ПОДПИСКА (главная) — без реальной отправки
     ============================================================ */
  function initSubscribe() {
    var form = document.getElementById('subForm');
    if (!form) return;
    var input = document.getElementById('subEmail');
    var note = document.getElementById('subNote');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = (input.value || '').trim();
      if (!RE.email.test(v)) {
        note.style.color = 'var(--danger)';
        note.textContent = 'Введите корректный e-mail.';
        return;
      }
      note.style.color = 'var(--ok)';
      note.textContent = 'Записали. Одно письмо — когда выйдет партия.';
      input.value = '';
    });
  }

  /* ============================================================
     ФОРМА КОНТАКТОВ — валидация без отправки
     ============================================================ */
  function initContactForm() {
    var form = document.getElementById('contactForm');
    if (!form) return;

    var nameIn = form.querySelector('[name=name]');
    var mailIn = form.querySelector('[name=email]');
    var msgIn = form.querySelector('[name=message]');
    var status = document.getElementById('formStatus');

    function setErr(fieldId, errId, msg) {
      var f = document.getElementById(fieldId);
      var e = document.getElementById(errId);
      if (f) f.classList.toggle('invalid', !!msg);
      if (e) e.textContent = msg || '';
    }

    function validate() {
      var ok = true;
      if (!nameIn.value.trim()) { setErr('fldName', 'errName', 'Укажите имя'); ok = false; }
      else setErr('fldName', 'errName', '');

      if (!RE.email.test(mailIn.value.trim())) { setErr('fldEmail', 'errEmail', 'Некорректная почта'); ok = false; }
      else setErr('fldEmail', 'errEmail', '');

      if (msgIn.value.trim().length < 10) { setErr('fldMsg', 'errMsg', 'Минимум 10 символов'); ok = false; }
      else setErr('fldMsg', 'errMsg', '');
      return ok;
    }

    [nameIn, mailIn, msgIn].forEach(function (inp) {
      inp.addEventListener('blur', validate);
      inp.addEventListener('input', function () {
        var f = inp.closest('.fld');
        if (f && f.classList.contains('invalid')) validate();
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        status.style.color = 'var(--danger)';
        status.textContent = 'Проверьте поля формы.';
        return;
      }
      status.style.color = 'var(--ok)';
      status.textContent = 'Спасибо — ответим на ' + mailIn.value.trim() + ' в течение дня.';
      form.reset();
    });
  }

  /* ============================================================
     FADE-ПЕРЕХОД МЕЖДУ СТРАНИЦАМИ (300ms)
     ============================================================ */
  function initPageFade() {
    if (reduce) return;
    document.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a') : null;
      if (!link) return;
      var href = link.getAttribute('href') || '';
      if (!/^[^:?#]*\.html(\?.*)?$/.test(href) || /^https?:/.test(href)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      e.preventDefault();
      document.body.classList.add('page-fading');
      setTimeout(function () { window.location.href = href; }, 280);
    });
  }

  /* ============================================================
     ФОЛБЭК ФОТО: не грузится один реальный photo-id — ставим
     другой реальный Unsplash photo-id из data-fallback (не заглушку).
     ============================================================ */
  function initImageFallback(scope) {
    (scope || document).querySelectorAll('img[data-fallback]').forEach(function (im) {
      im.addEventListener('error', function () {
        if (im.dataset.fbApplied === '1') return;
        im.dataset.fbApplied = '1';
        im.src = im.getAttribute('data-fallback');
      }, { once: true });
    });
  }

  /* ---------- Запуск ---------- */
  function boot() {
    renderAll();
    initDrawer();
    initDrawerEvents();
    initCatalog();
    initFeatured();
    initRelated();
    initPDP();
    initCheckout();
    initReveal();
    initHeroScroll();
    initHeader();
    initSubscribe();
    initContactForm();
    initPageFade();
    initImageFallback(document);

    // Синхронизация корзины между вкладками
    window.addEventListener('storage', function (e) {
      if (e.key === LS_KEY) renderAll();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
