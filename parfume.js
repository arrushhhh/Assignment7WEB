// Assignment 7 — parfume.js (jQuery version)
// Включает: Task 0–9 (поиск, автодополнение, подсветка, прогресс-бар,
// счётчики, спиннеры, тосты, copy-to-clipboard, lazy-loading) + твой функционал.

// ===== Task 0: jQuery ready =====
$(function () {
  console.log('jQuery is ready!');

  // Твой исходный функционал (адаптирован, оставлен как есть)
  initFormsValidation();
  initAccordion();
  initModal();
  initBgChanger();
  initDateTime();

  initThemeToggle();
  initThumbnails();
  initRatingStars();
  initKeyboardNav();
  initShop();
  enhanceContactForm();
  initSoundButton();

  // New — Assignment 7:
  initScrollProgressBar();       // Part 2 — progress bar
  initAnimatedCounters();        // Part 2 — number counter
  initSpinnerOnSubmit();         // Part 2 — spinner disable/enable
  initToasts();                  // Part 3 — toast notifications
  initCopyButtons();             // Part 3 — copy to clipboard + tooltip
  initLazyLoading();             // Part 3 — image lazy-loading

  // Part 1 — search feature set
  initRealtimeSearch();          // live filter + highlight
  initAutocomplete();            // suggestions dropdown
});

/* ========== Part 2: Scroll progress bar ========== */
function initScrollProgressBar(){
  const $bar = $('#scrollProgress');
  const onScroll = () => {
    const h = $(document).height() - $(window).height();
    const sc = $(window).scrollTop();
    const p = Math.max(0, Math.min(1, sc / (h || 1)));
    $bar.css('width', (p * 100) + '%');
  };
  $(window).on('scroll resize', onScroll);
  onScroll();
}

/* ========== Part 2: Animated number counter ========== */
function initAnimatedCounters(){
  const $counters = $('.counter');
  if(!$counters.length) return;

  const animate = ($el) => {
    const target = Number($el.data('target')) || 0;
    const duration = 1200;
    const startTime = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - startTime) / duration);
      const val = Math.floor(p * target);
      $el.text(val.toLocaleString());
      if(p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Запуск при появлении в области видимости
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({isIntersecting, target}) => {
      if(isIntersecting){
        animate($(target));
        observer.unobserve(target);
      }
    });
  }, { threshold: 0.3 });

  $counters.each((_, el) => observer.observe(el));
}

/* ========== Part 2: Loading spinner on submit ========== */
function initSpinnerOnSubmit(){
  const addSpinner = ($btn) => {
    $btn.data('orig', $btn.html());
    $btn.prop('disabled', true)
        .html(`<span class="spinner-inline"></span>Please wait…`);
  };
  const removeSpinner = ($btn) => {
    const orig = $btn.data('orig');
    $btn.prop('disabled', false).html(orig || 'Submit');
  };

  // Contact form
  $('#contactForm').on('submit', function(e){
    const $btn = $('#contactSubmit');
    addSpinner($btn);
    setTimeout(() => removeSpinner($btn), 900);
  });

  // Newsletter
  $('#newsletterForm').on('submit', function(e){
    const $btn = $('#newsletterSubmit');
    addSpinner($btn);
    setTimeout(() => removeSpinner($btn), 900);
  });

  // Modal form
  $('#popupForm').on('submit', function(e){
    const $btn = $('#popupSubmit');
    addSpinner($btn);
    setTimeout(() => removeSpinner($btn), 900);
  });
}

/* ========== Part 3: Toasts ========== */
let showToast;
function initToasts(){
  const $wrap = $('#toastContainer');
  showToast = function(message, type='success'){
    const id = 't' + Math.random().toString(36).slice(2);
    const $toast = $(`
      <div class="toast align-items-center text-bg-${type} border-0" id="${id}" role="status" aria-live="polite" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body">${message}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      </div>
    `);
    $wrap.append($toast);
    const t = new bootstrap.Toast($toast[0], { delay: 2000 });
    t.show();
    $toast.on('hidden.bs.toast', () => $toast.remove());
  };

  // Примеры: клики по основным кнопкам
  $('#addToCartBtn').on('click', () => showToast('Item added to cart'));
  $('#wishlistBtn').on('click', () => showToast('Added to wishlist', 'primary'));
}

