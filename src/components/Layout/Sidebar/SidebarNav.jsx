import React, { useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Box,
  Tooltip,
} from "@mui/material";
import { ChevronRight, FiberManualRecord } from "@mui/icons-material";
import { colors, semantic } from "../../../utils/theme/colors";
import FloatingSubmenu from "./FloatingSubmenu";

// ─── Helpers ──────────────────────────────────────────────────────────────────
function isPathActive(path, location) {
  if (!path) return false;
  return location.pathname === path || location.pathname.startsWith(path + "/");
}

function isGroupActive(children = [], location) {
  return children.some((c) => isPathActive(c.path, location) || isGroupActive(c.children, location));
}

// ─── Single nav row ───────────────────────────────────────────────────────────
function NavItem({ item, collapsed, onHover, onLeave, isOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const hasChildren = Boolean(item.children?.length);

  const active =
    (item.path && isPathActive(item.path, location)) ||
    (hasChildren && isGroupActive(item.children, location));

  const handleClick = () => {
    if (!hasChildren && item.path) navigate(item.path);
  };

  // active   = a child route is currently active (solid primary bg)
  // isOpen   = submenu is hovering open but NOT active (subtle tint only)
  const bgColor = active
    ? semantic.primary
    : (isOpen ? colors.blue[25] : (collapsed ? "#E6E6E6" : "transparent"));

  const textColor = active ? semantic.textOnDark : semantic.textPrimary;
  const hoverBg = active ? semantic.primaryHover : (collapsed ? "#D1D5DB" : colors.blue[25]);
  const hoverColor = active ? semantic.textOnDark : semantic.textPrimary;

  const btn = (
    <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
      <ListItemButton
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
        onClick={handleClick}
        className={collapsed && !active ? "animate-delayed-bg" : ""}
        sx={{
          width: collapsed ? 32 : "100%",
          height: collapsed ? 32 : 41,
          minHeight: collapsed ? 32 : 41,
          borderRadius: collapsed ? "50%" : "10px",
          px: collapsed ? 0 : 1.5,
          py: 0,
          justifyContent: collapsed ? "center" : "flex-start",
          bgcolor: bgColor,
          color: textColor,
          transition: collapsed
            ? "width 0.22s ease, height 0.22s ease, min-height 0.22s ease, border-radius 0.22s ease"
            : "all 0.22s ease",
          "&:hover": {
            bgcolor: hoverBg,
            color: hoverColor,
          },
        }}
      >
        {/* Icon */}
        <ListItemIcon
          sx={{
            minWidth: collapsed ? "unset" : 38,
            color: "inherit",
            justifyContent: "center",
          }}
        >
          <item.icon sx={{ fontSize: 20 }} />
        </ListItemIcon>

        {/* Label — hidden when collapsed */}
        {!collapsed && (
          <>
            <ListItemText
              primary={
                <Typography sx={{ fontSize: 13.5, fontWeight: active ? 600 : 500, lineHeight: 1.3 }}>
                  {item.text}
                </Typography>
              }
            />

            {/* Count badge */}
            {item.count && (
              <Box
                sx={{
                  bgcolor: active ? "#FFC300" : colors.yellow[50],
                  px: 0.9,
                  py: 0.1,
                  borderRadius: "8px",
                  mr: hasChildren ? 0.5 : 0,
                }}
              >
                <Typography sx={{ fontSize: 11, color: active ? "#4D3B00" : colors.yellow[700], fontWeight: 700 }}>
                  {item.count}
                </Typography>
              </Box>
            )}

            {/* Arrow for items with children */}
            {hasChildren && (
              <ChevronRight
                sx={{
                  fontSize: 17,
                  color: "inherit",
                  opacity: 0.7,
                }}
              />
            )}
          </>
        )}
      </ListItemButton>
    </Box>
  );

  // Wrap in tooltip when collapsed
  return collapsed ? (
    <Tooltip
      title={item.text}
      placement="right"
      disableHoverListener={hasChildren}
      componentsProps={{
        tooltip: {
          sx: {
            bgcolor: '#E6E6E6',
            color: semantic.textPrimary,
            fontSize: '13px',
            fontWeight: 500,
            px: 1.5,
            py: 0.75,
            borderRadius: '6px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
          }
        }
      }}
    >
      {btn}
    </Tooltip>
  ) : btn;
}

// ─── SidebarNav ───────────────────────────────────────────────────────────────
export default function SidebarNav({ filteredItems, collapsed, getTopBoundary }) {
  const itemRefs = useRef({});
  const hideTimer = useRef(null);
  const [floating, setFloating] = useState({ key: null, items: [], anchorEl: null });

  const showSubmenu = (item) => {
    clearTimeout(hideTimer.current);
    if (item.children?.length) {
      // Item has children — show its submenu
      setFloating({
        key: item.text,
        items: item.children,
        anchorEl: itemRefs.current[item.text],
      });
    } else {
      // Item has no children — close any open submenu immediately
      setFloating({ key: null, items: [], anchorEl: null });
    }
  };

  const hideSubmenu = () => {
    hideTimer.current = setTimeout(() => {
      setFloating({ key: null, items: [], anchorEl: null });
    }, 120); // small delay so cursor can reach the panel
  };

  const keepSubmenu = () => {
    clearTimeout(hideTimer.current);
  };

  return (
    <>
      <List
        disablePadding
        sx={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          display: "flex",
          flexDirection: "column",
          gap: 3,
          px: "2px",
          "&::-webkit-scrollbar": { width: 3 },
          "&::-webkit-scrollbar-thumb": { borderRadius: 4, bgcolor: colors.grey[100] },
        }}
      >
        {filteredItems.map((item) => (
          <Box
            key={item.text}
            ref={(el) => (itemRefs.current[item.text] = el)}
          >
            <NavItem
              item={item}
              collapsed={collapsed}
              isOpen={floating.key === item.text}
              onHover={() => showSubmenu(item)}
              onLeave={hideSubmenu}
            />
          </Box>
        ))}

        {filteredItems.length === 0 && (
          <Box sx={{ textAlign: "center", py: 4, color: colors.grey[300] }}>
            <Typography sx={{ fontSize: 13 }}>No results</Typography>
          </Box>
        )}
      </List>

      {/* Floating submenu */}
      {floating.key && (
        <FloatingSubmenu
          items={floating.items}
          anchorEl={floating.anchorEl}
          onMouseEnter={keepSubmenu}
          onMouseLeave={hideSubmenu}
          getTopBoundary={getTopBoundary}
        />
      )}
    </>
  );
}