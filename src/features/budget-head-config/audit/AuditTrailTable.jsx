// AuditTrailTable.jsx
// ─────────────────────────────────────────────────────────────────
// Self-contained audit trail table component.
// Only external dependency: MUI + @mui/icons-material
//
// Props:
//   entries  {Array}   – raw API rows (snake_case or camelCase, auto-normalised)
//   loading  {boolean} – show skeleton rows while fetching
//   error    {string}  – show error banner if non-null
//   title    {string}  – section heading (default: "Audit Trail")
// ─────────────────────────────────────────────────────────────────

import React, { useState, useMemo, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableContainer,
  Collapse,
  Skeleton,
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import HistoryIcon from "@mui/icons-material/History";

import { SectionTitle } from "../../../components/ui/SectionTitle";
import Pagination from "../../../components/ui/Pagination/Pagination.jsx";
import {
  ACTION_CONFIG,
  ROLE_CONFIG,
  getInitials,
  formatTimestamp,
  normalizeEntry,
} from "./auditTrail.constants";

// ─────────────────────────────────────────────────────────────────
// TABLE HEADER CELL
// ─────────────────────────────────────────────────────────────────
function TH({ children, width, align }) {
  return (
    <TableCell
      align={align || "left"}
      sx={{
        width: width || "auto",
        backgroundColor: "#1B6498",
        color: "#A3D3F5",
        fontSize: "14px",
        fontWeight: 700,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
        padding: "20px 16px",
        whiteSpace: "nowrap",
        borderBottom: "none",
        lineHeight: 1,
      }}
    >
      {children}
    </TableCell>
  );
}

// ─────────────────────────────────────────────────────────────────
// FIELD DIFF TABLE  (renders inside the expanded collapse row)
// ─────────────────────────────────────────────────────────────────
function FieldDiff({ changes }) {
  return (
    <Box
      sx={{
        border: "1px solid #D9D9D9",
        borderRadius: "8px",
        overflow: "hidden",
        backgroundColor: "#fff",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          backgroundColor: "#F2F2F2",
          borderBottom: "1px solid #D9D9D9",
        }}
      >
        {["Field", "Old value", "New value"].map((h) => (
          <Typography
            key={h}
            sx={{
              fontSize: "13px",
              fontWeight: 700,
              color: "#808080",
              padding: "7px 12px",
              letterSpacing: "0.05em",
              textTransform: "uppercase",
            }}
          >
            {h}
          </Typography>
        ))}
      </Box>

      {/* Rows */}
      {changes.map((c, i) => (
        <Box
          key={i}
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            borderBottom: i < changes.length - 1 ? "1px solid #F2F2F2" : "none",
            "&:hover": { backgroundColor: "#F6FAFD" },
          }}
        >
          {/* Field name */}
          <Typography
            sx={{
              fontSize: "13px",
              fontWeight: 600,
              color: "#262626",
              padding: "8px 12px",
              wordBreak: "break-word",
            }}
          >
            {c.field}
          </Typography>

          {/* Old value */}
          <Box sx={{ padding: "8px 12px", display: "flex", alignItems: "center" }}>
            {c.old_value ? (
              <Typography
                component="span"
                sx={{
                  fontSize: "13px",
                  color: "#570F13",
                  backgroundColor: "#F7D4D5",
                  padding: "2px 8px",
                  borderRadius: "4px",
                  wordBreak: "break-all",
                }}
              >
                {c.old_value}
              </Typography>
            ) : (
              <Typography
                component="span"
                sx={{ fontSize: "13px", color: "#BFBFBF", fontStyle: "italic" }}
              >
                not set
              </Typography>
            )}
          </Box>

          {/* New value */}
          <Box sx={{ padding: "8px 12px", display: "flex", alignItems: "center" }}>
            <Typography
              component="span"
              sx={{
                fontSize: "13px",
                color: "#1B410B",
                backgroundColor: "#DEF7D4",
                padding: "2px 8px",
                borderRadius: "4px",
                wordBreak: "break-all",
              }}
            >
              {c.new_value ?? "—"}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────
// SINGLE AUDIT ROW  (data row + optional expandable diff row)
// ─────────────────────────────────────────────────────────────────
function AuditRow({ entry, index, isOpen, onToggle }) {
  const actionCfg = ACTION_CONFIG[entry.action] || ACTION_CONFIG.DRAFT;
  const roleCfg = ROLE_CONFIG[entry.actorRole] || ROLE_CONFIG.CREATOR;
  const hasChanges = Array.isArray(entry.fieldChanges) && entry.fieldChanges.length > 0;
  const initials = getInitials(entry.actorUsername);

  const cellBase = {
    fontSize: "14px",
    color: "#262626",
    padding: "10px 14px",
    borderBottom: "1px solid #F2F2F2",
    verticalAlign: "middle",
  };

  return (
    <>
      {/* ── Data row ──────────────────────────────────── */}
      <TableRow
        onClick={hasChanges ? onToggle : undefined}
        sx={{
          cursor: hasChanges ? "pointer" : "default",
          transition: "background-color 0.12s ease",
          backgroundColor: isOpen ? "#F6FAFD" : "#fff",
          "&:hover": { backgroundColor: hasChanges ? "#E5F4FF" : "#F6FAFD" },
          // left accent bar using box shadow on first cell
          "& td:first-of-type": {
            boxShadow: `inset 3px 0 0 ${actionCfg.accentColor}`,
          },
        }}
      >
        {/* Serial # */}
        <TableCell sx={{ ...cellBase, color: "#BFBFBF", fontWeight: 700, fontSize: "13px", width: "40px" }}>
          {index + 1}
        </TableCell>

        {/* User */}
        <TableCell sx={{ ...cellBase, width: "180px" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
            {/* Avatar */}
            <Box
              sx={{
                width: 30,
                height: 30,
                borderRadius: "50%",
                backgroundColor: roleCfg.avatarBg,
                color: roleCfg.avatarText,
                fontSize: "13px",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                fontFamily: "inherit",
                userSelect: "none",
              }}
            >
              {initials}
            </Box>
            {/* Name + role */}
            <Box>
              <Typography
                sx={{ fontSize: "14px", fontWeight: 600, color: "#262626", lineHeight: 1.2 }}
              >
                {entry.actorUsername}
              </Typography>
              <Typography sx={{ fontSize: "13px", color: "#808080", marginTop: "2px" }}>
                {roleCfg.label}
              </Typography>
            </Box>
          </Box>
        </TableCell>

        {/* Action pill */}
        <TableCell sx={{ ...cellBase, width: "110px" }}>
          <Box
            component="span"
            sx={{
              display: "inline-block",
              fontSize: "12px",
              fontWeight: 600,
              padding: "4px 10px",
              borderRadius: "12px",
              letterSpacing: "0.02em",
              whiteSpace: "nowrap",
              backgroundColor: actionCfg.pillBg,
              color: actionCfg.pillText,
              border: `1px solid ${actionCfg.pillBorder}`,
            }}
          >
            {actionCfg.label}
          </Box>
        </TableCell>

        {/* Changes */}
        <TableCell sx={{ ...cellBase, width: "90px" }}>
          {hasChanges ? (
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: "3px",
                fontSize: "13px",
                fontWeight: 600,
                color: "#1D81C9",
                borderBottom: "1px dashed #71BDF4",
                userSelect: "none",
              }}
            >
              <KeyboardArrowDownIcon
                sx={{
                  fontSize: "15px",
                  transition: "transform 0.18s ease",
                  transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                }}
              />
              {entry.fieldChanges.length} field{entry.fieldChanges.length !== 1 ? "s" : ""}
            </Box>
          ) : (
            <Typography sx={{ fontSize: "13px", color: "#D9D9D9" }}>—</Typography>
          )}
        </TableCell>

        {/* Timestamp */}
        <TableCell sx={{ ...cellBase, width: "155px", whiteSpace: "nowrap" }}>
          <Typography sx={{ fontSize: "13px", color: "#808080" }}>
            {formatTimestamp(entry.actionTimestamp)}
          </Typography>
        </TableCell>

        {/* Remarks */}
        <TableCell sx={{ ...cellBase }}>
          {entry.remarks ? (
            <Box
              sx={{
                borderLeft: "2px solid #FFC300",
                backgroundColor: "#FFF9E5",
                borderRadius: "0 4px 4px 0",
                padding: "4px 10px",
              }}
            >
              <Typography
                sx={{
                  fontSize: "13px",
                  color: "#4D4D4D",
                  lineHeight: 1.5,
                  fontStyle: "italic",
                }}
              >
                {entry.remarks}
              </Typography>
            </Box>
          ) : (
            <Typography sx={{ fontSize: "13px", color: "#D9D9D9" }}>—</Typography>
          )}
        </TableCell>
      </TableRow>

      {/* ── Expanded diff row ──────────────────────────── */}
      {hasChanges && (
        <TableRow>
          <TableCell
            colSpan={6}
            sx={{
              padding: 0,
              borderBottom: isOpen ? "1px solid #CDEAFE" : "none",
              backgroundColor: "#F6FAFD",
            }}
          >
            <Collapse in={isOpen} timeout={180} unmountOnExit>
              <Box sx={{ padding: "10px 14px 14px 52px" }}>
                {/* Diff heading */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    marginBottom: "8px",
                  }}
                >
                  <Box
                    sx={{
                      width: "3px",
                      height: "13px",
                      backgroundColor: "#FFC300",
                      borderRadius: "2px",
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#1B6498",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    Field changes by {entry.actorUsername}
                  </Typography>
                </Box>
                <FieldDiff changes={entry.fieldChanges} />
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────
// SKELETON  (loading state — 4 placeholder rows)
// ─────────────────────────────────────────────────────────────────
function AuditSkeleton() {
  const widths = [30, 150, 80, 70, 120, 180];
  return (
    <>
      {[0, 1, 2, 3].map((row) => (
        <TableRow key={row}>
          {widths.map((w, col) => (
            <TableCell
              key={col}
              sx={{ padding: "12px 14px", borderBottom: "1px solid #F2F2F2" }}
            >
              <Skeleton variant="rounded" width={w} height={14} sx={{ borderRadius: "4px" }} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────
// EMPTY STATE
// ─────────────────────────────────────────────────────────────────
function AuditEmptyState() {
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
          backgroundColor: "#E5F4FF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "14px",
        }}
      >
        <HistoryIcon sx={{ color: "#309CE8", fontSize: "24px" }} />
      </Box>
      <Typography
        sx={{ fontSize: "14px", fontWeight: 600, color: "#262626", marginBottom: "6px" }}
      >
        No audit history yet
      </Typography>
      <Typography sx={{ fontSize: "13px", color: "#808080", lineHeight: 1.6 }}>
        Actions on this record will appear here
        <br />
        once the workflow begins.
      </Typography>
    </Box>
  );
}

// ─────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────
export default function AuditTrailTable({
  entries = [],
  loading = false,
  error = null,
  title = "Audit Trail",
}) {
  // Track which rows have their diff panel open  { [auditId]: true }
  const [openRows, setOpenRows] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const toggleRow = (id) =>
    setOpenRows((prev) => ({ ...prev, [id]: !prev[id] }));

  // Normalise once when entries change
  const rows = useMemo(
    () => entries.map((e, i) => normalizeEntry(e, i)),
    [entries]
  );
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pageStart = (currentPage - 1) * pageSize;
  const pagedRows = rows.slice(pageStart, pageStart + pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [entries]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  return (
    <Box sx={{ width: "100%", fontFamily: "'Noto Sans', 'Inter', sans-serif" }}>

      {/* ── Section heading ─────────────────────────────── */}
      <Box sx={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>

        <SectionTitle title={title} sx={{marginTop : 0}} />
      </Box>

      {/* ── Table card ──────────────────────────────────── */}
      <Box
        sx={{
          border: "1px solid #D9D9D9",
          borderRadius: "10px",
          overflow: "hidden",
          backgroundColor: "#fff",
        }}
      >
        {/* Error banner */}
        {error && (
          <Box
            sx={{
              backgroundColor: "#F7D4D5",
              borderBottom: "1px solid #F0A8AC",
              padding: "10px 16px",
              fontSize: "14px",
              fontWeight: 500,
              color: "#570F13",
            }}
          >
            Could not load audit trail — {error}
          </Box>
        )}

        <TableContainer sx={{ overflowX: "auto" }}>
          <Table sx={{ minWidth: 620, borderCollapse: "collapse" }}>

            {/* Head */}
            <TableHead>
              <TableRow>
                <TH width="40px">#</TH>
                <TH width="180px">User</TH>
                <TH width="120px">Action</TH>
                <TH width="90px">Changes</TH>
                <TH width="178px">Timestamp</TH>
                <TH>Remarks</TH>
              </TableRow>
            </TableHead>

            {/* Body */}
            <TableBody>
              {loading ? (
                <AuditSkeleton />
              ) : rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} sx={{ padding: 0, borderBottom: "none" }}>
                    <AuditEmptyState />
                  </TableCell>
                </TableRow>
              ) : (
                pagedRows.map((entry, idx) => (
                  <AuditRow
                    key={entry.auditId}
                    entry={entry}
                    index={pageStart + idx}
                    isOpen={!!openRows[entry.auditId]}
                    onToggle={() => toggleRow(entry.auditId)}
                  />
                ))
              )}
            </TableBody>

          </Table>
        </TableContainer>
      </Box>

      {!loading && rows.length > pageSize && (
        <Box sx={{ marginTop: "16px", display: "flex", justifyContent: "flex-end" }}>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onChange={setCurrentPage}
          />
        </Box>
      )}
    </Box>
  );
}

AuditTrailTable.propTypes = {
  entries: PropTypes.array,
  loading: PropTypes.bool,
  error: PropTypes.string,
  title: PropTypes.string,
};