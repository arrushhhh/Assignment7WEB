// glowperfume.js — Assignment 7 + counters
$(function () {
  // Originals
  initAccordion();
  initBgChanger();
  initThemeToggle();

  // A7
  initScrollProgressBar();
  initLazyLoading();
  initToasts();
  initCopyButtons();
  initRealtimeSearch();
  initAutocomplete();
  initNewsletterSpinner();
  initFilterMenu();

  // New: stats counters
  initStatCounters();
});

/* ===== Scroll progress ===== */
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

/* ===== Lazy loading ===== */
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
        if(isIntersecting){ loadImg(target); io.unobserve(target); }
      });
    }, { rootMargin: '120px' });
    $lazy.each((_, el) => io.observe(el));
  }else{
    const onScroll = () => {
      $lazy.each((_, el) => {
        const rect = el.getBoundingClientRect();
        if(rect.top < window.innerHeight + 140) loadImg(el);
      });
    };
    $(window).on('scroll resize', onScroll);
    onScroll();
  }
}

/* ===== Toasts ===== */
let showToast;
function initToasts(){
  const $wrap = $('#toastContainer');
  showToast = function(message, type='success'){
    const $t = $(`<div class="toast ${type}" role="status" aria-live="polite">${message}</div>`);
    $wrap.append($t);
    setTimeout(() => { $t.fadeOut(250, () => $t.remove()); }, 1800);
  };
}

/* ===== Copy to clipboard ===== */
function initCopyButtons(){
  $('#copyLinkBtn, [data-copy], [data-copy-text]').on('click', function(){
    const sel = $(this).data('copy');
    const txt = $(this).data('copy-text');
    let value = '';
    if(sel){
      const el = document.querySelector(sel);
      value = el ? (el.value || el.textContent || '') : '';
    }else if(typeof txt === 'string'){ value = txt; }
    if(!value) return;

    navigator.clipboard.writeText(value).then(() => {
      const $btn = $(this);
      const orig = $btn.html();
      $btn.html('✔ Copied').prop('disabled', true);
      showToast && showToast('Copied to clipboard!', 'success');
      setTimeout(() => { $btn.html(orig).prop('disabled', false); }, 1200);
    }).catch(() => showToast && showToast('Copy failed', 'danger'));
  });
}

/* ===== Live search + highlight ===== */
function initRealtimeSearch(){
  const $input = $('#globalSearch');
  if(!$input.length) return;

  const $scope = $('main');

  const clearHighlights = () => {
    $scope.find('span.search-highlight').each(function(){
      const $span = $(this);
      $span.replaceWith($span.text());
    });
  };
  const highlight = (term) => {
    if(!term) return;
    const re = new RegExp(`(${escapeRegExp(term)})`, 'gi');
    $scope.find('h1,h2,h3,p,.price,.tag,.muted').each(function(){
      const $el = $(this);
      const html = $el.html();
      const marked = html.replace(re, '<span class="search-highlight">$1</span>');
      if(marked !== html) $el.html(marked);
    });
  };
  const liveFilter = (term) => {
    const t = term.toLowerCase();
    $('#productGrid .card').each(function(){
      const text = $(this).text().toLowerCase();
      $(this).toggle(text.includes(t));
    });
  };

  $input.on('input keyup', function(){
    const term = $(this).val().trim();
    clearHighlights();
    if(term){ highlight(term); liveFilter(term); }
    else { $('#productGrid .card').show(); }
  });

  function escapeRegExp(str){ return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
}

/* ===== Autocomplete ===== */
function initAutocomplete(){
  const $input = $('#globalSearch');
  const $list  = $('#autocompleteList');
  if(!$input.length || !$list.length) return;

  const pool = new Set();
  $('#productGrid .card h3').each(function(){ const t = $(this).text().trim(); if(t.length>=3) pool.add(t); });
  $('#brandPool a').each(function(){ const t = $(this).text().trim(); if(t.length>=2) pool.add(t); });
  const all = Array.from(pool);

  const render = (items) => {
    if(!items.length){ $list.hide().empty(); return; }
    $list.html(items.map(i => `<div class="autocomplete-item" role="option" tabindex="0">${i}</div>`).join('')).show();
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
  $list.on('keydown', '.autocomplete-item', function(e){
    if(e.key === 'Enter'){ e.preventDefault(); $(this).trigger('click'); }
  });
  $(document).on('click', (e) => {
    if(!$(e.target).closest('#autocompleteList, #globalSearch').length) $list.hide().empty();
  });
}

/* ===== Spinner on newsletter submit ===== */
function initNewsletterSpinner(){
  const $form = $('#newsletterForm');
  if(!$form.length) return;

  const $email = $('#newsletterEmail');
  const $btn = $('#newsletterSubmit');
  const $fb  = $form.find('.invalid-feedback');
  const validateEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v||'').toLowerCase());

  $email.on('input', () => $fb.text(''));

  $form.on('submit', function(e){
    e.preventDefault();
    const v = ($email.val() || '').trim();
    if(!validateEmail(v)){
      $fb.text('Enter a valid email.');
      showToast && showToast('Enter a valid email.', 'danger');
      return;
    }
    const orig = $btn.html();
    $btn.data('orig', orig).prop('disabled', true).html(`<span class="spinner-inline"></span>Please wait…`);

    setTimeout(() => {
      $btn.prop('disabled', false).html($btn.data('orig'));
      $form[0].reset();
      $fb.text('');
      showToast && showToast('Subscribed successfully!', 'success');
    }, 900);
  });
}

