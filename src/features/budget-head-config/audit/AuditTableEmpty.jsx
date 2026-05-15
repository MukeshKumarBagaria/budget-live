// AuditTableEmpty.jsx
import React from "react";
import { Box, Typography } from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import { colors } from "../../../utils/theme";

export default function AuditTableEmpty() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 24px",
        textAlign: "center",
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: "50%",
          backgroundColor: colors.blue[10],
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "14px",
        }}
      >
        <HistoryIcon sx={{ color: colors.blue[300], fontSize: "24px" }} />
      </Box>
      <Typography sx={{ fontSize: "14px", fontWeight: 600, color: colors.text.darkPrimary, mb: "6px" }}>
        No audit history yet
      </Typography>
      <Typography sx={{ fontSize: "12px", color: colors.grey[400], lineHeight: 1.6 }}>
        Actions on this record will appear here
        <br />
        once the workflow begins.
      </Typography>
    </Box>
  );
}