/* ========== Part 3: Copy to clipboard ========== */
function initCopyButtons(){
  // кнопка "Copy Link" + общие copy-btn
  $('[data-copy], .copy-btn').on('click', function(){
    // приоритет: data-copy (селектор к input), потом data-copy-text (строка)
    const sel = $(this).data('copy');
    const txt = $(this).data('copy-text');
    let value = '';
    if(sel){
      const el = document.querySelector(sel);
      value = el ? (el.value || el.textContent || '') : '';
    }else if(typeof txt === 'string'){
      value = txt;
    }
    if(!value) return;

    navigator.clipboard.writeText(value).then(() => {
      const $btn = $(this);
      const orig = $btn.html();
      $btn.html('✔ Copied').prop('disabled', true);
      showToast && showToast('Copied to clipboard!', 'success');
      setTimeout(() => { $btn.html(orig).prop('disabled', false); }, 1200);
    }).catch(() => {
      showToast && showToast('Copy failed', 'danger');
    });
  });
}

/* ========== Part 3: Lazy loading images (jQuery + IntersectionObserver) ========== */
function initLazyLoading(){
  const $lazy = $('img.lazy');
  if(!$lazy.length) return;

  const loadImg = (el) => {
    const $el = $(el);
    const src = $el.attr('data-src');
    if(src){
      $el.attr('src', src);
      $el.on('load', () => $el.addClass('loaded'));
      $el.removeAttr('data-src');
    }
  };

  if('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(({isIntersecting, target}) => {
        if(isIntersecting){
          loadImg(target);
          io.unobserve(target);
        }
      });
    }, { rootMargin: '100px' });
    $lazy.each((_, el) => io.observe(el));
  }else{
    // Fallback: load on scroll
    const onScroll = () => {
      $lazy.each((_, el) => {
        const rect = el.getBoundingClientRect();
        if(rect.top < window.innerHeight + 120) loadImg(el);
      });
    };
    $(window).on('scroll resize', onScroll);
    onScroll();
  }
}

