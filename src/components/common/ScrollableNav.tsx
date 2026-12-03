import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface ScrollableNavProps {
  ariaLabel: string;
  activeKey: string | number;
  role?: 'tablist' | 'navigation';
  className?: string;
  listClassName?: string;
  fadeSurface?: 'surface' | 'subtle' | 'page';
  children: React.ReactNode;
}

/**
 * Reusable single-row horizontal scrollable navigation component (V2.1).
 * - Supports mobile touch swipe, tablet touch, trackpad horizontal scroll, and keyboard arrow navigation.
 * - Automatically scrolls the currently active item into view without affecting page vertical scrolling.
 * - Dynamically displays subtle left/right edge fade hints when overflow is scrollable.
 * - Respects prefers-reduced-motion.
 */
export const ScrollableNav: React.FC<ScrollableNavProps> = ({
  ariaLabel,
  activeKey,
  role = 'tablist',
  className = '',
  listClassName = '',
  fadeSurface = 'surface',
  children,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateEdgeHints = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);
  }, []);

  // Keep edge hints accurate on resize and content changes
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateEdgeHints();

    const ro = new ResizeObserver(() => updateEdgeHints());
    ro.observe(el);
    window.addEventListener('resize', updateEdgeHints);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateEdgeHints);
    };
  }, [updateEdgeHints, children]);

  // Smoothly scroll the active item into view whenever activeKey changes
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const activeEl = el.querySelector<HTMLElement>(
      '.is-active, [aria-selected="true"], [aria-current="page"]'
    );
    if (!activeEl) {
      updateEdgeHints();
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Only scroll horizontally inside the container — never jump the page vertically
    const targetLeft =
      activeEl.offsetLeft - el.clientWidth / 2 + activeEl.offsetWidth / 2;
    const clampedLeft = Math.max(
      0,
      Math.min(el.scrollWidth - el.clientWidth, targetLeft)
    );

    if (typeof el.scrollTo === 'function') {
      el.scrollTo({
        left: clampedLeft,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    } else {
      el.scrollLeft = clampedLeft;
    }

    // Re-check fades after scroll settles
    const t = window.setTimeout(updateEdgeHints, prefersReduced ? 20 : 280);
    return () => window.clearTimeout(t);
  }, [activeKey, updateEdgeHints]);

  // Keyboard accessibility: ArrowLeft / ArrowRight / Home / End
  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const el = scrollerRef.current;
    if (!el) return;
    const items = Array.from(
      el.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]')
    );
    if (items.length === 0) return;

    const currentIdx = items.findIndex((item) => item === document.activeElement);
    if (currentIdx === -1) return;

    e.preventDefault();
    let nextIdx = currentIdx;
    if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % items.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (currentIdx - 1 + items.length) % items.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = items.length - 1;

    const nextEl = items[nextIdx];
    nextEl.focus();
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    nextEl.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      className={`snav-wrap snav-fade-${fadeSurface} ${
        canScrollLeft ? 'has-left-fade' : ''
      } ${canScrollRight ? 'has-right-fade' : ''} ${className}`}
    >
      <div
        ref={scrollerRef}
        className={`snav-scroller ${listClassName}`}
        role={role}
        aria-label={ariaLabel}
        onScroll={updateEdgeHints}
        onKeyDown={handleKeyDown}
      >
        {children}
      </div>
    </div>
  );
};
