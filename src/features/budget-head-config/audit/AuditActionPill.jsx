// AuditActionPill.jsx
import React from "react";
import { Box } from "@mui/material";
import { ACTION_CONFIG } from "./auditTrail.constants";

export default function AuditActionPill({ action }) {
  const cfg = ACTION_CONFIG[action] ?? ACTION_CONFIG.DRAFT;
  return (
    <Box
      component="span"
      sx={{
        display:         "inline-block",
        fontSize:        "10px",
        fontWeight:      700,
        padding:         "3px 10px",
        borderRadius:    "12px",
        whiteSpace:      "nowrap",
        letterSpacing:   "0.02em",
        backgroundColor: cfg.pillBg,
        color:           cfg.pillText,
        border:          `1px solid ${cfg.pillBorder}`,
      }}
    >
      {cfg.label}
    </Box>
  );
}
