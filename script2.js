// script.js
// Keep DOM-ready ordering predictable: use jQuery document ready
$(function () {
  console.log("jQuery is ready!");

  /* --------------------------------------------------------------------
     Keep/replicate your original behavior first (form validation,
     accordion, popup, background, date/time, rating, theme toggle, etc.)
     -------------------------------------------------------------------- */

  // ----------------- Form validation (enhanced to use spinner & toast) -----------------
  const $contactForm = $("#contactForm");
  if ($contactForm.length) {
    $contactForm.on("submit", function (e) {
      e.preventDefault();

      const email = $("#email").val() || "";
      const message = $("#message").val() || "";
      let valid = true;
      let errorMsg = "";

      if (!email.trim() || !message.trim()) {
        errorMsg = "All fields are required.";
        valid = false;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errorMsg = "Please enter a valid email address.";
        valid = false;
      }

      const $submitBtn = $("#contactSubmit");
      const $btnText = $submitBtn.find(".btn-text");

      if (!valid) {
        showToast(errorMsg, {type: "error"});
      } else {
        // Task 6: loading spinner on submit
        $submitBtn.prop("disabled", true);
        $btnText.text("Please wait...");
        if (!$submitBtn.find(".spinner-border").length) {
          $submitBtn.prepend('<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> ');
        }

        // simulate server call
        setTimeout(() => {
          $submitBtn.prop("disabled", false);
          $submitBtn.find(".spinner-border").remove();
          $btnText.text("Send");
          $contactForm[0].reset();
          showToast("Form submitted successfully!", {type: "success"});
        }, 1400);
      }
    });
  }

  // ----------------- Accordion (FAQs) -----------------
  $(".accordion-item .accordion-header").on("click", function () {
    const $item = $(this).closest(".accordion-item");
    $item.toggleClass("active");
    const $content = $item.find(".accordion-content");
    if ($item.hasClass("active")) {
      $content.css("max-height", $content.prop("scrollHeight") + "px");
    } else {
      $content.css("max-height", "");
    }
  });

  // ----------------- Popup Subscription (existing) -----------------
  $("#popupBtn").on("click", () => $("#popupForm").fadeIn(150));
  $("#closePopup").on("click", () => $("#popupForm").fadeOut(150));
  $("#subsSubmit").on("click", function () {
    const val = $("#subsEmail").val() || "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      showToast("Enter a valid email for subscription", {type: "error"});
      return;
    }
    $("#popupForm").fadeOut(150);
    showToast("Subscribed! Check your email.", {type: "success"});
  });
  $(window).on("click", function (e) {
    if (e.target === document.getElementById("popupForm")) $("#popupForm").fadeOut(150);
  });

  // ----------------- Change background color (existing) -----------------
  $("#colorBtn").on("click", function () {
    const colors = ["#008080", "#a2d2ff", "#cdb4db", "#ffc8dd", "#bde0fe", "#ffd6a5"];
    const c1 = colors[Math.floor(Math.random() * colors.length)];
    const c2 = colors[Math.floor(Math.random() * colors.length)];
    $("body").css("background", `linear-gradient(to bottom, ${c1}, ${c2})`);
  });

  // ----------------- Display current date & time (existing) -----------------
  const $dateTime = $("#dateTime");
  if ($dateTime.length) {
    function updateTime() {
      const now = new Date();
      const options = {year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: true};
      $dateTime.text(now.toLocaleString('en-US', options));
    }
    updateTime();
    setInterval(updateTime, 1000);
  }

  // ----------------- Rating stars (existing) -----------------
  $(".creative-rating .star").each(function (idx) {
    const $star = $(this);
    $star.on("mouseover", function () {
      $(".creative-rating .star").each(function (i) {
        $(this).toggleClass("hovered", i <= idx);
      });
    });
    $star.on("mouseout", function () {
      $(".creative-rating .star").removeClass("hovered");
    });
    $star.on("click", function () {
      $(".creative-rating .star").each(function (i) {
        $(this).toggleClass("active", i <= idx);
      });
      console.log("You rated:", idx + 1);
    });
  });

  // ----------------- Theme toggle (existing) -----------------
  const themeKey = "isNightMode";
  function setTheme(isNight) {
    if (isNight) {
      $("body").addClass("night-mode");
      $("#themeToggle").text("🌙 Night Mode").removeClass("btn-outline-dark").addClass("btn-outline-light");
    } else {
      $("body").removeClass("night-mode");
      $("#themeToggle").text("🌞 Day Mode").removeClass("btn-outline-light").addClass("btn-outline-dark");
    }
    localStorage.setItem(themeKey, !!isNight);
  }
  $("#themeToggle").on("click", function () {
    setTheme(!$("body").hasClass("night-mode"));
  });
  // load saved
  setTheme(localStorage.getItem(themeKey) === "true");

  /* ======================================================================
     =================== NEW TASKS (1 - 9) ==================================
     ====================================================================== */




  /* ----------------- Task 1: Real-time Search and Live Filter ------------- */
const $liveInput = $("#liveSearchInput");
const $liveList = $("#liveList");
const $liveItems = $("#liveList li");
const $clearBtn = $("#clearLiveSearch");

// Initially hide the dropdown
$liveList.hide();

$clearBtn.on("click", function () {
  $liveInput.val("").trigger("input").focus();
  $liveList.hide(); // hide dropdown when cleared
});

$liveInput.on("input", function () {
  const q = $(this).val().trim().toLowerCase();

  if (q === "") {
    $liveList.hide(); // hide if input empty
    return;
  }

  let matchFound = false;

  // live filter
  $liveItems.each(function () {
    const text = $(this).text().toLowerCase();
    const isMatch = text.indexOf(q) !== -1;
    $(this).toggle(isMatch);
    if (isMatch) matchFound = true;
  });

  // show dropdown only if matches found
  if (matchFound) {
    $liveList.show();
  } else {
    $liveList.hide();
  }

  // optional autocomplete + highlight
  updateAutocomplete(q);
  highlightMatches(q);
});

// Pressing Enter shows toast
$liveInput.on("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    showToast(`Search: ${$(this).val().trim()}`, { type: "info" });
    $liveList.hide(); // hide dropdown after search
  }
});

