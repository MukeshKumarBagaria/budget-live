import React from "react";
import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import { getFieldLabel, formatActiveStatusAuditValue } from "./auditTrail.constants";

const displayValue = (fieldKeyOrLabel, raw) => {
  if (raw == null || raw === "") return null;
  const label = getFieldLabel(fieldKeyOrLabel);
  if (label === "Active Status") return formatActiveStatusAuditValue(raw) ?? String(raw);
  return String(raw);
};

export default function AuditFieldDiff({ changes }) {
  if (!changes || changes.length === 0) return null;

  return (
    <Box sx={{ border: "1px solid #D9D9D9", borderRadius: "6px", overflow: "hidden", fontSize: "11px" }}>
      {/* Header */}
      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", backgroundColor: "#F2F2F2", borderBottom: "1px solid #D9D9D9" }}>
        {["Field", "Old value", "New value"].map((h) => (
          <Typography key={h} sx={{ fontSize: "10px", fontWeight: 700, color: "#808080", padding: "5px 10px", letterSpacing: "0.04em", textTransform: "uppercase" }}>
            {h}
          </Typography>
        ))}
      </Box>
      {changes.map((c, i) => (
        <Box key={i} sx={{
          display: "grid", gridTemplateColumns: "1fr 1fr 1fr",
          borderBottom: i < changes.length - 1 ? "1px solid #F2F2F2" : "none",
          "&:hover": { backgroundColor: "#F6FAFD" },
        }}>
          <Typography sx={{ fontSize: "11px", fontWeight: 600, color: "#262626", padding: "7px 10px", wordBreak: "break-word" }}>
            {getFieldLabel(c.field)}
          </Typography>
          <Box sx={{ padding: "7px 10px" }}>
            {c.old_value != null && c.old_value !== ""
              ? <Typography component="span" sx={{ fontSize: "11px", color: "#570F13", backgroundColor: "#F7D4D5", padding: "1px 7px", borderRadius: "4px", display: "inline-block", wordBreak: "break-all" }}>{displayValue(c.field, c.old_value)}</Typography>
              : <Typography component="span" sx={{ fontSize: "11px", color: "#BFBFBF", fontStyle: "italic" }}>not set</Typography>
            }
          </Box>
          <Box sx={{ padding: "7px 10px" }}>
            {c.new_value != null && c.new_value !== ""
              ? <Typography component="span" sx={{ fontSize: "11px", color: "#1B410B", backgroundColor: "#DEF7D4", padding: "1px 7px", borderRadius: "4px", display: "inline-block", wordBreak: "break-all" }}>{displayValue(c.field, c.new_value)}</Typography>
              : <Typography component="span" sx={{ fontSize: "11px", color: "#BFBFBF", fontStyle: "italic" }}>not set</Typography>
            }
          </Box>
        </Box>
      ))}
    </Box>
  );
}

AuditFieldDiff.propTypes = {
  changes: PropTypes.arrayOf(PropTypes.shape({ field: PropTypes.string.isRequired, old_value: PropTypes.string, new_value: PropTypes.string })),
};
