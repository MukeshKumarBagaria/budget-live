import React, { useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  List,
  ListItemButton,
  ListItemText,
  Typography,
  Paper,
} from "@mui/material";
import { ChevronRight } from "@mui/icons-material";
import { colors, semantic } from "../../../utils/theme/colors";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function isPathActive(path, location) {
  if (!path) return false;
  return (
    location.pathname === path ||
    location.pathname.startsWith(path + "/")
  );
}

function isGroupActive(children = [], location) {
  return children.some(
    (c) => isPathActive(c.path, location) || isGroupActive(c.children, location)
  );
}

// ─── Second-level floating panel (sub-submenu) ────────────────────────────────
function SubPanel({ items, anchorEl, topBound, onClose }) {
  const navigate = useNavigate();
  const location = useLocation();

  if (!anchorEl) return null;

  const rect = anchorEl.getBoundingClientRect();
  const screenH = window.innerHeight;
  const bottomMargin = 16;

  // Top: align to the hovered row's top, clamped to topBound
  const idealTop = rect.top;
  const top = Math.max(topBound ?? 16, idealTop);

  // Max height: from top down to screen bottom minus bottomMargin
  const maxH = screenH - top - bottomMargin;

  // Left: flush with the right edge of the row (= panel right edge)
  const left = rect.right + 4;

  return (
    <Paper
      elevation={0}
      onMouseLeave={onClose}
      sx={{
        position: "fixed",
        top,
        left,
        width: 250,
        maxHeight: maxH,
        overflowY: "auto",
        zIndex: 1500,
        borderRadius: "12px",
        border: `1px solid ${colors.grey[100]}`,
        boxShadow: `0 4px 20px rgba(0,0,0,0.10)`,
        py: 1.5,
        bgcolor: "#fff",
        "&::-webkit-scrollbar": { width: 4 },
        "&::-webkit-scrollbar-thumb": { borderRadius: 4, bgcolor: colors.grey[100] },
      }}
    >
      {items.map((item) => {
        const active = isPathActive(item.path, location);
        return (
          <ListItemButton
            key={item.text}
            onClick={() => navigate(item.path)}
            sx={{
              px: 2,
              py: 1,
              borderRadius: "8px",
              mx: 0.5,
              bgcolor: active ? semantic.primary : "transparent",
              color: active ? semantic.textOnDark : semantic.textPrimary,
              transition: "background 0.15s, color 0.15s",
              "&:hover": {
                bgcolor: active ? semantic.primaryHover : colors.blue[25],
                color: active ? semantic.textOnDark : semantic.textPrimary,
              },
            }}
          >
            <ListItemText
              primary={
                <Typography sx={{ fontSize: 13, fontWeight: active ? 600 : 400, color: "inherit" }}>
                  {item.text}
                </Typography>
              }
            />
          </ListItemButton>
        );
      })}
    </Paper>
  );
}

// ─── First-level floating panel (submenu) ─────────────────────────────────────
export default function FloatingSubmenu({ items, anchorEl, onMouseEnter, onMouseLeave, getTopBoundary }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [subPanel, setSubPanel] = useState({ open: false, items: [], el: null });
  const rowRefs = useRef({});

  if (!anchorEl) return null;

  const rect = anchorEl.getBoundingClientRect();
  const screenH = window.innerHeight;
  const bottomMargin = 16;
  const topBound = getTopBoundary ? getTopBoundary() : 16;

  // Center panel vertically on the hovered item, clamped to topBound above and screen bottom below
  const itemMid = rect.top + rect.height / 2;
  const idealTop = itemMid - 60;
  const top = Math.max(topBound, idealTop);
  const maxH = screenH - top - bottomMargin;

  return (
    <Paper
      elevation={0}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      sx={{
        position: "fixed",
        top,
        left: rect.right + 12,
        width: 250,
        maxHeight: maxH,
        overflowY: "auto",
        zIndex: 1400,
        borderRadius: "12px",
        border: `1px solid ${colors.grey[100]}`,
        boxShadow: `0 4px 20px rgba(0,0,0,0.10)`,
        py: 0.5,
        bgcolor: "#fff",
        "&::-webkit-scrollbar": { width: 4 },
        "&::-webkit-scrollbar-thumb": { borderRadius: 4, bgcolor: colors.grey[100] },
      }}
    >
      <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 0.25, p: 0.5 }}>
        {items.map((item) => {
          const hasChildren = Boolean(item.children?.length);
          const active = hasChildren
            ? isGroupActive(item.children, location)   // parent active if any child is active
            : isPathActive(item.path, location);

          const bgColor = active ? semantic.primary : "transparent";
          const textColor = active ? semantic.textOnDark : semantic.textPrimary;
          const hoverBg = active ? semantic.primaryHover : semantic.secondaryHover;
          const hoverColor = active ? semantic.textOnDark : semantic.textPrimary;

          return (
            <ListItemButton
              key={item.text}
              ref={(el) => (rowRefs.current[item.text] = el)}
              onMouseEnter={() => {
                if (hasChildren) {
                  setSubPanel({
                    open: true,
                    items: item.children,
                    el: rowRefs.current[item.text],
                  });
                } else {
                  setSubPanel({ open: false, items: [], el: null });
                }
              }}
              onClick={() => {
                if (!hasChildren && item.path) navigate(item.path);
              }}
              sx={{
                px: 2,
                py: 1,
                borderRadius: "8px",
                mx: 0.5,
                bgcolor: bgColor,
                color: textColor,
                transition: "background 0.15s, color 0.15s",
                "&:hover": {
                  bgcolor: hoverBg,
                  color: hoverColor,
                },
              }}
            >
              <ListItemText
                primary={
                  <Typography sx={{ fontSize: 13, fontWeight: active ? 600 : 400, color: "inherit" }}>
                    {item.text}
                  </Typography>
                }
              />
              {hasChildren && (
                <ChevronRight sx={{ fontSize: 16, color: "inherit", opacity: 0.6 }} />
              )}
            </ListItemButton>
          );
        })}
      </List>

      {/* Sub-panel */}
      {subPanel.open && (
        <SubPanel
          items={subPanel.items}
          anchorEl={subPanel.el}
          topBound={topBound}
          onClose={() => setSubPanel({ open: false, items: [], el: null })}
        />
      )}
    </Paper>
  );
}