// Hide dropdown when clicking outside
$(document).on("click", function (e) {
  if (!$(e.target).closest("#liveSearchInput, #liveList").length) {
    $liveList.hide();
  }
});


  /* ----------------- Task 2: Autocomplete Search Suggestions ------------- */
  // source list for suggestions -- you can add product names or titles here
  const suggestions = [
    "Decorative Cosmetics",
    "Care Cosmetics",
    "Perfume",
    "Vitamins",
    "Gift Box",
    "New Brands",
    "Natural Products",
    "Discounts",
    "Other Products",
    "Glow Promo",
    "Sparkle Serum"
  ];
  const $auto = $("#autocomplete");

  function updateAutocomplete(query) {
    $auto.empty();
    if (!query) return;
    const matches = suggestions.filter(s => s.toLowerCase().indexOf(query.toLowerCase()) !== -1).slice(0, 6);
    matches.forEach(m => {
      const $el = $('<div class="autocomplete-suggestion"></div>').text(m);
      $el.on("click", function () {
        $liveInput.val(m).trigger("input");
        $auto.empty();
        showToast(`Selected: ${m}`, {type: "info"});
      });
      $auto.append($el);
    });
  }

  // keyboard navigation inside suggestions
  $liveInput.on("keydown", function (e) {
    const $items = $auto.children(".autocomplete-suggestion");
    if (!$items.length) return;
    let $active = $items.filter(".active");
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!$active.length) $items.first().addClass("active");
      else {
        const $next = $active.removeClass("active").next();
        ($next.length ? $next : $items.first()).addClass("active");
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!$active.length) $items.last().addClass("active");
      else {
        const $prev = $active.removeClass("active").prev();
        ($prev.length ? $prev : $items.last()).addClass("active");
      }
    } else if (e.key === "Enter") {
      const $sel = $items.filter(".active").first();
      if ($sel.length) {
        e.preventDefault();
        $sel.trigger("click");
      }
    }
  });

  /* ----------------- Task 3: Search Highlighting -------------------------- */
  // highlight matches in FAQ and product titles by wrapping with <mark class="search-highlight">
  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  const $searchableTargets = $("#faqTitle, .accordion-content, .card-title, .card-text, h1, p, .rating-text");

  // remove previous highlights
  function removeHighlights() {
    $searchableTargets.each(function () {
      const html = $(this).html();
      // remove <mark class="search-highlight"> wrappers
      $(this).html(html.replace(/<mark class="search-highlight">(.+?)<\/mark>/gi, '$1'));
    });
  }

  function highlightMatches(q) {
    removeHighlights();
    if (!q) return;
    const re = new RegExp("(" + escapeRegExp(q) + ")", "ig");
    $searchableTargets.each(function () {
      const html = $(this).html();
      const newHtml = html.replace(re, '<mark class="search-highlight">$1</mark>');
      $(this).html(newHtml);
    });
  }

  /* ----------------- Task 4: Colorful Scroll Progress Bar ----------------- */
  function updateProgressBar() {
    const docHeight = $(document).height() - $(window).height();
    const scrolled = $(window).scrollTop();
    const pct = docHeight > 0 ? Math.round((scrolled / docHeight) * 100) : 0;
    $("#scrollProgress").css("width", pct + "%");
  }
  $(window).on("scroll resize", updateProgressBar);
  updateProgressBar();

  /* ----------------- Task 5: Animated Number Counter --------------------- */
  const counters = document.querySelectorAll(".counter");
  let countersSeen = false;
  function animateCounters() {
    if (countersSeen) return;
    counters.forEach(el => {
      const $el = $(el);
      const target = parseInt($el.data("count"), 10) || 0;
      $({countNum: 0}).animate({countNum: target}, {
        duration: 1300,
        easing: 'swing',
        step: function (now) {
          $el.text(Math.floor(now));
        },
        complete: function () {
          $el.text(target);
        }
      });
    });
    countersSeen = true;
  }
  // trigger when counters in viewport
  const countersObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) animateCounters();
    });
  }, {threshold: 0.5});
  counters.forEach(c => countersObserver.observe(c));

  /* ----------------- Task 6 (already integrated above): Loading spinner on Submit
      - contact form uses spinner and disables button during fake request
  --------------------------------------------------------------------------- */

  /* ----------------- Task 7: Notification System (Toast) ------------------ */
  function showToast(message, options = {}) {
    // options.type: "success" | "error" | "info"
    const $container = $("#toastContainer");
    const $toast = $(`<div class="toast-card"></div>`);
    const color = (options.type === "error") ? "#ff6b6b" : (options.type === "success") ? "#3ecf8e" : "#5da2ff";
    $toast.html(`<div style="font-weight:600; margin-bottom:4px;">${message}</div>`);
    $container.append($toast);
    $toast.hide().fadeIn(180);

    setTimeout(() => {
      $toast.fadeOut(300, function () { $(this).remove(); });
    }, options.ttl || 2500);
  }

  // Example: showToast("Welcome!", {type: "info"});

  /* ----------------- Task 8: Copied to Clipboard Button ------------------- */
  // a) global "Copy" button next to snippet
  function copyTextToClipboard(text, $trigger) {
    if (!navigator.clipboard) {
      // fallback
      const $temp = $("<textarea>").val(text).appendTo("body").select();
      document.execCommand("copy");
      $temp.remove();
    } else {
      navigator.clipboard.writeText(text);
    }
    // show a small tooltip near button
    const $tooltip = $trigger.siblings(".copy-tooltip");
    $tooltip.text("Copied to clipboard!").fadeIn(120).delay(900).fadeOut(200);
    $trigger.html('✔️ Copied');
    setTimeout(() => $trigger.html('Copy'), 1100);
  }

 /* 💎 Copy Snippet Logic */
