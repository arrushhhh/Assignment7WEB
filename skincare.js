// skincare.js — fixed search, working FAQ, and removed sound feature
// Runs safely even if some elements are missing.

$(function () {
  console.log("jQuery is ready!");

  const $win = $(window), $doc = $(document);

  // ---------- Small helpers ----------
  // Debounce
  const debounce = (fn, wait = 180) => {
    let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn.apply(null, args), wait); };
  };

  // Toast (minimal)
  if (!$(".toast-zone").length) $("body").append('<div class="toast-zone" style="position:fixed;right:16px;bottom:16px;z-index:1060;"></div>');
  const toast = (msg, type = "info", ms = 1800) => {
    const bg = type === "success" ? "bg-success" : type === "error" ? "bg-danger" : "bg-dark";
    const $t = $(`<div class="text-white ${bg} rounded-3 px-3 py-2 mb-2 shadow-sm">${msg}</div>`);
    $(".toast-zone").append($t);
    setTimeout(() => $t.fadeOut(200, () => $t.remove()), ms);
  };

  // Live clock
  const tickTime = () => {
    const $el = $("#dateTime");
    if (!$el.length) return;
    $el.text(new Date().toLocaleString("en-US", {
      hour: "2-digit", minute: "2-digit", day: "numeric", month: "long", year: "numeric"
    }));
  };
  tickTime(); setInterval(tickTime, 1000);

  // Background color changer
  $("#colorBtn").on("click", function () {
    const colors = ["#ffeaf4", "#eaf8ff", "#fff6e7", "#f0eaff", "#eafff2"];
    $("body").css("background-color", colors[Math.floor(Math.random() * colors.length)]);
    toast("Background color changed", "success");
  });

  // Theme toggle (uses your .dark CSS)
  $("#themeToggle").on("click", function () {
    $("body").toggleClass("dark");
    const isDark = $("body").hasClass("dark");
    $(this).text(isDark ? "Light Mode" : "Dark Mode").attr("aria-pressed", isDark ? "true" : "false");
  });
  // Initialize label without toggling theme
  $("#themeToggle").each(function () {
    const isDark = $("body").hasClass("dark");
    $(this).text(isDark ? "Light Mode" : "Dark Mode").attr("aria-pressed", isDark ? "true" : "false");
  });

  // ---------- Remove/disable sound feature as requested ----------
  $("#soundBtn").remove(); // fully remove the button (instead of hiding/playing)

  // ---------- Popup (subscribe) ----------
  const $popup = $("#popup");
  $("#openPopup").on("click", () => $popup.css("display", "flex"));
  $popup.on("click", ".close", () => $popup.hide());
  $win.on("click", (e) => { if ($(e.target).is($popup)) $popup.hide(); });
  $("#popupSubmit").on("click", () => {
    const email = ($("#popupEmail").val() || "").trim();
    if (email) { toast("Subscribed! Welcome ✨", "success"); $popup.hide(); }
    else { toast("Please enter your email", "error"); }
  });

  // ---------- FAQ (fixed to always open/close correctly) ----------
  // Your CSS sets .faq-a { max-height:0; transition:max-height }.
  // We'll control it with slideToggle (display none/block) to avoid conflicts with max-height.
  $(".faq-item").each(function () {
    const $q = $(this).find(".faq-q");
    const $a = $(this).find(".faq-a");
    if (!$q.length || !$a.length) return;
    $a.hide(); // start closed
    $q.attr("aria-expanded", "false");
  });

  $(".faq-q").on("click", function () {
    const $item = $(this).closest(".faq-item");
    const $a = $item.find(".faq-a");
    const isOpen = $a.is(":visible");

    // close others
    $(".faq-a:visible").not($a).slideUp(160);
    $(".faq-q[aria-expanded='true']").not(this).attr("aria-expanded", "false").removeClass("opened");

    if (isOpen) {
      $a.slideUp(160);
      $(this).attr("aria-expanded", "false").removeClass("opened");
    } else {
      $a.slideDown(160);
      $(this).attr("aria-expanded", "true").addClass("opened");
    }
  });

  // ---------- Read more ----------
  $("#readMoreBtn").on("click", function () {
    const $box = $("#moreContent");
    if (!$box.length) return;
    if ($box.is(":visible")) {
      $box.removeClass("show").slideUp(160);
    } else {
      $box.slideDown(0); requestAnimationFrame(() => $box.addClass("show"));
    }
  });

  // ---------- Category filter ----------
  $(".filter-btn").on("click", function () {
    const f = $(this).data("filter");
    const $cols = $("#products .col"); // use .col wrappers for proper layout
    if (!$cols.length) return;
    if (f === "all") { $cols.show().find(".card").css("opacity", 1); return; }
    $cols.each(function () {
      const $card = $(this).find(".card");
      const ok = $card.data("cat") === f;
      if (ok) {
        $(this).show(); requestAnimationFrame(() => $card.css("opacity", 1));
      } else {
        $card.css("opacity", 0); setTimeout(() => $(this).hide(), 150);
      }
    });
  });

  // ---------- SEARCH (fixed) ----------
  // Works with #searchInput + #suggestions + #products .card/.col
  (function setupSearch() {
    const $input = $("#searchInput");
    const $products = $("#products");
    if (!$products.length || !$input.length) return; // nothing to wire if missing

    // Ensure suggestions container exists
    let $sug = $("#suggestions");
    if (!$sug.length) {
      $sug = $('<div id="suggestions" class="list-group position-absolute mt-1" style="z-index:1050;display:none;" role="listbox" aria-label="Search suggestions"></div>');
      $input.after($sug);
    }

    const getTitle = ($card) =>
      ($card.data("title")) ||
      $card.find(".card-title").text().trim() ||
      ($card.attr("alt") || "");

    const collectTitles = () =>
      $products.find(".card").map(function () { return getTitle($(this)); }).get();

    const filterCards = (q) => {
      const ql = q.toLowerCase();
      const $cards = $products.find(".card");
      if (!q) { // empty query => show all
        $cards.each(function () { $(this).closest(".col").show(); });
        return;
      }
      $cards.each(function () {
        const title = getTitle($(this)).toLowerCase();
        $(this).closest(".col")[ title.includes(ql) ? "show" : "hide" ]();
      });
    };

    // Input typing
    $input.on("input", debounce(function () {
      const val = ($input.val() || "").toString().trim();
      filterCards(val);

      // Build suggestions
      $sug.empty();
      if (val.length) {
        const ql = val.toLowerCase();
        const items = collectTitles()
          .filter(t => t && t.toLowerCase().includes(ql))
          .slice(0, 6);
        items.forEach(t => {
          $sug.append(`<button type="button" class="list-group-item list-group-item-action" data-value="${t}" role="option">${t}</button>`);
        });
        if (items.length) $sug.show().attr("aria-expanded", "true"); else $sug.hide().attr("aria-expanded", "false");
      } else {
        $sug.hide().attr("aria-expanded", "false");
      }
    }, 120));

    // Suggestion click
    $sug.on("click", ".list-group-item", function () {
      const v = $(this).data("value");
      $input.val(v).trigger("input"); // triggers filtering and closes list
      $sug.hide().attr("aria-expanded", "false");
    });

    // Close suggestions on outside click
    $doc.on("click", function (e) {
      if (!$(e.target).closest("#searchInput, #suggestions").length) {
        $sug.hide().attr("aria-expanded", "false");
      }
    });
  })();

 

  // ---------- Scroll progress ----------
  if (!$("#scrollProgress").length) $("body").prepend('<div id="scrollProgress" class="bg-primary" style="position:fixed;top:0;left:0;height:4px;width:0;z-index:1050;"></div>');
  const onScrollProgress = () => {
    const sc = $win.scrollTop();
    const h = $(document).height() - $win.height();
    const pct = h > 0 ? (sc / h) * 100 : 0;
    $("#scrollProgress").css("width", pct + "%");
  };
  $win.on("scroll", onScrollProgress); onScrollProgress();

  // ---------- Animated counters ----------
  const runCounters = () => {
    $(".counter").each(function () {
      const $c = $(this);
      const target = +$c.data("target");
      if (!target) return;
      const cur = +($c.text() || 0);
      if (cur >= target) return;
      const step = Math.max(1, Math.ceil(target / 60));
      const int = setInterval(() => {
        let v = +$c.text() + step;
        if (v >= target) { v = target; clearInterval(int); }
        $c.text(v);
      }, 20);
    });
  };
  const countersWhenVisible = () => {
    const winBot = $win.scrollTop() + $win.height();
    $(".counter").each(function () { if ($(this).offset().top < winBot) runCounters(); });
  };
  $win.on("scroll resize", countersWhenVisible); countersWhenVisible();

  // ---------- Submit spinner ----------
  $("#footerForm").on("submit", function (e) {
    e.preventDefault();
    const $btn = $(this).find('button[type="submit"], .btn').first();
    const original = $btn.text();
    $btn.prop("disabled", true).html('<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Please wait…');
    setTimeout(() => {
      $btn.prop("disabled", false).text(original);
      toast("Form submitted successfully", "success");
      (this).reset();
    }, 1100);
  });

  // ---------- Add-to-cart -> notification ----------
  $("#products").on("click", ".add-to-cart", function () {
    const title = $(this).closest(".card").data("title") || $(this).closest(".card").find(".card-title").text().trim() || "Item";
    toast(`“${title}” added to cart`, "success");
  });

  // ---------- Copy to clipboard ----------
  $doc.on("click", ".copy-badge", async function () {
    const text = $(this).data("copy") || $(this).prev("code").text().trim();
    try {
      await navigator.clipboard.writeText(text);
      const $self = $(this), prev = $self.text();
      $self.text("Copied ✓");
      toast("Copied to clipboard!", "success");
      setTimeout(() => $self.text(prev), 1000);
    } catch {
      toast("Copy failed", "error");
    }
  });

  // ---------- Lazy loading images ----------
  const $lazyAll = $("img.lazy");
  const loadImg = ($img) => {
    const src = $img.attr("data-src");
    if (!src) return;
    $img.attr("src", src).removeAttr("data-src").removeClass("lazy");
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          loadImg($(entry.target));
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "140px 0px" });
    $lazyAll.each(function () { io.observe(this); });
  } else {
    const lazyFallback = () => {
      const winBot = $win.scrollTop() + $win.height() + 140;
      $("img.lazy").each(function () {
        const $img = $(this);
        if ($img.offset().top < winBot) loadImg($img);
      });
    };
    $win.on("scroll resize", debounce(lazyFallback, 80));
    lazyFallback();
  }

  // ---------- Card micro-animation ----------
  $("#products").on("click", ".card", function (e) {
    if ($(e.target).is("button, .copy-badge, code")) return; // ignore inner controls
    const $c = $(this);
    $c.css("transform", "scale(1.04)");
    setTimeout(() => $c.css("transform", ""), 140);
  });
});
