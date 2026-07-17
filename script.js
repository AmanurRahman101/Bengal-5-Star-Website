const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-nav]");
const allNavLinks = [...document.querySelectorAll(".site-nav a")];
const navLinks = allNavLinks.filter((link) => link.getAttribute("href")?.startsWith("#"));
const year = document.querySelector("[data-year]");
const currentPage = document.body.dataset.page;

document.querySelector(`[data-page-link="${currentPage}"]`)?.classList.add("is-active");
document.querySelector(`[data-page-link="${currentPage}"]`)?.setAttribute("aria-current", "page");

if (year) {
  year.textContent = new Date().getFullYear();
}

const setMenuState = (isOpen) => {
  if (!menuToggle || !navigation) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  navigation.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
};

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  setMenuState(isOpen);
});

allNavLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuState(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenuState(false);
    menuToggle.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 800) setMenuState(false);
});

const updateHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleEntry = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visibleEntry) return;

      navLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${visibleEntry.target.id}`;
        link.classList.toggle("is-active", isActive);
        if (isActive) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    },
    {
      rootMargin: "-25% 0px -60%",
      threshold: [0, 0.2, 0.5],
    },
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}

const initMotion = () => {
  if (!window.gsap || !window.ScrollTrigger) return;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const media = gsap.matchMedia();

  media.add(
    {
      motionOK: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 801px)",
    },
    (context) => {
      const { motionOK, desktop } = context.conditions;

      if (!motionOK) {
        gsap.set([".reveal", ".reveal-card"], { clearProps: "all" });
        return;
      }

      const heroTimeline = gsap.timeline({ defaults: { duration: 0.85, ease: "power3.out" } });

      heroTimeline.from(".site-header", {
        y: -28,
        autoAlpha: 0,
        clearProps: "transform,opacity,visibility",
      });

      if (document.querySelector(".hero")) {
        heroTimeline
          .from(".hero-eyebrow", { y: 18, autoAlpha: 0 }, "-=0.35")
          .from(".hero h1", { yPercent: 18, autoAlpha: 0, duration: 1.05 }, "-=0.55")
          .from(".hero-lead", { y: 24, autoAlpha: 0 }, "-=0.65")
          .from(".hero-actions > *", { y: 18, autoAlpha: 0, stagger: 0.1 }, "-=0.55")
          .from(
            ".command-field",
            {
              x: desktop ? 65 : 0,
              y: desktop ? 0 : 40,
              scale: 0.96,
              autoAlpha: 0,
              duration: 1.15,
            },
            "-=1",
          )
          .from(".hero-index", { autoAlpha: 0 }, "-=0.4");

        gsap.to(".radar-line", { rotation: 360, duration: 7, ease: "none", repeat: -1 });
        gsap.to(".shield-outline-one", { rotation: 360, duration: 34, ease: "none", repeat: -1 });
        gsap.to(".shield-outline-two", { rotation: -360, duration: 46, ease: "none", repeat: -1 });
        gsap.to(".status-dot", { scale: 1.45, duration: 1.25, ease: "sine.inOut", repeat: -1, yoyo: true });
        gsap.to(".hero-logo", {
          y: desktop ? 18 : 10,
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });
      } else {
        const pageHero = document.querySelector(".page-hero, .contact-page-hero");
        heroTimeline
          .from(".hero-eyebrow", { y: 18, autoAlpha: 0 }, "-=0.35")
          .from(
            ".page-hero h1, .contact-page-hero h1",
            { yPercent: 16, autoAlpha: 0, duration: 1.05 },
            "-=0.55",
          )
          .from(".page-intro, .contact-page-copy > p:last-child", { y: 22, autoAlpha: 0 }, "-=0.6")
          .from(".page-hero-mark, .scope-dial, .value-counter, .contact-options", {
            x: desktop ? 48 : 0,
            y: desktop ? 0 : 30,
            autoAlpha: 0,
            duration: 1,
          }, "-=0.8");

        if (pageHero && document.querySelector(".scope-dial")) {
          gsap.to(".scope-dial i", { rotation: 330, duration: 12, ease: "none", repeat: -1 });
        }
      }

      ScrollTrigger.batch(".reveal", {
        start: "top 88%",
        once: true,
        onEnter: (elements) =>
          gsap.from(elements, {
            y: 42,
            autoAlpha: 0,
            duration: 0.85,
            stagger: 0.08,
            ease: "power3.out",
            overwrite: "auto",
          }),
      });

      ScrollTrigger.batch(".reveal-card", {
        start: "top 90%",
        once: true,
        interval: 0.08,
        batchMax: desktop ? 4 : 2,
        onEnter: (elements) =>
          gsap.from(elements, {
            y: 48,
            autoAlpha: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power2.out",
            overwrite: "auto",
          }),
      });

      if (desktop) {
        gsap.to(".strength-rings", {
          rotation: 90,
          scrollTrigger: {
            trigger: ".strength",
            start: "top bottom",
            end: "bottom top",
            scrub: 1.3,
          },
        });

        gsap.to(".contact-grid", {
          xPercent: 5,
          scrollTrigger: {
            trigger: ".contact",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      }
    },
  );

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMotion, { once: true });
} else {
  initMotion();
}
