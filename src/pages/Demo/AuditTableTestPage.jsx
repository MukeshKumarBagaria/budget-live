// AuditTableTestPage.jsx
// Place this in:  src/pages/AuditTableTestPage.jsx
// ─────────────────────────────────────────────────────────────────
// Add one temporary route to test with mock data:
//
//   import AuditTableTestPage from "./pages/AuditTableTestPage";
//   <Route path="/test/audit-table" element={<AuditTableTestPage />} />
//
// Then visit:  http://localhost:3000/test/audit-table
// ─────────────────────────────────────────────────────────────────

import React, { useState } from "react";
import { Box, Typography, Button } from "@mui/material";

import AuditTrailTable from "../../features/budget-head-config/audit";
import { MOCK_EMPTY, MOCK_CLEAN, MOCK_MULTI } from "../../features/budget-head-config/audit/auditTrail.mockdata";

const SCENARIOS = [
  {
    key:         "empty",
    label:       "Empty",
    description: "No entries — record not yet submitted",
    entries:     MOCK_EMPTY,
    loading:     false,
    error:       null,
  },
  {
    key:         "clean",
    label:       "Clean pass",
    description: "3 rows — Submitted → Forwarded → Approved, no reverts",
    entries:     MOCK_CLEAN,
    loading:     false,
    error:       null,
  },
  {
    key:         "multi",
    label:       "Multi-revert",
    description: "9 rows — multiple reverts, field changes, final approval",
    entries:     MOCK_MULTI,
    loading:     false,
    error:       null,
  },
  {
    key:         "loading",
    label:       "Loading",
    description: "Skeleton rows while fetching from API",
    entries:     [],
    loading:     true,
    error:       null,
  },
  {
    key:         "error",
    label:       "Error",
    description: "Error banner when API call fails",
    entries:     [],
    loading:     false,
    error:       "Failed to load audit trail (HTTP 500)",
  },
];

export default function AuditTableTestPage() {
  const [activeKey, setActiveKey] = useState("multi");
  const sc = SCENARIOS.find((s) => s.key === activeKey);

  return (
    <Box
      sx={{
        minHeight:  "100vh",
        background: "#F0F3F8",
        padding:    "24px",
        fontFamily: "'Noto Sans', 'Inter', sans-serif",
      }}
    >
      {/* Test chrome header */}
      <Box
        sx={{
          background:   "#1B6498",
          borderRadius: "10px",
          padding:      "14px 20px",
          marginBottom: "16px",
          display:      "flex",
          alignItems:   "center",
          gap:          "12px",
          flexWrap:     "wrap",
        }}
      >
        <Typography sx={{ color: "#fff", fontWeight: 700, fontSize: "14px", flex: 1 }}>
          AuditTrailTable — Scenario Test
        </Typography>
        <Box sx={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {SCENARIOS.map((s) => (
            <Button
              key={s.key}
              size="small"
              onClick={() => setActiveKey(s.key)}
              sx={{
                fontSize:        "11px",
                fontWeight:      600,
                textTransform:   "none",
                padding:         "4px 12px",
                borderRadius:    "6px",
                border:          `1px solid ${activeKey === s.key ? "#fff" : "rgba(255,255,255,0.35)"}`,
                color:           activeKey === s.key ? "#1B6498" : "#fff",
                backgroundColor: activeKey === s.key ? "#fff" : "transparent",
                "&:hover": {
                  backgroundColor: activeKey === s.key ? "#fff" : "rgba(255,255,255,0.12)",
                  borderColor: "#fff",
                },
              }}
            >
              {s.label}
            </Button>
          ))}
        </Box>
      </Box>

      {/* Scenario description */}
      <Box
        sx={{
          background:   "#FFF3CC",
          border:       "1px solid #FFE799",
          borderRadius: "8px",
          padding:      "9px 16px",
          marginBottom: "20px",
          display:      "flex",
          alignItems:   "center",
          gap:          "8px",
          flexWrap:     "wrap",
        }}
      >
        <Typography sx={{ fontSize: "12px", fontWeight: 700, color: "#664E00" }}>
          Scenario:
        </Typography>
        <Typography sx={{ fontSize: "12px", color: "#664E00", flex: 1 }}>
          {sc.description}
        </Typography>
        <Typography sx={{ fontSize: "11px", color: "#8A6D0F" }}>
          {sc.entries.length} {sc.entries.length === 1 ? "entry" : "entries"}
        </Typography>
      </Box>

      {/* The component */}
      <Box
        sx={{
          background:   "#fff",
          border:       "1px solid #D9D9D9",
          borderRadius: "12px",
          padding:      "24px",
        }}
      >
        <AuditTrailTable
          entries={sc.entries}
          loading={sc.loading}
          error={sc.error}
          title="Audit Trail"
        />
      </Box>
    </Box>
  );
}