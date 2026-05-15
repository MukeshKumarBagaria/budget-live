/**
 * Button — Reusable button component
 *
 * ─── Variants ─────────────────────────────────────────────────────
 *   'primary'    solid blue       (alias: 'submit')
 *   'secondary'  outlined blue
 *   'reset'      outlined dark
 *   'muted'      soft grey        (grey 100 background, dark text)
 *   'return'     solid yellow
 *   'draft'      solid green
 *   'hold'       solid orange
 *   'close'      outlined red
 *   'reject'     solid red-pink
 *   'delete'     solid dark red (destructive)
 *
 * ─── States ───────────────────────────────────────────────────────
 *   1. default   resting
 *   2. hover     :hover — lighter / brighter colour
 *   3. pressed   :active — darker / more saturated colour
 *   4. disabled  Mui-disabled — grey fill (xs: white + border)
 *   5. focused   :focus-visible — #A3D3F5 outline (all variants)
 *
 * ─── Size tokens ──────────────────────────────────────────────────
 *   size │  h   │  p(y/x)   │ gap │ font │  lh  │ icon │ minW
 *   xs   │ 29px │  4 /  8   │  4  │ 14px │ 21px │ 20px │ auto
 *   sm   │ 36px │  8 / 16   │  6  │ 14px │ 21px │ 20px │ auto
 *   md   │ 48px │ 12 / 24   │  6  │ 16px │ 24px │ 24px │ 140px ← DEFAULT
 *   lg   │ 56px │ 16 / 32   │  6  │ 18px │ 27px │ 28px │ 160px
 *   minWidth for md/lg collapses to 'auto' on xs/sm viewport breakpoints.
 *
 * ─── Width control ────────────────────────────────────────────────
 *   fullWidth={true}        → width: 100% (fills parent)
 *   sx={{ width: '200px' }} → explicit fixed width; overrides minWidth
 *   sx={{ minWidth: 'auto' }} → remove the size's minWidth constraint
 *   On mobile (xs/sm breakpoint) md/lg minWidth auto-collapses.
 *
 * ─── Props ────────────────────────────────────────────────────────
 * @param {'primary'|'secondary'|'reset'|'return'|'draft'|'hold'|'close'|'reject'|'delete'} [variant='primary']
 * @param {React.ElementType}    [icon]          Override default icon
 * @param {boolean}              [showIcon=true]
 * @param {'start'|'end'}        [iconPosition='start']
 * @param {boolean}              [disabled=false]
 * @param {boolean}              [fullWidth=false]
 * @param {'xs'|'sm'|'md'|'lg'} [size='md']
 * @param {function}             [onClick]
 * @param {object}               [sx]            MUI sx overrides
 */

import React from 'react';
import { Button as MuiButton, styled, useTheme, useMediaQuery } from '@mui/material';
import {
    MdCheckCircleOutline,
    MdHistory,
    MdArrowBack,
    MdOutlineSave,
    MdPauseCircleOutline,
    MdOutlineCancel,
    MdClose,
    MdDeleteOutline,
} from 'react-icons/md';
import './button.css';

// ─── Variant → CSS prefix + default icon ──────────────────────────
const BUTTON_VARIANTS = {
    primary:   { cssPrefix: 'primary',   icon: MdCheckCircleOutline },
    secondary: { cssPrefix: 'secondary', icon: null                 },
    reset:     { cssPrefix: 'reset',     icon: MdHistory            },
    muted:     { cssPrefix: 'muted',     icon: null                 },
    return:    { cssPrefix: 'return',    icon: MdArrowBack          },
    draft:     { cssPrefix: 'draft',     icon: MdOutlineSave        },
    hold:      { cssPrefix: 'hold',      icon: MdPauseCircleOutline },
    close:     { cssPrefix: 'close',     icon: MdOutlineCancel      },
    reject:    { cssPrefix: 'reject',    icon: MdClose              },
    delete:    { cssPrefix: 'delete',    icon: MdDeleteOutline      },
    // backward-compat alias
    submit:    { cssPrefix: 'primary',   icon: MdCheckCircleOutline },
};

// ─── Size config ───────────────────────────────────────────────────
// Each size has its own font-size, line-height, and icon-size.
// minWidth for md/lg collapses to auto on mobile via isMobile prop.
const SIZE_CONFIG = {
    xs: {
        key:        'xs',
        height:     'var(--btn-xs-height)',
        padding:    'var(--btn-xs-padding-y) var(--btn-xs-padding-x)',
        gap:        'var(--btn-xs-gap)',
        minWidth:   'var(--btn-xs-min-width)',
        fontSize:   'var(--btn-xs-font-size)',
        lineHeight: 'var(--btn-xs-line-height)',
        iconSize:   'var(--btn-xs-icon-size)',
        isXs:       true,
    },
    sm: {
        key:        'sm',
        height:     'var(--btn-sm-height)',
        padding:    'var(--btn-sm-padding-y) var(--btn-sm-padding-x)',
        gap:        'var(--btn-sm-gap)',
        minWidth:   'var(--btn-sm-min-width)',
        fontSize:   'var(--btn-sm-font-size)',
        lineHeight: 'var(--btn-sm-line-height)',
        iconSize:   'var(--btn-sm-icon-size)',
        isXs:       false,
    },
    md: {
        key:        'md',
        height:     'var(--btn-md-height)',
        padding:    'var(--btn-md-padding-y) var(--btn-md-padding-x)',
        gap:        'var(--btn-md-gap)',
        minWidth:   'var(--btn-md-min-width)',
        fontSize:   'var(--btn-md-font-size)',
        lineHeight: 'var(--btn-md-line-height)',
        iconSize:   'var(--btn-md-icon-size)',
        isXs:       false,
    },
    lg: {
        key:        'lg',
        height:     'var(--btn-lg-height)',
        padding:    'var(--btn-lg-padding-y) var(--btn-lg-padding-x)',
        gap:        'var(--btn-lg-gap)',
        minWidth:   'var(--btn-lg-min-width)',
        fontSize:   'var(--btn-lg-font-size)',
        lineHeight: 'var(--btn-lg-line-height)',
        iconSize:   'var(--btn-lg-icon-size)',
        isXs:       false,
    },
};

