import { useEffect } from 'react';

/**
 * Adds smooth compositor-only reveal animation to sections, cards, and images
 * as they enter the viewport. Respects prefers-reduced-motion.
 */
export function useScrollReveal(deps: unknown) {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.card, .gallery-item, .rule, .bmi-card, .tool-panel, .visit-card, .hours-card, .location-wrap, .faq-item, .about-media',
      ),
    );
    if (!targets.length) return;

    if (reduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('ff-in-view'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('ff-in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );

    targets.forEach((el, idx) => {
      if (!el.classList.contains('ff-in-view')) {
        el.classList.add('ff-reveal-init');
        el.style.transitionDelay = `${(idx % 4) * 55}ms`;
      }
      observer.observe(el);
    });

    // Safety fallback: ensure nothing stays hidden even if observer misses
    const fallback = window.setTimeout(() => {
      targets.forEach((el) => el.classList.add('ff-in-view'));
    }, 1400);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, [deps]);
}