/* ========== Part 1: Real-time Search + Highlight ========== */
function initRealtimeSearch(){
  const $input = $('#globalSearch');
  if(!$input.length) return;

  // текстовые узлы для подсветки: ограничим основным контентом
  const $scope = $('#main');

  const clearHighlights = () => {
    $scope.find('span.search-highlight').each(function(){
      const $span = $(this);
      $span.replaceWith($span.text());
    });
  };

  const highlight = (term) => {
    if(!term) return;
    const regex = new RegExp(`(${escapeRegExp(term)})`,'gi');

    // подсветим в параграфах/заголовках/либонных текстовых блоках
    $scope.find('p, h1, h2, h3, h4, li, figcaption, .card-body, .description').each(function(){
      const $el = $(this);
      // избегаем повторной подсветки
      if($el.find('.search-highlight').length) return;

      const html = $el.html();
      const newHtml = html.replace(regex, '<span class="search-highlight">$1</span>');
      if(newHtml !== html) $el.html(newHtml);
    });
  };

  // live filter (пример: фильтруем карточки suggestions и shop grid)
  const liveFilter = (term) => {
    const t = term.toLowerCase();
    $('#suggestions .card, #productsGrid .shop-card').each(function(){
      const text = $(this).text().toLowerCase();
      $(this).closest('.card, .col-12, .col-sm-6, .col-md-4').toggle(text.includes(t));
    });
  };

  $input.on('input keyup', function(){
    const term = $(this).val().trim();
    clearHighlights();
    if(term){
      highlight(term);
      liveFilter(term);
    }else{
      // показать всё
      $('#suggestions .card, #productsGrid .shop-card').closest('.card, .col-12, .col-sm-6, .col-md-4').show();
    }
  });

  function escapeRegExp(str){ return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
}

/* ========== Part 1: Autocomplete Search Suggestions ========== */
function initAutocomplete(){
  const $input = $('#globalSearch');
  const $list = $('#autocompleteList');
  if(!$input.length || !$list.length) return;

  // Простейший источник: собираем названия из карточек/секций
  const pool = new Set();
  $('.cards h3, .product-details h1, .gallery figcaption, .card-body p, .section-title').each(function(){
    const t = $(this).text().trim();
    if(t.length >= 3) pool.add(t);
  });

  const all = Array.from(pool);

  const render = (items) => {
    if(!items.length){ $list.hide().empty(); return; }
    $list.html(items.map(i => `<div class="autocomplete-item" role="option">${i}</div>`).join('')).show();
  };

  $input.on('input', function(){
    const q = $(this).val().trim().toLowerCase();
    if(q.length < 2){ $list.hide().empty(); return; }
    const out = all.filter(t => t.toLowerCase().includes(q)).slice(0, 8);
    render(out);
  });

  $list.on('click', '.autocomplete-item', function(){
    const text = $(this).text();
    $input.val(text).trigger('input');
    $list.hide().empty();
  });

  $(document).on('click', (e) => {
    if(!$(e.target).closest('#autocompleteList, #globalSearch').length) $list.hide().empty();
  });
}

/* ===================== Below: твой исходный функционал (адаптировано) ===================== */

// Day/Night
function initThemeToggle(){
  const $btn = $('#themeToggle');
  const $html = $(document.documentElement);
  if(!$btn.length) return;

  const setMode = (mode) => {
    $html.attr('data-theme', mode);
    $btn.text(mode === 'dark' ? 'Dark mode' : 'Light mode');
    $btn.attr('aria-pressed', mode === 'dark');
    localStorage.setItem('theme', mode);
  };

  setMode(localStorage.getItem('theme') || 'light');
  $btn.on('click', () => {
    const current = $html.attr('data-theme') || 'light';
    setMode(current === 'light' ? 'dark' : 'light');
  });
}

// Thumbs swap
function initThumbnails(){
  const $mainImg = $('.product-image img').first();
  if(!$mainImg.length) return;
  $('.thumb').on('click', function(){
    const full = $(this).data('full');
    if(full) $mainImg.attr('src', full);
  });
}

// Rating stars
function initRatingStars(){
  const $stars = $('.rating-stars .star');
  const $label = $('#ratingLabel');
  if(!$stars.length || !$label.length) return;

  const setRating = (n) => {
    $stars.each(function(){
      $(this).toggleClass('active', Number($(this).data('value')) <= n);
    });
    $label.text(`Your rating: ${n}/5`);
  };
  $stars.on('click', function(){ setRating(Number($(this).data('value'))); });
}

// Keyboard nav
function initKeyboardNav(){
  const $items = $('.navbar .nav-link');
  if(!$items.length) return;

  $(document).on('keydown', function(e){
    if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const idx = $items.index($(document.activeElement));
    if(idx === -1) return;
    e.preventDefault();
    const next = e.key === 'ArrowRight' ? (idx + 1) % $items.length : (idx - 1 + $items.length) % $items.length;
    $items.eq(next).focus();
  });
}

// Shop rendering (оставлено из твоего кода)
function initShop(){
  const $grid = $('#productsGrid');
  const $catSel = $('#categorySelect');
  const $priceMax = $('#priceMax');
  const $filterBtn = $('#filterBtn');
  const $resetBtn = $('#resetBtn');
  if(!$grid.length) return;

  const products = [
    { id:1, title:'Camellia Firming Ampoule', category:'serum',    price:6500,  img:'round.png' },
    { id:2, title:'Birch Juice Cream',        category:'cream',    price:8200,  img:'c1.png'    },
    { id:3, title:'Lagom Foam Cleanser',      category:'cleanser', price:5200,  img:'laag.png'  },
    { id:4, title:'Axis-Y Artichoke Ampoule', category:'serum',    price:9900,  img:'qq.png'    },
    { id:5, title:'Hydra Cleanser',           category:'cleanser', price:4700,  img:'face2.png' },
    { id:6, title:'Glow Repair Cream',        category:'cream',    price:9100,  img:'face3.png' },
  ];

  function render(list){
    $grid.empty();
    list.forEach(p => {
      $grid.append(`
        <div class="col-12 col-sm-6 col-md-4">
          <div class="shop-card h-100">
            <img src="${p.img}" alt="${p.title}">
            <h5 class="mt-2 mb-1">${p.title}</h5>
            <div class="text-muted small">Category: ${p.category}</div>
            <div class="fw-bold mt-1">${p.price.toLocaleString()} ₸</div>
            <button class="btn btn-outline-dark btn-sm mt-2 addBtn" data-id="${p.id}">Add to cart</button>
          </div>
        </div>
      `);
    });

    // звук + тост
    $grid.find('.addBtn').on('click', function(){
      playClickSound();
      showToast && showToast('Item added to cart');
    });
  }

  function applyFilter(){
    const category = $catSel.val();
    const max = Number($priceMax.val()) || Infinity;
    let out = products.filter(p => p.price <= max).map(p => ({...p}));
    switch(category){
      case 'serum':
      case 'cleanser':
      case 'cream':
        out = out.filter(p => p.category === category);
        break;
      case 'all':
      default:
        break;
    }
    render(out);
  }

  $filterBtn.on('click', applyFilter);
  $resetBtn.on('click', () => { $catSel.val('all'); $priceMax.val(10000); render(products); });

  render(products);
}

// Contact form + callback
function enhanceContactForm(){
  const $form = $('#contactForm');
  if(!$form.length) return;

  const $status = $('<p class="mt-2 text-success" aria-live="polite"></p>');
  $form.append($status);

  $form.on('submit', function(e){
    e.preventDefault();
    $status.text('Sending...');
    const data = {
      name: $('#name').val().trim(),
      email: $('#email').val().trim(),
      msg: $('#msg').val().trim(),
    };
    fakePost('/api/contact', data, (ok) => {
      $status.text(ok ? 'Thanks! Your message was sent successfully.' : 'Something went wrong. Please try again.');
      if(ok) this.reset();
    });
  });

  function fakePost(url, payload, cb){ setTimeout(() => cb(true), 600); }
}

// WebAudio
function initSoundButton(){
  $('#soundBtn').on('click', playClickSound);
  $('#addToCartBtn').on('click', playClickSound);
}
function playClickSound(){
  try{
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 700;
    gain.gain.value = 0.0001;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.12);
    osc.stop(ctx.currentTime + 0.13);
  }catch(e){ console.warn('Audio not available', e); }
}

