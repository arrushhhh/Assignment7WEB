// ===== Existing Vanilla JS (kept) =====

// Clock
setInterval(function(){
  var el = document.getElementById("clock");
  if (el) el.textContent = new Date().toLocaleString();
}, 1000);

// Background toggle
var bgBtn = document.getElementById("bgToggle");
if (bgBtn) {
  var colors = ["#fff7f9", "#f0ffff", "#f4f0ff", "#f8f9fa"];
  var i = 0;
  bgBtn.addEventListener("click", function(){
    document.body.style.background = colors[i];
    i = (i + 1) % colors.length;
  });
}

// ===== Theme Light / Dark =====
const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
  });
}

// ===== FAQ accordion =====
var items = document.querySelectorAll(".faq-item");
items.forEach(function(item){
  var q = item.querySelector(".faq-q");
  var a = item.querySelector(".faq-a");
  if (!q || !a) return;
  a.style.maxHeight = "0px";
  q.addEventListener("click", function(){
    var opened = a.style.maxHeight !== "0px";
    document.querySelectorAll(".faq-a").forEach(function(x){ x.style.maxHeight = "0px"; });
    if (!opened) a.style.maxHeight = a.scrollHeight + "px";
  });
});

// ===== Popup =====
var popup = document.getElementById("popup");
var openPopup = document.getElementById("openPopup");
var closePopup = document.getElementById("closePopup");
if (openPopup && popup && closePopup) {
  popup.style.display = "none";
  openPopup.addEventListener("click", function(){
    popup.style.display = "flex";
    popup.classList.add("fade-in");
  });
  closePopup.addEventListener("click", function(){ popup.style.display = "none"; });
  popup.addEventListener("click", function(e){ if (e.target === popup) popup.style.display = "none"; });
}

// ===== Sidebar Sound =====
var audioEl = document.getElementById("uiSound");
var playBtn = document.getElementById("playSound");
if (audioEl && playBtn) {
  playBtn.addEventListener("click", function(){
    audioEl.currentTime = 0;
    audioEl.play();
  });
}

// Play sound when clicking any product card
document.querySelectorAll('.product-card').forEach(function(card){
  card.addEventListener('click', function(){
    if (audioEl) { try { audioEl.currentTime = 0; audioEl.play(); } catch(e){} }
  });
});

// ===== Contact form  =====
var contactForm = document.getElementById("footerForm");
if (contactForm) {
  contactForm.addEventListener("submit", function(e){
    e.preventDefault();
    var email = document.getElementById("email").value.trim();
    var message = document.getElementById("message").value.trim();
    var btn = document.getElementById("submitBtn");
    if (!email.includes("@") || message.length < 5) {
      alert("Please enter a valid email and a longer message.");
      return;
    }
    if (btn) btn.classList.add('loading');
    if (btn) btn.setAttribute('disabled', 'disabled');

    fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, message: message })
    })
    .then(function(r){ return r.json(); })
    .then(function(){
      toast("✅ Message sent successfully!", "success");
      if (audioEl) { audioEl.currentTime = 0; audioEl.play(); }
      contactForm.reset();
    })
    .catch(function(){
      toast("⚠️ Network error. Please try again.", "error");
    })
    .finally(function(){
      if (btn) btn.classList.remove('loading');
      if (btn) btn.removeAttribute('disabled');
    });
  });
}

// ===== Keyboard navigation =====
var navLinks = document.querySelectorAll(".nav-link");
var idx = 0;
document.addEventListener("keydown", function(e){
  if (!navLinks.length) return;
  if (e.key === "ArrowRight") {
    idx = (idx + 1) % navLinks.length;
    navLinks[idx].focus();
  } else if (e.key === "ArrowLeft") {
    idx = (idx - 1 + navLinks.length) % navLinks.length;
    navLinks[idx].focus();
  }
});

