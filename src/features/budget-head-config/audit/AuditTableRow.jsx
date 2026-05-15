// AuditTableRow.jsx
import React, { useState } from "react";
import { Box, Typography, TableRow, TableCell } from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

import { colors } from "../../../utils/theme";
import { ROLE_CONFIG, formatTimestamp } from "./auditTrail.constants";
import AuditAvatar      from "./AuditAvatar";
import AuditActionPill  from "./AuditActionPill";
import AuditFieldDiff   from "./AuditFieldDiff";

export default function AuditTableRow({ entry, index }) {
  const [diffOpen, setDiffOpen] = useState(false);

  const hasChanges  = Array.isArray(entry.fieldChanges) && entry.fieldChanges.length > 0;
  const roleCfg     = ROLE_CONFIG[entry.actorRole] ?? ROLE_CONFIG.CREATOR;

  // Cell sx shared
  const cellSx = {
    padding:     "10px 14px",
    fontSize:    "12px",
    color:       colors.text.darkPrimary,
    borderBottom: "none",          // we handle borders on the wrapper
    verticalAlign: "middle",
  };

  return (
    <>
      {/* ── Main data row ──────────────────────────────────── */}
      <TableRow
        onClick={hasChanges ? () => setDiffOpen((p) => !p) : undefined}
        sx={{
          cursor:          hasChanges ? "pointer" : "default",
          borderBottom:    diffOpen ? "none" : `1px solid ${colors.grey[50]}`,
          backgroundColor: diffOpen ? colors.blue[10] : "#fff",
          transition:      "background-color 0.15s ease",
          "&:hover":       {
            backgroundColor: hasChanges ? colors.blue[10] : colors.grey[25],
          },
          "&:last-child td": { borderBottom: "none" },
        }}
      >
        {/* # */}
        <TableCell sx={{ ...cellSx, color: colors.grey[300], fontWeight: 600, width: "36px" }}>
          {index + 1}
        </TableCell>

        {/* User */}
        <TableCell sx={{ ...cellSx }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <AuditAvatar name={entry.actorUsername} role={entry.actorRole} />
            <Box>
              <Typography sx={{ fontSize: "12px", fontWeight: 600, color: colors.text.darkPrimary, lineHeight: 1.2 }}>
                {entry.actorUsername}
              </Typography>
              <Typography sx={{ fontSize: "10px", color: colors.grey[400], mt: "2px" }}>
                {roleCfg.label}
              </Typography>
            </Box>
          </Box>
        </TableCell>

        {/* Action */}
        <TableCell sx={{ ...cellSx, width: "110px" }}>
          <AuditActionPill action={entry.action} />
        </TableCell>

        {/* Changes */}
        <TableCell sx={{ ...cellSx, width: "130px" }}>
          {hasChanges ? (
            <Box
              sx={{
                display:      "inline-flex",
                alignItems:   "center",
                gap:          "4px",
                fontSize:     "12px",
                fontWeight:   600,
                color:        colors.blue[500],
                borderBottom: `1px dashed ${colors.blue[200]}`,
              }}
            >
              <KeyboardArrowDownIcon
                sx={{
                  fontSize:   "15px",
                  transition: "transform 0.18s ease",
                  transform:  diffOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
              />
              {entry.fieldChanges.length} field{entry.fieldChanges.length !== 1 ? "s" : ""}
            </Box>
          ) : (
            <Typography sx={{ fontSize: "12px", color: colors.grey[200] }}>—</Typography>
          )}
        </TableCell>

        {/* Timestamp */}
        <TableCell
          sx={{
            ...cellSx,
            fontSize:  "11px",
            color:     colors.grey[300],
            whiteSpace: "nowrap",
            width:      "150px",
            display:    { xs: "none", md: "table-cell" },
          }}
        >
          {formatTimestamp(entry.actionTimestamp)}
        </TableCell>

        {/* Remarks */}
        <TableCell sx={{ ...cellSx, maxWidth: "200px" }}>
          <Typography
            sx={{
              fontSize:     "12px",
              color:        colors.grey[500],
              whiteSpace:   "nowrap",
              overflow:     "hidden",
              textOverflow: "ellipsis",
              maxWidth:     "200px",
            }}
            title={entry.remarks ?? ""}
          >
            {entry.remarks ?? <span style={{ color: colors.grey[200] }}>—</span>}
          </Typography>
        </TableCell>
      </TableRow>

      {/* ── Expanded diff row ──────────────────────────────── */}
      {hasChanges && (
        <TableRow sx={{ backgroundColor: colors.blue[10] }}>
          <TableCell
            colSpan={6}
            sx={{ padding: 0, borderBottom: `1px solid ${colors.grey[50]}` }}
          >
            <AuditFieldDiff changes={entry.fieldChanges} open={diffOpen} />
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