/* ===== Your validation, accordion, modal, bg, date-time (из твоего кода, слегка jQuery-адапт) ===== */
function initFormsValidation() {
  const $contactForm = $('#contactForm');
  if ($contactForm.length) {
    $contactForm.on('submit', (e) => {
      const $name = $contactForm.find('#name');
      const $email = $contactForm.find('#email');
      const $msg = $contactForm.find('#msg');
      let ok = true;
      ok = requireField($name[0]) && ok;
      ok = validateEmail($email[0]) && ok;
      ok = requireField($msg[0]) && ok;
      if (!ok) e.preventDefault();
    });

    ['#name', '#email', '#msg'].forEach(sel => {
      const $el = $contactForm.find(sel);
      if (!$el.length) return;
      $el.on('input', () => clearInvalid($el[0]));
      $el.on('blur', () => {
        if ($el.attr('id') === 'email') validateEmail($el[0]); else requireField($el[0]);
      });
    });
  }

  const $newsletterForm = $('#newsletterForm');
  if ($newsletterForm.length) {
    const $email = $newsletterForm.find('#newsletter-email');
    $newsletterForm.on('submit', (e) => {
      const ok = validateEmail($email[0]);
      if (!ok) e.preventDefault();
    });
    $email.on('input', () => clearInvalid($email[0]));
    $email.on('blur', () => validateEmail($email[0]));
  }

  const $popupForm = $('#popupForm');
  if ($popupForm.length) {
    const $email = $popupForm.find('#popup-email');
    $popupForm.on('submit', (e) => {
      const ok = validateEmail($email[0]);
      if (!ok) e.preventDefault();
    });
    $email.on('input', () => clearInvalid($email[0]));
    $email.on('blur', () => validateEmail($email[0]));
  }

  function requireField(input) {
    if (!input) return true;
    const v = input.value.trim();
    if (!v) return setInvalid(input, 'This field is required.');
    return setValid(input);
  }
  function validateEmail(input) {
    if (!input) return true;
    const v = input.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.toLowerCase());
    if (!v) return setInvalid(input, 'Email is required.');
    if (!ok) return setInvalid(input, 'Enter a valid email.');
    return setValid(input);
  }
  function setInvalid(input, msg) {
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    let fb = findFeedback(input);
    if (fb) fb.textContent = msg;
    return false;
  }
  function setValid(input) {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    let fb = findFeedback(input);
    if (fb) fb.textContent = '';
    return true;
  }
  function clearInvalid(input) {
    input.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    let fb = findFeedback(input);
    if (fb) fb.textContent = '';
  }
  function findFeedback(input) {
    let sib = input.nextElementSibling;
    while (sib) {
      if (sib.classList?.contains('invalid-feedback')) return sib;
      sib = sib.nextElementSibling;
    }
    const fb = document.createElement('div');
    fb.className = 'invalid-feedback';
    fb.style.display = 'block';
    input.insertAdjacentElement('afterend', fb);
    return fb;
  }
}