// ===== Switch-based category filter  =====
var catBtns = document.querySelectorAll("#categoryBar .btn");
function filterByCategory(cat) {
  var cards = document.querySelectorAll("#productList .col");
  switch (cat) {
    case "foundation":
    case "concealer":
    case "contouring":
    case "blush":
    case "mascara":
    case "highlighter":
    case "palette":
    case "lips":
      cards.forEach(function(c){ c.style.display = (c.dataset.category === cat) ? "" : "none"; });
      break;
    case "all":
    default:
      cards.forEach(function(c){ c.style.display = ""; });
      break;
  }
}
catBtns.forEach(function(b){
  b.addEventListener("click", function(){
    var cat = b.getAttribute("data-category") || "all";
    filterByCategory(cat.toLowerCase());
  });
});

// ===== Star rating  =====
(function(){
  var host = document.getElementById("rating");
  if (!host) return;
  var html = '<h4 class="mb-2">Rate Our Site</h4><div id="stars">';
  for (var i = 0; i < 5; i++) { html += "<i class='bx bxs-star star'></i>"; }
  html += "</div>";
  host.innerHTML = html;

  var stars = host.querySelectorAll(".star");
  stars.forEach(function(s, i){
    s.addEventListener("click", function(){
      stars.forEach(function(x, j){ x.classList.toggle("active", j <= i); });
      if (audioEl) { audioEl.currentTime = 0; audioEl.play(); }
    });
  });
})();

// ===== Arrays + HOF + render dynamic products =====
var sourceProducts = [
  { name: "Glow Foundation", price: 32000, img: "e1.png" },
  { name: "Soft Pinch Blush", price: 27000, img: "rare3.png" },
  { name: "Lunar Highlighter", price: 6500, img: "pp2.png" },
  { name: "Contour Cream", price: 11800, img: "kk.png" }
];
function applyDiscount(list, ruleFn) { return list.map(ruleFn); }
var discounted = applyDiscount(sourceProducts, function(p){
  return { name: p.name, price: Math.round(p.price * 0.9), img: p.img };
});
var dyn = document.getElementById("dynamicProducts");
if (dyn) {
  discounted.forEach(function(p){
    var col = document.createElement("div");
    col.className = "col";
    col.innerHTML =
      '<div class="card h-100 shadow-sm product-card">' +
        '<img src="' + p.img + '" alt="">' +
        '<div class="card-body">' +
          '<span class="badge bg-success mb-2">-10%</span>' +
          '<h6 class="card-title fw-bold">' + p.name + '</h6>' +
          '<p class="fw-bold text-primary">' + p.price + ' tg</p>' +
        '</div>' +
      '</div>';
    dyn.appendChild(col);
  });
}

// ===== Signup =====
var signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", function(e){
    e.preventDefault();
    var em = document.getElementById("suEmail").value.trim();
    var p1 = document.getElementById("suPass").value;
    var p2 = document.getElementById("suPass2").value;
    var ok = em.includes("@") && p1.length >= 8 && p1 === p2;
    if (ok) {
      var okMsg = document.getElementById("signupSuccess");
      if (okMsg) okMsg.classList.remove("d-none");
      if (audioEl) { audioEl.currentTime = 0; audioEl.play(); }
      signupForm.reset();
      toast("🎉 Account created!", "success");
    } else {
      toast("Please check email and password fields.", "error");
    }
  });
}

