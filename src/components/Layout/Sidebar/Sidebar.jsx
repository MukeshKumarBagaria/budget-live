import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  InputBase,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  Search,
  HelpOutline,
  ChevronLeft,
  ChevronRight,
} from "@mui/icons-material";
import { colors, semantic } from "../../../utils/theme/colors";
import { getNavItems } from "./navItems";
import SidebarNav from "./SidebarNav";
import { useCurrentUser } from "../../../hooks/useCurrentUser";

export default function Sidebar({ collapsed, onToggle }) {
  const navigate = useNavigate();
  const { role } = useCurrentUser();
  const [search, setSearch] = useState("");
  const searchRef = React.useRef(null);            // ← ref on search bar

  const navItems = getNavItems(role);
  const filteredItems = navItems.filter((item) =>
    item?.text?.toLowerCase().includes(search.toLowerCase())
  );

  // Bottom edge of search bar = top boundary for floating panel
  const getTopBoundary = () => {
    if (!searchRef.current) return 10;
    return searchRef.current.getBoundingClientRect().bottom + 28;
  };

  return (
    <Box
      sx={{
        width: collapsed ? 64 : 250,
        minWidth: collapsed ? 64 : 250,
        height: "100%",
        bgcolor: "#fff",
        borderRadius: "0 16px 16px 0",
        boxShadow: `2px 0 12px rgba(0,0,0,0.07)`,
        p: "10px",
        display: "flex",
        flexDirection: "column",
        gap: 1,
        overflow: "visible",
        transition: "width 0.22s ease, min-width 0.22s ease",
        position: "relative",
      }}
    >
      {/* ── Toggle button ── */}
      <IconButton
        onClick={onToggle}
        sx={{
          position: "absolute",
          top: 10,
          right: -16,
          zIndex: 1400,
          bgcolor: "#FFC300",
          color: "#4D3B00",
          width: 32,
          height: 32,
          boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          "&:hover": { bgcolor: "#E6B000" },
        }}
      >
        {collapsed
          ? <ChevronRight sx={{ fontSize: 20 }} />
          : <ChevronLeft sx={{ fontSize: 20 }} />
        }
      </IconButton>

      {/* Spacer for top padding since toggle is now absolute */}
      <Box sx={{ height: 36 }} />

      {/* ── Search ── */}
      {!collapsed ? (
        <Box
          ref={searchRef}
          sx={{
            display: "flex",
            alignItems: "center",
            bgcolor: colors.grey[25],
            borderRadius: "8px",
            px: 1.25,
            py: 0.6,
            gap: 3,
            mb: 3
          }}
        >
          <Search sx={{ color: colors.grey[300], fontSize: 16 }} />
          <InputBase
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ fontSize: 13, flex: 1, color: semantic.textPrimary }}
          />
        </Box>
      ) : (
        <Box
          className="animate-delayed-fade"
          sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}
          ref={searchRef}
        >
          <Box sx={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            bgcolor: '#E6E6E6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Search sx={{ color: colors.grey[500], fontSize: 16 }} />
          </Box>
        </Box>
      )}

      {/* ── Nav items ── */}
      <SidebarNav filteredItems={filteredItems} collapsed={collapsed} getTopBoundary={getTopBoundary} />

      {/* ── Footer ── */}
      <Box sx={{ borderTop: `1px solid ${colors.grey[100]}`, pt: 1 }}>
        {collapsed ? (
          <Tooltip
            title="Help & Information"
            placement="right"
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
            <Box className="animate-delayed-fade" sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
              <ListItemButton
                onClick={() => navigate("/help")}
                sx={{
                  width: 32,
                  height: 32,
                  minHeight: 32,
                  borderRadius: "50%",
                  px: 0,
                  py: 0,
                  justifyContent: "center",
                  bgcolor: '#E6E6E6',
                  color: semantic.textSecondary,
                  transition: "background 0.15s, color 0.15s",
                  "&:hover": { bgcolor: "#D1D5DB", color: semantic.primary },
                }}
              >
                <HelpOutline sx={{ fontSize: 20 }} />
              </ListItemButton>
            </Box>
          </Tooltip>
        ) : (
          <ListItemButton
            onClick={() => navigate("/help")}
            sx={{
              borderRadius: "10px",
              px: 1.5,
              py: 0.85,
              color: semantic.textSecondary,
              "&:hover": { bgcolor: colors.blue[10], color: semantic.primary },
            }}
          >
            <ListItemIcon sx={{ minWidth: 38, color: "inherit" }}>
              <HelpOutline sx={{ fontSize: 20 }} />
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography sx={{ fontSize: 13, fontWeight: 500 }}>
                  Help & Information
                </Typography>
              }
            />
          </ListItemButton>
        )}
      </Box>
    </Box>
  );
}