/* ===== Category filter menu ===== */
function initFilterMenu(){
  $('.filter-panel a[data-filter]').on('click', function(e){
    e.preventDefault();
    const t = $(this).data('filter'); // women | men | sale
    $('#productGrid .card').each(function(){
      const isSale = $(this).data('sale') === 1 || $(this).data('sale') === '1';
      const gender = (($(this).data('gender')||'')+'').toLowerCase();
      let show = true;
      if(t === 'women') show = gender === 'women';
      else if(t === 'men') show = gender === 'men';
      else if(t === 'sale') show = !!isSale;
      $(this).toggle(show);
    });
  });
}

/* ===== NEW: Stat counters (run once on view) ===== */
function initStatCounters(){
  const $counts = $('.stats .count');
  if(!$counts.length) return;

  const format = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const animate = (el) => {
    const $el = $(el);
    const target = Number($el.data('count') || 0);
    const dur = 1200; // ms
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      const val = Math.round(target * (0.2 + 0.8 * p)); // лёгкая ease-in
      $el.text(format(Math.min(val, target)));
      if(p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if(e.isIntersecting){
          animate(e.target);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.3 });
    $counts.each((_, el) => io.observe(el));
  }else{
    // fallback: просто запустить
    $counts.each((_, el) => animate(el));
  }
}

/* ================== Originals from your page ================== */
function initAccordion() {
  document.querySelectorAll('.accordion').forEach(root => {
    const items = root.querySelectorAll('.accordion-item');
    items.forEach((item, i) => {
      const head = item.querySelector('.accordion-header');
      const panel = item.querySelector('.accordion-panel');
      if (!head || !panel) return;

      const pid = panel.id || `acc-panel-${i}-${randId()}`;
      panel.id = pid;
      head.setAttribute('role', 'button');
      head.setAttribute('tabindex', '0');
      head.setAttribute('aria-controls', pid);
      head.setAttribute('aria-expanded', 'false');
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-hidden', 'true');
      panel.style.maxHeight = '0';

      const toggle = () => {
        const isOpen = head.getAttribute('aria-expanded') === 'true';
        items.forEach(it => {
          const h = it.querySelector('.accordion-header');
          const p = it.querySelector('.accordion-panel');
          if (!h || !p) return;
          h.setAttribute('aria-expanded', 'false');
          p.setAttribute('aria-hidden', 'true');
          p.style.maxHeight = '0';
        });
        if (!isOpen) {
          head.setAttribute('aria-expanded', 'true');
          panel.setAttribute('aria-hidden', 'false');
          panel.style.maxHeight = panel.scrollHeight + 'px';
        }
      };

      head.addEventListener('click', toggle);
      head.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
    });
  });

  function randId() {
    try { return crypto.getRandomValues(new Uint32Array(1))[0].toString(36); }
    catch { return Math.floor(Math.random() * 1e9).toString(36); }
  }
}

function initBgChanger() {
  const btn = document.getElementById('colorBtn');
  if (!btn) return;
  const colors = ['#ffffff', '#f7f7f7', '#eef7ff', '#fff7e6', '#f3e8ff', '#e8f5e9'];
  let i = 0;
  btn.addEventListener('click', () => {
    i = (i + 1) % colors.length;
    document.body.style.transition = 'background-color 200ms ease';
    document.body.style.backgroundColor = colors[i];
  });
}

function initThemeToggle(){
  const btn = document.getElementById('themeToggle');
  if(!btn) return;
  const html = document.documentElement;
  const setMode = (mode) => {
    html.setAttribute('data-theme', mode);
    btn.textContent = mode === 'dark' ? 'Dark mode' : 'Light mode';
    btn.setAttribute('aria-pressed', mode === 'dark');
    localStorage.setItem('theme', mode);
  };
  setMode(localStorage.getItem('theme') || 'light');
  btn.addEventListener('click', () => {
    const current = html.getAttribute('data-theme') || 'light';
    setMode(current === 'light' ? 'dark' : 'light');
  });
}

