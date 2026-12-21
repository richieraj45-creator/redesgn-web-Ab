/* Askaran Binjraj — Storefront (plain JS: splash, slider, reveals, nav) */
(function () {
  "use strict";

  /* ---------- Splash screen ---------- */
  document.body.classList.add("lock");
  var splash = document.getElementById("splash");
  var introStartedAt = Date.now();
  var introDismissScheduled = false;
  var finishIntro = function () {
    if (!splash || !splash.parentNode) return;
    splash.classList.add("done");
    document.body.classList.remove("lock");
    window.setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
      startAuto();
    }, 450);
  };
  var scheduleIntroDismiss = function () {
    if (introDismissScheduled) return;
    introDismissScheduled = true;
    // At least 2.2s in all, and long enough after loading for the logo to be seen.
    var remaining = Math.max(700, 2200 - (Date.now() - introStartedAt));
    window.setTimeout(finishIntro, remaining);
  };
  if (splash) {
    // Wait for the logo and the first banner, but never much longer than 3 seconds.
    var waiting = [
      splash.querySelector(".sp-logo img"),
      document.querySelector("#hero .sf-slide.active img")
    ].filter(function (img) { return img && !img.complete; });
    var left = waiting.length;
    var arrived = function () {
      left -= 1;
      if (left <= 0) scheduleIntroDismiss();
    };
    if (!left) {
      scheduleIntroDismiss();
    } else {
      waiting.forEach(function (img) {
        img.addEventListener("load", arrived, { once: true });
        img.addEventListener("error", arrived, { once: true });
      });
    }
    window.setTimeout(scheduleIntroDismiss, 3000);
    window.__STOREFRONT_INTRO_MANAGED__ = true;
  } else {
    document.body.classList.remove("lock");
  }

  /* ---------- Header shadow ---------- */
  var header = document.getElementById("site-header");
  window.addEventListener("scroll", function () {
    if (header) {
      var compact = window.scrollY > 12;
      header.classList.toggle("scrolled", compact);
    }
  }, { passive: true });

  /* ---------- Mobile nav ---------- */
  var burger = document.getElementById("burger");
  var mobileNav = document.getElementById("mobile-nav");
  if (burger && mobileNav) {
    burger.addEventListener("click", function () {
      var open = mobileNav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { mobileNav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); });
    });
  }

  /* ---------- Desktop mega menu ---------- */
  var shopMenu = document.getElementById("sf-shop-menu");
  var shopTrigger = shopMenu && shopMenu.querySelector(".sf-menu-trigger");
  if (shopMenu && shopTrigger) {
    document.addEventListener("click", function (event) {
      if (!shopMenu.contains(event.target)) shopTrigger.setAttribute("aria-expanded", "false");
    });
    shopTrigger.addEventListener("click", function () {
      shopTrigger.setAttribute("aria-expanded", shopTrigger.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") { shopTrigger.setAttribute("aria-expanded", "false"); shopTrigger.focus(); }
    });
  }

  /* ---------- Hero slider ---------- */
  var SLIDES = [
    {
      eyebrow: "The New Season",
      title: "A fresh wardrobe<br><em>for every side of you.</em>",
      sub: "Discover contemporary looks, heritage details, and easy pieces for every day."
    },
    {
      eyebrow: "Heritage Weaves",
      title: "Woven with care,<br><em>made to be remembered.</em>",
      sub: "From Banarasi silk to regional handlooms, find a drape for every celebration."
    },
    {
      eyebrow: "Fine Jewellery",
      title: "A little brilliance,<br><em>for every occasion.</em>",
      sub: "Explore statement jewellery and thoughtful finishing touches for meaningful moments."
    },
    {
      eyebrow: "Modern Classics",
      title: "Distinctly<br><em>your own.</em>",
      sub: "Find smart essentials, relaxed staples, and traditional styles for every plan."
    },
    {
      eyebrow: "Travel & Style",
      title: "Pack well.<br><em>Go where life takes you.</em>",
      sub: "Suitcases, backpacks, and travel companions ready for journeys near and far."
    },
    {
      eyebrow: "Beauty & Wellness",
      title: "A brighter start<br><em>to your daily ritual.</em>",
      sub: "Discover skincare, makeup, and beauty essentials to make your routine feel special."
    },
    {
      eyebrow: "For Little Ones",
      title: "Little looks<br><em>for big moments.</em>",
      sub: "Explore comfortable everyday favourites and joyful styles for growing wardrobes."
    },
    {
      eyebrow: "The Wedding Studio",
      title: "Made for the moments<br><em>you'll remember.</em>",
      sub: "Discover occasionwear with rich colour, fine detail, and a sense of celebration."
    },
    {
      eyebrow: "Footwear",
      title: "Step into<br><em>your own style.</em>",
      sub: "Find easy everyday pairs and occasion-ready favourites for the whole family.",
      side: "right"
    },
    {
      eyebrow: "Home, Thoughtfully",
      title: "Make room<br><em>for the good things.</em>",
      sub: "Soft layers, considered textures, and small details that make a house feel like yours."
    },
    {
      eyebrow: "Everyday Home",
      title: "A little more ease<br><em>for every day.</em>",
      sub: "Explore kitchenware, appliances, and helpful essentials for home routines.",
      side: "right"
    },
    {
      eyebrow: "Play & Learn",
      title: "Curiosity starts<br><em>with a little play.</em>",
      sub: "Discover games, creative kits, and school-day essentials for growing minds."
    }
  ];

  var slides = Array.prototype.slice.call(document.querySelectorAll(".sf-slide"));
  var counterEl = document.getElementById("hero-counter");
  var eyebrowEl = document.getElementById("hero-eyebrow-text");
  var titleEl = document.getElementById("hero-title");
  var subEl = document.getElementById("hero-sub");
  var textWrap = document.getElementById("hero-text");
  var heroShade = document.querySelector(".sf-hero-shade");
  var current = 0;
  var timer = null;

  function pad(n) { return (n < 9 ? "0" : "") + (n + 1); }

  function fitMobileHeroImage() {
    var hero = document.getElementById("hero");
    var image = slides[current] && slides[current].querySelector("img");
    if (!hero || !image || !image.naturalWidth || !image.naturalHeight) return;
    /* A touch more vertical room makes the mobile banner feel closer to the desktop hero. */
    hero.style.setProperty("--hero-image-ratio", ((image.naturalHeight / image.naturalWidth) * 1.08).toFixed(4));
  }

  function render(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach(function (s, idx) { s.classList.toggle("active", idx === current); });
    fitMobileHeroImage();
    if (counterEl) counterEl.innerHTML = pad(current) + "<small>/ " + pad(slides.length - 1) + "</small>";
    if (textWrap) {
      textWrap.classList.add("switching");
      window.setTimeout(function () {
        var alignRight = SLIDES[current].side === "right";
        textWrap.classList.toggle("side-right", alignRight);
        if (heroShade) heroShade.classList.toggle("side-right", alignRight);
        eyebrowEl.textContent = SLIDES[current].eyebrow;
        titleEl.innerHTML = SLIDES[current].title;
        subEl.textContent = SLIDES[current].sub;
        textWrap.classList.remove("switching");
        textWrap.classList.remove("arriving");
        void textWrap.offsetWidth;
        textWrap.classList.add("arriving");
        window.setTimeout(function () { textWrap.classList.remove("arriving"); }, 600);
      }, 350);
    }
  }

  function startAuto() {
    window.clearInterval(timer);
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer = window.setInterval(function () { render(current + 1); }, 6000);
  }

  if (slides.length) {
    slides.forEach(function (slide) {
      var image = slide.querySelector("img");
      if (image) image.addEventListener("load", fitMobileHeroImage, { once: true });
    });
    fitMobileHeroImage();
    var prev = document.getElementById("hero-prev");
    var next = document.getElementById("hero-next");
    if (prev) prev.addEventListener("click", function () { render(current - 1); startAuto(); });
    if (next) next.addEventListener("click", function () { render(current + 1); startAuto(); });
    var hero = document.getElementById("hero");
    if (hero) {
      var touchStart = null;
      hero.addEventListener("pointerdown", function (event) {
        if (event.pointerType === "touch") touchStart = { x: event.clientX, y: event.clientY };
      }, { passive: true });
      hero.addEventListener("pointerup", function (event) {
        if (!touchStart || event.pointerType !== "touch") return;
        var dx = event.clientX - touchStart.x;
        var dy = event.clientY - touchStart.y;
        touchStart = null;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          render(current + (dx < 0 ? 1 : -1));
          startAuto();
        }
      }, { passive: true });
      hero.addEventListener("pointercancel", function () { touchStart = null; }, { passive: true });
    }
    render(0);
    if (!splash) {
      startAuto();
    }
  }

  /* ---------- Hero quick links scroll to sections ---------- */
  document.querySelectorAll("[data-scroll-to]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var el = document.getElementById(btn.getAttribute("data-scroll-to"));
      if (el) el.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ---------- Scroll reveals ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Newsletter ---------- */
  var form = document.getElementById("newsletter-form");
  if (form) {
    var sending = false;
    var note = form.parentNode.querySelector(".news-note");
    var tell = function (text) {
      note.setAttribute("role", "status");
      note.textContent = text;
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = form.querySelector("input");
      var button = form.querySelector("button");
      if (!input.value || input.value.indexOf("@") === -1) {
        input.focus();
        return;
      }
      if (sending) return;
      sending = true;
      button.disabled = true;
      fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: input.value })
      }).then(function (response) {
        if (response.ok) {
          var thanks = document.createElement("p");
          thanks.className = "news-thanks";
          thanks.setAttribute("data-testid", "newsletter-thanks");
          thanks.textContent = "Thank you, you're on the list.";
          form.parentNode.replaceChild(thanks, form);
          return;
        }
        if (response.status === 503) tell("Email sign-up is not open yet. Message us on WhatsApp for new arrivals and offers.");
        else if (response.status === 400) tell("Please check your email address.");
        else tell("We could not sign you up just now. Please try again later.");
      }).catch(function () {
        tell("We could not sign you up just now. Please try again later.");
      }).then(function () {
        sending = false;
        button.disabled = false;
      });
    });
  }
})();