$(".copy-btn").on("click", function () {
  const snippet = $(this).siblings(".copy-snippet").text().trim();
  navigator.clipboard.writeText(snippet).then(() => {
    const tooltip = $(this).siblings(".copy-tooltip");
    tooltip.fadeIn(300).delay(1000).fadeOut(500);
    $(this).addClass("glow");
    setTimeout(() => $(this).removeClass("glow"), 600);
  });
});


  // inline copy buttons (for card titles)
  $(".btn-copy-inline").on("click", function () {
    const $btn = $(this);
    const text = $btn.closest(".card-body").find(".card-title").text().trim();
    copyTextToClipboard(text, $btn);
  });

  // also allow Ctrl+C while selecting snippet to indicate copy (not necessary but shows hint)
  $(document).on("copy", function () {
    // optional: show a notification
    // showToast("Copied!", {type: "success"});
  });

  /* ----------------- Task 9: Image Lazy Loading -------------------------- */
  // Strategy: images that have data-src will be loaded when they approach viewport.
  const lazyImages = [].slice.call(document.querySelectorAll('img.lazy'));
  if ("IntersectionObserver" in window) {
    const lazyObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const img = entry.target;
          const dataSrc = img.getAttribute('data-src') || img.getAttribute('data-srcset');
          if (dataSrc) {
            img.src = dataSrc;
            img.removeAttribute('data-src');
            img.classList.remove('lazy');
          }
          lazyObserver.unobserve(img);
        }
      });
    }, {rootMargin: "200px 0px"});
    lazyImages.forEach(function (img) {
      // if element has no data-src but has src, keep as-is; we added data-src for cards earlier
      const ds = img.getAttribute('data-src');
      if (ds) {
        lazyObserver.observe(img);
      } else {
        // if no data-src, try to use src; or set data-src now (for existing src)
        const src = img.getAttribute('src');
        if (src && !img.dataset.src) {
          img.setAttribute('data-src', src);
          img.setAttribute('src', 'placeholder.jpg');
          lazyObserver.observe(img);
        }
      }
    });
  } else {
    // fallback: eager load
    lazyImages.forEach(img => {
      const ds = img.getAttribute('data-src');
      if (ds) img.src = ds;
    });
  }

  /* ----------------- NAVBAR SEARCH (reuse live search) ------------------- */
  $("#navSearchForm").on("submit", function (e) {
    e.preventDefault();
    const q = $("#navSearchInput").val().trim();
    if (!q) {
      showToast("Enter search query", {type: "error"});
      return;
    }
    $("#liveSearchInput").val(q).trigger("input");
    $("html,body").animate({scrollTop: $("#liveSearchInput").offset().top - 80}, 300);
  });

  /* ----------------- small helpers & initializations --------------------- */

  // When page loads, create copy tooltip elements if missing
  $(".copy-btn").each(function () {
    if (!$(this).siblings(".copy-tooltip").length) {
      $(this).after('<div class="copy-tooltip" style="display:none">Copied!</div>');
    }
  });

  // clicking a live list item triggers searching that item
  $("#liveList").on("click", "li", function () {
    const text = $(this).text().trim();
    $("#liveSearchInput").val(text).trigger("input");
    showToast("Filtered by: " + text, {type: "info"});
  });

  // clear autocomplete when clicking outside
  $(document).on("click", function (e) {
    if (!$(e.target).closest("#autocomplete, #liveSearchInput").length) $("#autocomplete").empty();
  });

});


