// AuditAvatar.jsx
import React from "react";
import { Box } from "@mui/material";
import { ROLE_CONFIG, getInitials } from "./auditTrail.constants";

export default function AuditAvatar({ name, role }) {
  const cfg = ROLE_CONFIG[role] ?? ROLE_CONFIG.CREATOR;
  return (
    <Box
      sx={{
        width:           32,
        height:          32,
        borderRadius:    "50%",
        backgroundColor: cfg.avatarBg,
        color:           cfg.avatarText,
        fontSize:        "11px",
        fontWeight:      700,
        display:         "flex",
        alignItems:      "center",
        justifyContent:  "center",
        flexShrink:      0,
        fontFamily:      "inherit",
        userSelect:      "none",
      }}
    >
      {getInitials(name)}
    </Box>
  );
}