// ─── Styled MUI Button ─────────────────────────────────────────────
const StyledButton = styled(MuiButton, {
    shouldForwardProp: (prop) =>
        !['cssPrefix', 'sizeConfig', 'isMobile'].includes(prop),
})(({ cssPrefix, sizeConfig, isMobile }) => {
    const {
        height, padding, gap, minWidth,
        fontSize, lineHeight, iconSize, isXs,
    } = sizeConfig;

    // md/lg minWidth collapses on mobile viewport
    const resolvedMinWidth = !isXs && isMobile ? 'auto' : minWidth;

    return {
        /* ── Layout ── */
        height,
        minWidth:     resolvedMinWidth,
        padding,
        gap,
        borderRadius: 'var(--btn-radius)',

        /* ── Typography ── */
        textTransform: 'none',
        fontFamily:    'var(--btn-font-family)',
        fontWeight:    'var(--btn-font-weight)',
        fontSize,
        lineHeight,
        whiteSpace:    'nowrap',

        /* ── Default state ── */
        backgroundColor: `var(--btn-${cssPrefix}-bg)`,
        color:           `var(--btn-${cssPrefix}-text)`,
        border:          `var(--btn-${cssPrefix}-border, none)`,
        boxShadow:       'none',

        transition: [
            'background-color 0.18s ease',
            'color 0.18s ease',
            'border-color 0.18s ease',
            'box-shadow 0.18s ease',
        ].join(', '),

        /* ── Hover — colour change only, no movement ── */
        '&:hover': {
            backgroundColor: `var(--btn-${cssPrefix}-hover-bg)`,
            color:           `var(--btn-${cssPrefix}-hover-text)`,
            border:          `var(--btn-${cssPrefix}-hover-border, var(--btn-${cssPrefix}-border, none))`,
            boxShadow:       'none',
        },

        /* ── Pressed / active — colour change only ── */
        '&:active': {
            backgroundColor: `var(--btn-${cssPrefix}-pressed-bg)`,
            color:           `var(--btn-${cssPrefix}-pressed-text)`,
            border:          `var(--btn-${cssPrefix}-border, none)`,
            boxShadow:       'none',
        },

        /* ── Focused — #A3D3F5 ring, all variants and sizes ── */
        '&:focus-visible': {
            outline:       '2px solid var(--btn-focus-ring-color)',
            outlineOffset: '2px',
            boxShadow:     'none',
        },

        /* ── Disabled ── */
        '&.Mui-disabled': {
            backgroundColor: isXs ? 'var(--btn-xs-disabled-bg)'    : 'var(--btn-disabled-bg)',
            color:           isXs ? 'var(--btn-xs-disabled-text)'   : 'var(--btn-disabled-text)',
            border:          isXs ? 'var(--btn-xs-disabled-border)' : 'var(--btn-disabled-border, none)',
            boxShadow:       'none',
            cursor:          'default',
            pointerEvents:   'none',
            opacity:         1,
        },

        /* ── Icon ── */
        '& .MuiButton-startIcon, & .MuiButton-endIcon': {
            marginRight: 0,
            marginLeft:  0,
            display:     'flex',
            alignItems:  'center',
            '& svg': {
                fontSize: iconSize,
                width:    iconSize,
                height:   iconSize,
            },
        },
    };
});

// ─── Component ─────────────────────────────────────────────────────
const Button = ({
    variant = 'primary',
    icon,
    showIcon = true,
    iconPosition = 'start',
    disabled = false,
    onClick,
    fullWidth = false,
    size = 'md',
    children,
    sx = {},
    ...props
}) => {
     const theme    = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const config     = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary;
    const sizeConfig = SIZE_CONFIG[size]         || SIZE_CONFIG.md;

    // ── xs override: draft / hold / reject use their own token set ──
    const XS_VARIANT_OVERRIDES = new Set(['draft', 'hold', 'reject']);
    const cssPrefix =
        size === 'xs' && XS_VARIANT_OVERRIDES.has(variant)
            ? `xs-${config.cssPrefix}`   // e.g. "xs-draft", "xs-hold", "xs-reject"
            : config.cssPrefix;          // everything else unchanged

    const IconComponent = icon !== undefined ? icon : config.icon;
    const resolvedIcon  = showIcon && IconComponent ? <IconComponent /> : null;

    const startIcon = iconPosition === 'start' ? resolvedIcon : null;
    const endIcon   = iconPosition === 'end'   ? resolvedIcon : null;

    return (
        <StyledButton
            cssPrefix={cssPrefix}
            sizeConfig={sizeConfig}
            isMobile={isMobile}
            disabled={disabled}
            onClick={onClick}
            fullWidth={fullWidth}
            startIcon={startIcon}
            endIcon={endIcon}
            disableRipple={false}
            sx={sx}
            {...props}

        >
            {children}
        </StyledButton>
    );
};

export default Button;
export { BUTTON_VARIANTS, SIZE_CONFIG };