// ---------------- Task 8: Keyboard Event Handling (Navigation) ----------------
const navLinks = document.querySelectorAll('.nav-link');
let currentIndex = 0;
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') {
    currentIndex = (currentIndex + 1) % navLinks.length;
    navLinks[currentIndex].focus();
  } else if (e.key === 'ArrowLeft') {
    currentIndex = (currentIndex - 1 + navLinks.length) % navLinks.length;
    navLinks[currentIndex].focus();
  }
});

// ---------------- Task 9: Switch Statement (Language Selector) ----------------
  const translations = {
    en: {
      home: "Home",
      catalog: "Catalog",
      aboutUs: "About Us",
      contact: "Contact",
      search: "Search",
      ordinary: "Ordinary",
      cosmetics: "Cosmetics",
      shopNow: "Shop Now",
      decorative: "Decorative Cosmetics",
      care: "Care Cosmetics",
      parfume: "Perfume",
      text1: "Ethical beauty, sustainable impact.",
      text2: "Pure care for your skin.",
      text3: "Moments captured in bottles.",
      view1: "View",
      view2: "View",
      view3: "View",
      faqTitle: "FAQs",
      q1: "What makes your cosmetics different from other brands?",
      a1: "Our products are made with high-quality, dermatologically tested ingredients that are safe for all skin types. We focus on clean, cruelty-free formulas to help your skin look and feel its best.",
      q2: "Do you ship internationally?",
      a2: "Yes, we ship worldwide with reliable delivery partners.",
      q3: "Are your products cruelty-free and vegan?",
      a3: "Yes! All our products are 100% cruelty-free, and most are vegan-friendly.",
      q4: "Do you offer samples before purchasing full-size products?",
      a4: "Yes, we offer sample sizes for selected products so you can try them before committing to the full size.",
      q5: "How long does shipping take?",
      a5: "Orders are usually processed within 1–2 business days. Standard shipping takes 3–7 business days depending on your location. You’ll receive a tracking number once your order ships.",
      q6: "How should I store my cosmetics?",
      a6: "Store products in a cool, dry place away from direct sunlight. Always close the lid tightly to preserve freshness.",
      q7: "How can I contact customer service?",
      a7: "You can reach us via email at supportGlow@glowcosmetics.com or through our Contact Us page. We typically reply within 24 hours on business days."
    },

    ru: {
      home: "Главная",
      catalog: "Каталог",
      aboutUs: "О нас",
      contact: "Контакты",
      search: "Найти",
      ordinary: "Подходящая",
      cosmetics: "Косметика",
      shopNow: "Сейчас покупайте",
      decorative: "Декоративная косметика",
      care: "Уходовая косметика",
      parfume: "Парфюм",
      text1: "Этичная красота, устойчивое воздействие.",
      text2: "Чистый уход за вашей кожей.",
      text3: "Моменты, запечатленные в бутылках.",
      view1: "Смотреть",
      view2: "Смотреть",
      view3: "Смотреть",
      faqTitle: "Часто задаваемые вопросы",
      q1: "Чем ваша косметика отличается от других брендов?",
      a1: "Наша продукция изготовлена из высококачественных, дерматологически протестированных ингредиентов, безопасных для всех типов кожи.",
      q2: "Вы осуществляете международную доставку?",
      a2: "Да, мы доставляем по всему миру с надежными партнерами.",
      q3: "Ваша продукция без жестокости и веганская?",
      a3: "Да! Вся наша продукция не тестируется на животных, большинство — веганские.",
      q4: "Можно ли получить пробники перед покупкой полноразмерных продуктов?",
      a4: "Да, мы предлагаем пробники для некоторых товаров, чтобы вы могли попробовать их перед покупкой.",
      q5: "Сколько занимает доставка?",
      a5: "Обычно заказы обрабатываются в течение 1–2 рабочих дней. Стандартная доставка занимает 3–7 дней в зависимости от региона.",
      q6: "Как правильно хранить косметику?",
      a6: "Храните продукцию в прохладном, сухом месте, вдали от прямых солнечных лучей. Закрывайте крышки плотно.",
      q7: "Как связаться с поддержкой?",
      a7: "Вы можете написать нам на supportGlow@glowcosmetics.com или через страницу 'Связаться с нами'. Мы отвечаем в течение 24 часов."
    },

    kz: {
      home: "Басты бет",
      catalog: "Каталог",
      aboutUs: "Біз туралы",
      contact: "Байланыс",
      search: "Іздеу",
      ordinary: "Тиісті",
      cosmetics: "Косметика",
      shopNow: "Қазір сауда жасаңыз",
      decorative: "Сәндік косметика",
      care: "Күтім косметикасы",
      parfume: "Парфюм",
      text1: "Этикалық сұлулық, тұрақты әсер.",
      text2: "Теріңізге таза күтім жасау.",
      text3: "Бөтелкеде түсірілген сәттер.",
      view1: "Қарау",
      view2: "Қарау",
      view3: "Қарау",
      faqTitle: "Жиі қойылатын сұрақтар",
      q1: "Сіздің косметикаңыз басқа брендтерден несімен ерекшеленеді?",
      a1: "Біздің өнімдер жоғары сапалы, теріге қауіпсіз ингредиенттерден жасалған.",
      q2: "Сіздер халықаралық жеткізуді жасайсыздар ма?",
      a2: "Иә, біз әлемнің кез келген жеріне жеткіземіз.",
      q3: "Өнімдеріңіз жануарларға қатыгездіксіз және веган ба?",
      a3: "Иә! Біздің барлық өнімдер жануарларға қатыгездіксіз, көпшілігі вегандық.",
      q4: "Толық өлшемдегі өнімді сатып алмай тұрып сынама алуға бола ма?",
      a4: "Иә, кейбір өнімдер үшін сынама өлшемдерін ұсынамыз.",
      q5: "Жеткізу қанша уақыт алады?",
      a5: "Тапсырыстар әдетте 1–2 жұмыс күні ішінде өңделеді. Стандартты жеткізу 3–7 күн алады.",
      q6: "Косметиканы қалай сақтау керек?",
      a6: "Өнімдерді күн сәулесінен алыс, салқын және құрғақ жерде сақтаңыз.",
      q7: "Қолдау қызметімен қалай байланысуға болады?",
      a7: "Бізге supportGlow@glowcosmetics.com поштасына немесе 'Байланыс' беті арқылы жазыңыз. Біз әдетте 24 сағат ішінде жауап береміз."

    }  
  };


  const languageSelector = document.getElementById("languageSelector");

