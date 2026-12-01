'use client';

import { useEffect } from 'react';

/**
 * Effets de lumière et de relief 3D, par délégation d'événements (un seul écouteur, aucune charge par carte).
 * Désactivé au tactile et avec « réduire les animations ». Ne modifie jamais la mise en page (variables CSS + transform).
 */
export function GlassFx() {
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    let raf = 0;
    let current: HTMLElement | null = null;
    const apply = (el: HTMLElement, x: number, y: number) => {
      const r = el.getBoundingClientRect();
      const px = (x - r.left) / r.width, py = (y - r.top) / r.height;
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      if (el.matches('.card, .hero-card')) {
        el.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${((0.5 - py) * 9).toFixed(2)}deg`);
      }
      if (el.matches('.frame')) {
        el.style.setProperty('--zx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--zy', `${(py * 100).toFixed(1)}%`);
      }
    };
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.card, .hero-card, .frame, .btn, .ticker-item');
      if (current && current !== el) reset(current);
      current = el;
      if (!el) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => apply(el, e.clientX, e.clientY));
    };
    const reset = (el: HTMLElement) => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); };
    const leave = () => { if (current) reset(current); current = null; };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
  }, []);
  return null;
}