function initAccordion() {
  const $container = $('.product-details-tabs');
  if (!$container.length) return;

  const $items = $container.find('.tab');
  $items.each(function(idx){
    const $tab = $(this);
    const $header = $tab.find('h2').first();
    const $panel = $tab.find('p, div, article, section').first();
    if(!$header.length || !$panel.length) return;

    const panelId = $panel.attr('id') || `tab-panel-${idx}-${randId()}`;
    $panel.attr('id', panelId);
    $header.attr({ role:'button', tabindex:'0', 'aria-controls':panelId, 'aria-expanded':'false' });

    $panel.attr({ role:'region', 'aria-hidden':'true' })
          .css({ overflow:'hidden', maxHeight:'0', transition:'max-height 250ms ease' });

    const toggle = () => {
      const open = $header.attr('aria-expanded') === 'true';
      if (open) {
        $header.attr('aria-expanded','false');
        $panel.attr('aria-hidden','true').css('maxHeight','0');
      } else {
        $items.each(function(){
          const $h = $(this).find('h2').first();
          const $p = $(this).find('p, div, article, section').first();
          $h.attr('aria-expanded','false');
          $p.attr('aria-hidden','true').css('maxHeight','0');
        });
        $header.attr('aria-expanded','true');
        $panel.attr('aria-hidden','false').css('maxHeight', $panel[0].scrollHeight + 'px');
      }
    };

    $header.on('click', toggle);
    $header.on('keydown', (e) => {
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); }
    });
  });

  function randId(){ try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(36); } catch { return Math.floor(Math.random()*1e9).toString(36); } }
}

function initModal() {
  $('[data-open-modal]').on('click', function(){
    const sel = $(this).data('open-modal');
    const $modal = $(sel);
    if($modal.length) openModal($modal[0]);
  });

  $('.modal-backdrop-custom').each(function(){
    const $modal = $(this);
    const $overlay = $modal.find('.modal__overlay');
    const $close = $modal.find('[data-close-modal]');
    $overlay.on('click', () => closeModal($modal[0]));
    $close.on('click', () => closeModal($modal[0]));
  });

  $(document).on('keydown', (e) => {
    if (e.key === 'Escape') {
      $('.modal-backdrop-custom[aria-hidden="false"]').each(function(){ closeModal(this); });
    }
  });

  function openModal(modal) {
    modal.style.display = 'block';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modal.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, fill: 'forwards' });
  }
  function closeModal(modal) {
    const anim = modal.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
    anim.addEventListener('finish', () => {
      modal.style.display = 'none';
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    });
  }
}

function initBgChanger() {
  const $btn = $('#colorBtn');
  if (!$btn.length) return;
  const palette = ['#ffffff', '#f7f7f7', '#f0f4ff', '#fff7e6', '#f3e8ff', '#e8f5e9'];
  let i = 0;
  $btn.on('click', () => {
    i = (i + 1) % palette.length;
    $('body').css({ transition:'background-color 200ms ease', backgroundColor: palette[i] });
  });
}

function initDateTime() {
  const $box = $('#dateTime');
  if (!$box.length) return;
  const update = () => {
    const now = new Date();
    const dateStr = now.toLocaleString('en-EN', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: false
    });
    $box.text(dateStr);
  };
  update();
  setInterval(update, 1000);
}