// ======= jQuery zone: Assignment 7 features =======
$(function () {
  console.log("jQuery is ready!"); // Task 0.2

  // Helper: Toast
  function createToast(msg, type){
    var $zone = $('.toast-zone');
    if (!$zone.length) { $('body').append('<div class="toast-zone"></div>'); $zone = $('.toast-zone'); }
    var cls = type === 'success' ? 'success' : (type === 'error' ? 'error' : '');
    var $t = $('<div class="toast '+cls+'"></div>').text(msg);
    $zone.append($t);
    setTimeout(function(){ $t.fadeOut(300, function(){ $(this).remove(); }); }, 2200);
  }
  window.toast = window.toast || createToast; // expose to vanilla

  // Task 4: Scroll progress
  $(window).on('scroll', function(){
    var s = $(this).scrollTop();
    var h = $(document).height() - $(this).height();
    var p = h ? (s / h) * 100 : 0;
    $('#scrollProgress').css('width', p + '%');
  }).trigger('scroll');

  // Build searchable data (products titles + FAQ questions)
  var titles = [];
  $('#productList .card-title').each(function(){ titles.push($(this).text().trim()); });
  $('#faqBlock .faq-q').each(function(){ titles.push($(this).text().trim()); });

  // Task 1: Live filter
  function filterAll(q){
    var re = new RegExp(q, 'i');
    // filter products
    $('#productList .col').each(function(){
      var t = $(this).find('.card-title').text();
      $(this).toggle(re.test(t));
    });
    // filter FAQ
    $('#faqBlock .faq-item').each(function(){
      var qtext = $(this).find('.faq-q').text();
      var atext = $(this).find('.faq-a').text();
      $(this).toggle(re.test(qtext) || re.test(atext));
    });
  }

  // Task 3: Highlight
  function clearMarks(ctx){ $(ctx).find('mark.search-hit').each(function(){ $(this).replaceWith($(this).text()); }); }
  function highlight(ctx, term){
    if (!term) return;
    var re = new RegExp('('+$.escapeSelector(term)+')','ig'); // escapeSelector works for CSS; for regex, keep simple input
    $(ctx).contents().each(function(){
      if (this.nodeType === 3) {
        var text = this.nodeValue;
        var html = text.replace(new RegExp('('+term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')', 'gi'), '<mark class="search-hit">$1</mark>');
        if (html !== text) $(this).replaceWith(html);
      } else {
        highlight(this, term);
      }
    });
  }

  // Input events
  var $input = $('#liveSearch'), $suggest = $('#searchSuggest');
  $input.on('input', function(){
    var q = $(this).val().trim();
    clearMarks(document.body);
    if (q.length){
      filterAll(q);
      // show suggestions (Task 2)
      var matches = titles.filter(function(t){ return t.toLowerCase().includes(q.toLowerCase()); }).slice(0,8);
      if (matches.length){
        var html = matches.map(function(m){ return '<div class="autocomplete-item">'+m+'</div>'; }).join('');
        $suggest.html(html).show();
      } else {
        $suggest.hide();
      }
      // highlight in visible areas
      highlight($('#productList')[0], q);
      highlight($('#faqBlock')[0], q);
    } else {
      $suggest.hide();
      // reset
      $('#productList .col').show();
      $('#faqBlock .faq-item').show();
    }
  });
  $suggest.on('click', '.autocomplete-item', function(){
    var t = $(this).text();
    $input.val(t).trigger('input');
    $suggest.hide();
  });
  $(document).on('click', function(e){
    if (!$(e.target).closest('#liveSearch, #searchSuggest').length) $suggest.hide();
  });

  // Task 5: Animated counters
  function runCounters(){
    $('.counter').each(function(){
      var $c = $(this);
      if ($c.data('done')) return;
      var target = parseInt($c.attr('data-target'),10) || 0;
      var start = 0, step = Math.max(1, Math.floor(target/120));
      var timer = setInterval(function(){
        start += step;
        if (start >= target){ start = target; clearInterval(timer); $c.data('done', true); }
        $c.text(start.toLocaleString());
      }, 16);
    });
  }
  // trigger when in view
  function inView($el){
    var rect = $el[0].getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  }
  $(window).on('scroll counters', function(){
    if (inView($('.counters'))) runCounters();
  }).trigger('counters');

  // Task 6: Loading spinner handled in vanilla above (submitBtn)

  // Task 7: Toasts (createToast above)

  // Task 8: Copy to clipboard
  $('#copyPromo').on('click', function(){
    var v = $('#promoCode').val();
    navigator.clipboard.writeText(v).then(function(){
      $('#copyPromo').html('<i class="bx bx-check"></i> Copied');
      setTimeout(function(){ $('#copyPromo').html('<i class="bx bx-copy"></i> Copy'); }, 1500);
      toast('Promo code copied!', 'success');
    }).catch(function(){ toast('Copy failed', 'error'); });
  });

  // Task 9: Lazy loading (simple jQuery scroll)
  function lazyLoad(){
    $('.lazy').each(function(){
      var $img = $(this);
      if ($img.attr('src')) return; // already loaded
      var r = this.getBoundingClientRect();
      if (r.top < window.innerHeight + 100){
        $img.attr('src', $img.data('src'));
      }
    });
  }
  $(window).on('scroll resize', lazyLoad);
  lazyLoad();
});
