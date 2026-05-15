/**
 * colors.js — Design System Color Tokens
 * Single source of truth from Figma.
 * Import this anywhere: muiTheme.js, inline styles, etc.
 */

export const colors = {
  // ─── Primary / Blue ───────────────────────────────────
  blue: {
    10:  "#F6FAFD",
    25:  "#E5F4FF",
    50:  "#CDEAFE",
    100: "#A3D3F5",
    200: "#71BDF4",
    300: "#309CE8",
    400: "#1D81C9",
    500: "#1B6498", // Base Color
    600: "#1B557E",
    700: "#1A4666",
    800: "#17384F",
    900: "#132939",
    950: "#0E1B25",
  },

  // ─── Accent / Yellow ──────────────────────────────────
  yellow: {
    25:  "#FFF9E5",
    50:  "#FFF3CC",
    100: "#FFE799",
    200: "#FFDB66",
    300: "#FFCF33",
    400: "#FFC91A",
    500: "#FFC300", // Base Color
    600: "#DAA90B",
    700: "#8A6D0F",
    800: "#664E00",
    900: "#4D3B00",
    950: "#332700",
  },

  // ─── Accent / Green (Submit for Approval) ─────────────
  green: {
    base:   "#358217",
    50:     "#DEF7D4",
    100:    "#BDF0A8",
    200:    "#7AE052",
    300:    "#59D926",
    400:    "#358217",
    500:    "#2C6C13",
    600:    "#24570F",
    700:    "#1B410B",
    800:    "#122B08",
  },

  // ─── Accent / Red (Close / Reject) ────────────────────
  red: {
    base:   "#B8141D",
    50:     "#F7D4D5",
    100:    "#F0A8AC",
    200:    "#E87D82",
    300:    "#E05259",
    400:    "#D9262F",
    500:    "#B8141D",
    600:    "#6C1318",
    700:    "#570F13",
    800:    "#410B0E",
    900:    "#2B0809",
  },

  // ─── Accent / Orange (Reset) ──────────────────────────
  orange: {
    base:   "#FF6A00",
    50:     "#FFF0E5",
    100:    "#FFE1CC",
    200:    "#FFC399",
    300:    "#FFA666",
    400:    "#FF8833",
    500:    "#FF6A00",
    600:    "#662A00",
    700:    "#4C2000",
  },

  // ─── Neutral / Grey ───────────────────────────────────
  grey: {
    0:    "#2E2E2E",
    25:   "#F7F7F7",
    50:   "#F2F2F2",
    100:  "#D9D9D9",
    200:  "#BFBFBF",
    300:  "#999999",
    400:  "#808080",
    500:  "#666666",
    600:  "#4D4D4D",
    700:  "#404040",
    800:  "#333333",
    900:  "#292929",
    950:  "#1F1F1F",
  },

  // ─── Text ─────────────────────────────────────────────
  text: {
    whitePrimary:   "#FFFFFF",
    whiteSecondary: "#E6E6E6",
    darkPrimary:    "#262626",
    darkSecondary:  "#808080",
  },
};

// ─── Semantic aliases ──────────────────────────────────
export const semantic = {
  primary:         colors.blue[500],
  primaryHover:    colors.blue[600],
  primaryLight:    colors.blue[50],
  secondaryHover : colors.text.whiteSecondary,
  success:         colors.green.base,
  warning:         colors.yellow[500],
  error:           colors.red.base,
  info:            colors.blue[300],
  disabled:        colors.grey[300],
  border:          colors.grey[200],
  bgLight:         "#FFFFFF",
  bgDark:          colors.grey[900],
  textPrimary:     colors.text.darkPrimary,
  textSecondary:   colors.text.darkSecondary,
  textOnDark:      colors.text.whitePrimary,
  textOnDarkMuted: colors.text.whiteSecondary,
};
