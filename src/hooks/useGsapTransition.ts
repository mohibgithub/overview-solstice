import gsap from 'gsap';
import { RefObject, useEffect } from 'react';

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Subtle, snappy stagger on `.gsap-panel` descendants whenever `triggerKey` changes.
 * Keeps content immediately visible so tab switches feel instant rather than loading.
 */
export function usePageTransition(
  containerRef: RefObject<HTMLElement | null>,
  triggerKey: string
): void {
  useEffect(() => {
    const root = containerRef.current;
    if (!root || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const panels = root.querySelectorAll('.gsap-panel');
      if (panels.length > 0) {
        gsap.fromTo(
          panels,
          { opacity: 0.92, y: 6 },
          {
            opacity: 1,
            y: 0,
            duration: 0.18,
            stagger: { amount: 0.06, from: 'start' },
            ease: 'power2.out',
            force3D: true,
            overwrite: 'auto',
            clearProps: 'transform,opacity',
          }
        );
      } else {
        gsap.fromTo(
          root,
          { opacity: 0.92, y: 5 },
          {
            opacity: 1,
            y: 0,
            duration: 0.16,
            ease: 'power2.out',
            force3D: true,
            overwrite: 'auto',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [containerRef, triggerKey]);
}

/**
 * Animates a modal dialog card crisply when `isOpen` becomes true.
 */
export function useModalEntrance(
  modalRef: RefObject<HTMLElement | null>,
  isOpen: boolean
): void {
  useEffect(() => {
    const el = modalRef.current;
    if (!isOpen || !el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0.9, scale: 0.98, y: 6 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.15,
          ease: 'power2.out',
          force3D: true,
          overwrite: 'auto',
          clearProps: 'transform,opacity',
        }
      );
    }, el);

    return () => ctx.revert();
  }, [modalRef, isOpen]);
}
