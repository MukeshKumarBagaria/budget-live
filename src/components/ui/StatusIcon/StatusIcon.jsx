/**
 * StatusIcon — Reusable layered ring + icon component
 *
 * Matches the exact WorklistStats icon pattern:
 *   outer ring (halo) → inner filled circle → centered icon
 *
 * ─── Tones ────────────────────────────────────────────────────
 *  'success'  / 'approved'          → green
 *  'error'    / 'rejected' / 'delete' → red
 *  'warning'  / 'pending'           → yellow
 *  'hold'     / 'caution'           → orange/peach  ← new
 *  'info'     / 'total'             → blue
 *  'neutral'                        → grey
 *
 * ─── Sizes ────────────────────────────────────────────────────
 *  'xs'  28px  · 'sm'  34px  · 'md'  40px (default)
 *  'lg'  54px  · 'xl'  76px
 *
 * ─── Props ────────────────────────────────────────────────────
 * @param {React.ElementType}  icon
 * @param {string}             [tone='info']
 * @param {string}             [size='md']
 * @param {boolean}            [pulse=false]   animated halo pulse
 * @param {boolean}            [shadow=false]  tone-tinted drop shadow
 * @param {string}             [className]
 * @param {object}             [style]
 * @param {string}             [iconClassName]
 * @param {object}             [iconStyle]
 * @param {string}             [aria-label]
 */

import React from 'react';
import './StatusIcon.css';

// ── Tone → CSS modifier map ───────────────────────────────────
const TONE_MAP = {
  // green
  success:  'success',
  approved: 'success',
  // red
  error:    'error',
  rejected: 'error',
  delete:   'error',
  // yellow
  warning:  'warning',
  pending:  'warning',
  // orange / peach
  hold:     'hold',
  caution:  'hold',
  // blue
  info:     'info',
  total:    'info',
  // grey
  neutral:  'neutral',
  locked:   'neutral',
  disabled: 'neutral',
};

// ── Size → pixel dimensions ──────────────────────────────────
// outer = total component size (the halo ring)
// inner = filled circle size   (~70% of outer)
// icon  = icon font-size       (~42% of outer)
const SIZE_MAP = {
  xs: { outer: 28, inner: 20, icon: 12 },
  sm: { outer: 34, inner: 24, icon: 14 },
  md: { outer: 40, inner: 28, icon: 18 },
  lg: { outer: 54, inner: 38, icon: 22 },
  xl: { outer: 76, inner: 54, icon: 32 },
};

const StatusIcon = ({
  icon: Icon,
  tone = 'info',
  size = 'md',
  pulse = false,
  shadow = false,
  className = '',
  style = {},
  iconClassName = '',
  iconStyle = {},
  'aria-label': ariaLabel,
}) => {
  const resolvedTone = TONE_MAP[tone] || 'info';
  const { outer, inner, icon: iconSize } = SIZE_MAP[size] || SIZE_MAP.md;

  const rootClasses = [
    'status-icon',
    `status-icon--${resolvedTone}`,
    `status-icon--${size}`,
    pulse  ? 'status-icon--pulse'  : '',
    shadow ? 'status-icon--shadow' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <span
      className={rootClasses}
      style={{ width: outer, height: outer, ...style }}
      role="img"
      aria-label={ariaLabel || `${resolvedTone} status`}
    >
      <span
        className="status-icon__inner"
        style={{ width: inner, height: inner }}
      >
        {Icon && (
          <Icon
            className={`status-icon__icon ${iconClassName}`}
            style={{ fontSize: iconSize, width: iconSize, height: iconSize, ...iconStyle }}
          />
        )}
      </span>
    </span>
  );
};

export default StatusIcon;
export { TONE_MAP, SIZE_MAP };