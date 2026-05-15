/**
 * CarouselTabs — Generic, fully reusable horizontal scrolling tab carousel
 *
 * src/components/ui/CarouselTabs/CarouselTabs.jsx
 *
 * ─── Default rendering ────────────────────────────────────────────────────────
 * Uses your Button component:
 *   • variant="primary"    when the tab is active
 *   • variant="secondary" when the tab is inactive
 *
 * ─── Custom rendering ─────────────────────────────────────────────────────────
 * Pass renderTab={({ item, isActive, onClick, index }) => <YourNode />}
 * for full control — render anything: MUI Chips, custom pills, icon tabs, etc.
 *
 * ─── Props ────────────────────────────────────────────────────────────────────
 * @param {Array}      items                       Array of data items (any shape)
 * @param {*}          activeId                    Currently active item key
 * @param {function}   onChange                    (id) => void
 * @param {function}   [getKey]                    (item) => id   — default: item.id
 * @param {function}   [getLabel]                  (item) => str  — default: item.label
 * @param {function}   [renderTab]                 Custom renderer: ({ item, isActive, onClick, index }) => ReactNode
 * @param {number}     [scrollStep=220]            Pixels scrolled per arrow click
 * @param {string}     [gap="16px"]                CSS gap between tabs
 * @param {string}     [containerPadding="0"]      Padding around the scroll track
 * @param {boolean}    [showArrows=true]            Show/hide nav arrows
 * @param {boolean}    [showArrowsOnlyWhenOverflow=true]  Auto-hide when all tabs fit
 * @param {string}     [className]                 Extra class on root element
 * @param {object}     [style]                     Inline style on root element
 * @param {object}     [defaultTabSx]              Extra MUI sx overrides for the default Button tabs
 */

import React, { useRef, useCallback, useEffect, useState } from 'react';
import { Button } from '../Button';
import './CarouselTabs.css';

// ─── Arrow button ─────────────────────────────────────────────────────────────
const ArrowButton = ({ direction, onClick, disabled }) => (
  <button
    type="button"
    className={`carousel-tabs__arrow ${disabled ? 'carousel-tabs__arrow--disabled' : ''}`}
    onClick={onClick}
    disabled={disabled}
    aria-label={direction === 'left' ? 'Scroll left' : 'Scroll right'}
  >
    {direction === 'left' ? (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    ) : (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18l6-6-6-6" />
      </svg>
    )}
  </button>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const CarouselTabs = ({
  items = [],
  activeId,
  onChange,
  getKey = (item) => item.id,
  getLabel = (item) => item.label,
  renderTab,
  scrollStep = 220,
  gap = '36px',
  containerPadding = '0',
  showArrows = true,
  showArrowsOnlyWhenOverflow = true,
  className = '',
  style = {},
  defaultTabSx = {},
}) => {
  const trackRef = useRef(null);
  const tabRefs = useRef({});
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);

  // ── Scroll state ─────────────────────────────────────────────────────────
  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const overflow = el.scrollWidth > el.clientWidth + 4;
    setIsOverflowing(overflow);
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener('scroll', updateScrollState, { passive: true });
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      ro.disconnect();
    };
  }, [updateScrollState, items]);

  // ── Auto-scroll active tab into view ─────────────────────────────────────
  useEffect(() => {
    const activeEl = tabRefs.current[activeId];
    if (!activeEl) return;
    activeEl.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
  }, [activeId]);

  const scrollBy = (direction) => {
    trackRef.current?.scrollBy({ left: direction * scrollStep, behavior: 'smooth' });
  };

  // ── Keyboard: left/right arrow keys cycle through tabs ───────────────────
  const handleKeyDown = (e) => {
    const keys = items.map(getKey);
    const idx = keys.indexOf(activeId);
    if (e.key === 'ArrowRight' && idx < keys.length - 1) onChange(keys[idx + 1]);
    else if (e.key === 'ArrowLeft' && idx > 0) onChange(keys[idx - 1]);
  };

  const shouldShowArrows = showArrows && (!showArrowsOnlyWhenOverflow || isOverflowing);

  return (
    <div
      className={`carousel-tabs ${className}`}
      style={style}
      role="tablist"
    >
      {shouldShowArrows && (
        <ArrowButton direction="left" onClick={() => scrollBy(-1)} disabled={!canScrollLeft} />
      )}

      <div
        ref={trackRef}
        className="carousel-tabs__track"
        style={{ gap, padding: containerPadding }}
        onKeyDown={handleKeyDown}
      >
        {items.map((item, index) => {
          const key = getKey(item);
          const isActive = key === activeId;
          const handleClick = () => onChange(key);

          return (
            <div
              key={key}
              ref={(el) => { tabRefs.current[key] = el; }}
              className="carousel-tabs__tab-wrapper"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
            >
              {renderTab ? (
                renderTab({ item, isActive, onClick: handleClick, index })
              ) : (
                // ── Default: Button (primary = active, secondary = inactive) ──
                <Button
                  variant={isActive ? 'primary' : 'secondary'}
                  size="medium"
                  showIcon={false}
                 
                  onClick={handleClick}
                >
                  {getLabel(item)}
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {shouldShowArrows && (
        <ArrowButton direction="right" onClick={() => scrollBy(1)} disabled={!canScrollRight} />
      )}
    </div>
  );
};

export default CarouselTabs;