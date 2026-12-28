import { useEffect, useRef } from 'react';
import type { LangMode, ThemeMode } from '../types/gym';
import { translateText } from '../data/hindi';

const SKIP_SELECTOR = '#loginPage,script,style,#visMsg,#formMsg,#ntfCompose,#ntfDetail,.hi-long';

function parseColor(c: string): [number, number, number, number] | null {
  const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])] : null;
}

function luminance(r: number, g: number, b: number): number {
  const f = (x: number) => {
    const v = x / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function effectiveBg(el: Element): [number, number, number, number] | null {
  let cur: Element | null = el;
  const root = document.documentElement;
  while (cur && cur !== root) {
    const cs = getComputedStyle(cur);
    if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
    const c = parseColor(cs.backgroundColor);
    if (c && c[3] > 0.6) return c;
    cur = cur.parentElement;
  }
  return [255, 255, 255, 1];
}

/**
 * Mirrors the original index(88).html TreeWalker Hindi translation engine
 * and Day-mode contrast guard, made safe for React re-renders & live Supabase updates.
 */
export function useHindiAndContrast(lang: LangMode, theme: ThemeMode, contentTick: unknown) {
  const savedText = useRef(new WeakMap<Node, string>());
  const lastAppliedText = useRef(new WeakMap<Node, string>());
  const savedPlaceholders = useRef(new WeakMap<Element, string>());
  const contrastFixed = useRef(new Map<HTMLElement, string>());

  useEffect(() => {
    const root = document.documentElement;
    let isApplying = false;

    const applyContrastFix = () => {
      contrastFixed.current.forEach((orig, el) => {
        if (orig) el.style.color = orig;
        else el.style.removeProperty('color');
      });
      contrastFixed.current.clear();
      if (root.getAttribute('data-theme') !== 'light') return;
      document.querySelectorAll<HTMLElement>('body *').forEach((el) => {
        if (
          el.closest(
            '#home,#loginPage,script,style,svg,.btn,.btn-primary,.btn-ghost,.btn-wa,.lang-float,.theme-float,.badge-offer',
          )
        ) {
          return;
        }
        const hasOwnText = Array.from(el.childNodes).some(
          (n) => n.nodeType === Node.TEXT_NODE && (n.nodeValue || '').trim().length > 1,
        );
        if (!hasOwnText) return;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return;
        const fg = parseColor(cs.color);
        if (!fg) return;
        const bg = effectiveBg(el);
        if (!bg) return;
        const l1 = luminance(fg[0], fg[1], fg[2]);
        const l2 = luminance(bg[0], bg[1], bg[2]);
        const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio >= 3) return;
        const next = l2 > 0.5 ? (l1 > 0.35 ? '#111827' : '#b91c1c') : '#f5f5f5';
        contrastFixed.current.set(el, el.style.color || '');
        el.style.setProperty('color', next, 'important');
      });
    };

    const applyTranslation = () => {
      isApplying = true;
      try {
        // 1. Text nodes via TreeWalker
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            const parent = node.parentElement;
            if (!parent || parent.closest(SKIP_SELECTOR)) return NodeFilter.FILTER_REJECT;
            // Don't overwrite the language toggle button itself
            if (parent.closest('#langFloat')) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          },
        });

        const nodes: Text[] = [];
        let cur: Node | null;
        while ((cur = walker.nextNode())) nodes.push(cur as Text);

        for (const node of nodes) {
          const currentVal = node.nodeValue ?? '';
          const lastVal = lastAppliedText.current.get(node);
          // If node changed outside our translator (React update), capture fresh English source
          if (!savedText.current.has(node) || (lastVal !== undefined && currentVal !== lastVal)) {
            savedText.current.set(node, currentVal);
          }
          const source = savedText.current.get(node) ?? currentVal;
          const trimmed = source.trim();
          if (!trimmed) continue;

          let nextVal = source;
          if (lang === 'hi') {
            const lead = source.match(/^\s*/)?.[0] ?? '';
            const trail = source.match(/\s*$/)?.[0] ?? '';
            const translated = translateText(trimmed, 'hi');
            nextVal = lead + translated + trail;
          }
          if (node.nodeValue !== nextVal) {
            node.nodeValue = nextVal;
          }
          lastAppliedText.current.set(node, nextVal);
        }

        // 2. Placeholders on inputs/textareas
        document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[placeholder], textarea[placeholder]').forEach((el) => {
          if (el.closest(SKIP_SELECTOR)) return;
          if (!savedPlaceholders.current.has(el)) {
            savedPlaceholders.current.set(el, el.placeholder);
          }
          const orig = savedPlaceholders.current.get(el) || '';
          el.placeholder = lang === 'hi' ? translateText(orig, 'hi') : orig;
        });

        applyContrastFix();
      } finally {
        isApplying = false;
      }
    };

    applyTranslation();
    const tId = window.setTimeout(applyTranslation, 120);

    let obsTimer: number | null = null;
    const observer = new MutationObserver(() => {
      if (isApplying) return;
      if (obsTimer) window.clearTimeout(obsTimer);
      obsTimer = window.setTimeout(applyTranslation, 80);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    return () => {
      window.clearTimeout(tId);
      if (obsTimer) window.clearTimeout(obsTimer);
      observer.disconnect();
    };
  }, [lang, theme, contentTick]);
}