languageSelector.addEventListener("change", (event) => {
  const lang = event.target.value;
  const elements = Object.keys(translations[lang]);

  elements.forEach((key) => {
    const el = document.getElementById(key);
    if (el) el.textContent = translations[lang][key];
  });
});

// Save choice
languageSelector.addEventListener("change", (event) => {
  const lang = event.target.value;
  localStorage.setItem("language", lang);

  const elements = Object.keys(translations[lang]);
  elements.forEach((key) => {
    const el = document.getElementById(key);
    if (el) el.textContent = translations[lang][key];
  });
});

// Load saved language
document.addEventListener("DOMContentLoaded", () => {
  const savedLang = localStorage.getItem("language") || "en";
  languageSelector.value = savedLang;

  const elements = Object.keys(translations[savedLang]);
  elements.forEach((key) => {
    const el = document.getElementById(key);
    if (el) el.textContent = translations[savedLang][key];
  });
});



// Select elements
const glowButton = document.getElementById("glowButton");
const glowImage = document.getElementById("glowImage");
const glowSound = document.getElementById("glowSound");
const glowMessage = document.getElementById("glowMessage");

glowButton.addEventListener("click", async () => {
  try {
    await glowSound.play();

    glowImage.classList.add("animate-glow");
    glowMessage.textContent = "✨ You’re glowing inside and out! ✨";

    setTimeout(() => {
      glowImage.classList.remove("animate-glow");
    }, 1500);
  } catch (error) {
    console.error("Audio play blocked:", error);
  }
});






