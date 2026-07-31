/* ==========================================================================
   RAPTURE READINESS BUNDLE — SCRIPT
   Vanilla JS only. No dependencies.
   Sections: countdown timer, scroll-reveal, counters, accordion,
             smooth scroll, sticky mobile CTA, exit-intent modal.
   ========================================================================== */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------------
     FOOTER YEAR
  --------------------------------------------------------------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------------
     EVERGREEN COUNTDOWN TIMER
     Instead of storing a fixed deadline, the countdown is derived from a
     repeating window of the current time. This means it always shows a
     "ticking down" timer and restarts automatically forever, with no
     stored state and no server needed.
  --------------------------------------------------------------------- */
  var COUNTDOWN_WINDOW_MS = 2 * 60 * 60 * 1000; // 2-hour evergreen cycle

  var cdHours = document.getElementById("cd-hours");
  var cdMinutes = document.getElementById("cd-minutes");
  var cdSeconds = document.getElementById("cd-seconds");

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function updateCountdown() {
    if (!cdHours || !cdMinutes || !cdSeconds) return;
    var elapsedInWindow = Date.now() % COUNTDOWN_WINDOW_MS;
    var remainingMs = COUNTDOWN_WINDOW_MS - elapsedInWindow;

    var totalSeconds = Math.floor(remainingMs / 1000);
    var hours = Math.floor(totalSeconds / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;

    cdHours.textContent = pad(hours);
    cdMinutes.textContent = pad(minutes);
    cdSeconds.textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------------------------------------------------------------------
     SCROLL REVEAL (IntersectionObserver)
  --------------------------------------------------------------------- */
  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // No IntersectionObserver support, or user prefers reduced motion —
    // just show everything immediately.
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------------------------------------------------------------------
     COUNTER ANIMATION (hero stat chips)
  --------------------------------------------------------------------- */
  function animateCounter(el, target, duration) {
    if (prefersReducedMotion) {
      el.textContent = target.toLocaleString();
      return;
    }
    var startTime = null;
    function step(timestamp) {
      if (startTime === null) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString();
      }
    }
    window.requestAnimationFrame(step);
  }

  var counterPages = document.getElementById("counter-pages");
  var counterReaders = document.getElementById("counter-readers");
  var countersStarted = false;

  if (counterPages && counterReaders && "IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !countersStarted) {
            countersStarted = true;
            animateCounter(counterPages, 120, 1400);
            animateCounter(counterReaders, 15000, 1800);
            counterObserver.disconnect();
          }
        });
      },
      { threshold: 0.4 }
    );
    counterObserver.observe(counterPages);
  } else if (counterPages && counterReaders) {
    counterPages.textContent = "120";
    counterReaders.textContent = "15,000";
  }

  /* ---------------------------------------------------------------------
     FAQ ACCORDION
  --------------------------------------------------------------------- */
  var triggers = document.querySelectorAll(".accordion-trigger");

  triggers.forEach(function (trigger) {
    var panel = document.getElementById(trigger.getAttribute("aria-controls"));
    if (!panel) return;

    trigger.addEventListener("click", function () {
      var isOpen = trigger.getAttribute("aria-expanded") === "true";

      // Close any other open panel for a clean single-open accordion.
      triggers.forEach(function (otherTrigger) {
        if (otherTrigger !== trigger) {
          otherTrigger.setAttribute("aria-expanded", "false");
          var otherPanel = document.getElementById(otherTrigger.getAttribute("aria-controls"));
          if (otherPanel) otherPanel.style.maxHeight = null;
        }
      });

      if (isOpen) {
        trigger.setAttribute("aria-expanded", "false");
        panel.style.maxHeight = null;
      } else {
        trigger.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  /* ---------------------------------------------------------------------
     STICKY MOBILE CTA
     Appears once the hero has scrolled out of view, hides again near the
     very top of the page.
  --------------------------------------------------------------------- */
  var stickyCta = document.getElementById("stickyCta");
  var hero = document.getElementById("hero");

  if (stickyCta && hero && "IntersectionObserver" in window) {
    var heroObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            stickyCta.classList.remove("visible");
          } else {
            stickyCta.classList.add("visible");
          }
        });
      },
      { threshold: 0 }
    );
    heroObserver.observe(hero);
  }

  /* ---------------------------------------------------------------------
     EXIT-INTENT MODAL
     Fires once per browser session when the cursor leaves the top of the
     viewport, offering a friendly reminder — no misleading claims, no
     fake discounts.
  --------------------------------------------------------------------- */
  var exitModal = document.getElementById("exitModal");
  var exitModalClose = document.getElementById("exitModalClose");
  var exitModalDismiss = document.getElementById("exitModalDismiss");
  var exitShown = false;

  function showExitModal() {
    if (exitShown || !exitModal) return;
    var alreadySeen = sessionStorage.getItem("rrb_exit_shown");
    if (alreadySeen) return;

    exitShown = true;
    exitModal.hidden = false;
    sessionStorage.setItem("rrb_exit_shown", "1");
    document.body.style.overflow = "hidden";
  }

  function hideExitModal() {
    if (!exitModal) return;
    exitModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.addEventListener("mouseout", function (event) {
    if (!event.relatedTarget && event.clientY <= 0) {
      showExitModal();
    }
  });

  if (exitModalClose) exitModalClose.addEventListener("click", hideExitModal);
  if (exitModalDismiss) exitModalDismiss.addEventListener("click", hideExitModal);
  if (exitModal) {
    exitModal.addEventListener("click", function (event) {
      if (event.target === exitModal) hideExitModal();
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && exitModal && !exitModal.hidden) hideExitModal();
  });

  /* ---------------------------------------------------------------------
     HEADER SHADOW ON SCROLL
  --------------------------------------------------------------------- */
  var header = document.getElementById("siteHeader");
  if (header) {
    window.addEventListener(
      "scroll",
      function () {
        if (window.scrollY > 12) {
          header.style.boxShadow = "0 8px 24px -18px rgba(14,32,54,0.35)";
        } else {
          header.style.boxShadow = "none";
        }
      },
      { passive: true }
    );
  }
})();
