/* Many Shades of Jade — progressive enhancement only.
   Every page reads and works with this file blocked. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- Mobile nav ------------------------------------------------------- */

  function initNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    var mq = window.matchMedia("(max-width: 1024px)");

    // Open/closed is a class on the nav, never the hidden attribute — CSS owns
    // whether the nav is a row or a panel, so the desktop nav can't be lost.
    function open(isOpen) {
      toggle.setAttribute("aria-expanded", String(isOpen));
      nav.classList.toggle("is-open", isOpen);
    }

    toggle.addEventListener("click", function () {
      open(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        open(false);
        toggle.focus();
      }
    });

    // Close after tapping a link (same-page anchors would otherwise stay covered)
    nav.addEventListener("click", function (e) {
      if (mq.matches && e.target.closest("a")) open(false);
    });

    // Crossing the breakpoint resets to closed so the panel state can't leak
    // into the desktop row.
    mq.addEventListener("change", function () {
      open(false);
    });
    open(false);
  }

  /* --- Sticky header shadow --------------------------------------------- */

  function initHeader() {
    var head = document.querySelector(".site-head");
    if (!head) return;
    var onScroll = function () {
      head.classList.toggle("is-stuck", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* --- Filter chips -----------------------------------------------------
     <div data-filter-group>
       <button class="chip" data-filter="travel">Travel</button>
       ...
       <div data-filter-items>
         <article data-tags="travel wellness">…</article>
   ---------------------------------------------------------------------- */

  function initFilters() {
    document.querySelectorAll("[data-filter-group]").forEach(function (group) {
      var chips = group.querySelectorAll("[data-filter]");
      var container = group.querySelector("[data-filter-items]");
      var status = group.querySelector("[data-filter-status]");
      if (!chips.length || !container) return;

      var items = Array.prototype.slice.call(container.children);

      function apply(value) {
        var shown = 0;
        items.forEach(function (item) {
          var tags = (item.getAttribute("data-tags") || "").split(/\s+/);
          var match = value === "all" || tags.indexOf(value) !== -1;
          item.hidden = !match;
          if (match) shown++;
        });
        chips.forEach(function (chip) {
          chip.setAttribute(
            "aria-pressed",
            String(chip.getAttribute("data-filter") === value)
          );
        });
        if (status) {
          status.textContent =
            shown + (shown === 1 ? " piece" : " pieces") +
            (value === "all" ? "" : " tagged " + value);
        }
      }

      chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
          apply(chip.getAttribute("data-filter"));
        });
      });

      var initial = group.querySelector('[data-filter][aria-pressed="true"]');
      apply(initial ? initial.getAttribute("data-filter") : "all");
    });
  }

  /* --- Scroll reveal ---------------------------------------------------- */

  function initReveal() {
    var targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-in");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );

    targets.forEach(function (el) {
      io.observe(el);
    });
  }

  /* --- Audience meters animate to their width -------------------------- */

  function initMeters() {
    var fills = document.querySelectorAll(".meter__fill");
    if (!fills.length || reduceMotion || !("IntersectionObserver" in window)) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = el.style.getPropertyValue("--pct");
          el.style.transition = "width .9s cubic-bezier(.22,.61,.36,1)";
          el.style.setProperty("--pct", "0%");
          requestAnimationFrame(function () {
            requestAnimationFrame(function () {
              el.style.setProperty("--pct", target);
            });
          });
          io.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );

    fills.forEach(function (el) {
      io.observe(el);
    });
  }

  /* --- Contact form -----------------------------------------------------
     No backend is wired up. Until one is, submitting composes an email in
     the visitor's mail client. Point data-endpoint at a real handler to
     switch to a normal POST — see README.
   ---------------------------------------------------------------------- */

  function initContactForm() {
    var form = document.querySelector("[data-contact-form]");
    if (!form) return;

    var status = form.querySelector("[data-form-status]");
    var endpoint = form.getAttribute("data-endpoint");
    if (endpoint) return; // let the browser POST it

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      var data = new FormData(form);
      var to = form.getAttribute("data-mailto") || "hello@manyshadesofjade.com";
      var subject = "Collaboration — " + (data.get("brand") || data.get("name") || "enquiry");
      var body = [
        "Name: " + (data.get("name") || ""),
        "Brand & email: " + (data.get("brand") || ""),
        "",
        data.get("message") || ""
      ].join("\n");

      window.location.href =
        "mailto:" + to +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      if (status) {
        status.removeAttribute("data-state");
        status.textContent = "Opening your mail app — if nothing happens, email " + to + " directly.";
      }
    });
  }

  /* --- Footer year ------------------------------------------------------ */

  function initYear() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  document.documentElement.classList.add("js");

  function boot() {
    // Tells the head-inline watchdog that JS arrived, so it leaves the
    // reveal styles in place instead of unhiding everything.
    document.documentElement.classList.add("js-ready");
    initNav();
    initHeader();
    initFilters();
    initReveal();
    initMeters();
    initContactForm();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