/* === Live Search in Navbar === */
const $liveInput = $("#liveSearchInput");
const $liveList = $("#liveList");
const $liveItems = $("#liveList li");
const $clearBtn = $("#clearLiveSearch");

$liveList.hide();

$clearBtn.on("click", function () {
  $liveInput.val("").trigger("input").focus();
  $liveList.hide();
});

$liveInput.on("input", function () {
  const q = $(this).val().trim().toLowerCase();

  if (!q) return $liveList.hide();

  let matchFound = false;
  $liveItems.each(function () {
    const text = $(this).text().toLowerCase();
    const isMatch = text.includes(q);
    $(this).toggle(isMatch);
    if (isMatch) matchFound = true;
  });

  matchFound ? $liveList.fadeIn(150) : $liveList.fadeOut(150);
});

$(document).on("click", function (e) {
  if (!$(e.target).closest("#liveSearchInput, #liveList").length) {
    $liveList.hide();
  }
});

$liveInput.on("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    alert(`Search: ${$(this).val().trim()}`);
    $liveList.hide();
  }
});




/* 🌟 Animated Counters */
const counters = document.querySelectorAll(".counter");
counters.forEach(counter => {
  const updateCount = () => {
    const target = +counter.getAttribute("data-count");
    const current = +counter.innerText;
    const increment = Math.ceil(target / 120);
    if (current < target) {
      counter.innerText = current + increment;
      requestAnimationFrame(updateCount);
    } else {
      counter.innerText = target;
    }
  };
  // Trigger animation when visible
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        updateCount();
        observer.unobserve(counter);
      }
    });
  }, { threshold: 0.5 });
  observer.observe(counter);
});
