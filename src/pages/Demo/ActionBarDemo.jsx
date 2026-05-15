import React, { useState } from 'react';
import { Box, Typography, Divider } from '@mui/material';
import ActionBar from '../../components/ui/ActionBar/ActionBar';
import Button from '../../components/ui/Button/Button';

// ─── Small helpers ────────────────────────────────────────────────

/** Labelled demo section */
const Section = ({ title, description, children }) => (
    <Box sx={{ mb: 5 }}>
        <Typography
            sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 0.5 }}
        >
            {title}
        </Typography>
        {description && (
            <Typography sx={{ fontSize: '13px', color: '#808080', mb: 2, lineHeight: 1.6 }}>
                {description}
            </Typography>
        )}
        {children}
    </Box>
);

/** Inline code badge */
const Code = ({ children }) => (
    <Box
        component="code"
        sx={{
            display: 'inline-block',
            backgroundColor: '#F2F2F2',
            color: '#1B6498',
            fontSize: '12px',
            fontWeight: 600,
            px: '6px',
            py: '2px',
            borderRadius: '4px',
            fontFamily: 'monospace',
        }}
    >
        {children}
    </Box>
);

/** Code snippet block */
const Snippet = ({ code }) => (
    <Box
        component="pre"
        sx={{
            backgroundColor: '#132939',
            color: '#A3D3F5',
            fontSize: '12px',
            lineHeight: 1.7,
            borderRadius: '8px',
            p: 2,
            mt: 1.5,
            mb: 0,
            overflowX: 'auto',
            fontFamily: 'monospace',
            whiteSpace: 'pre',
        }}
    >
        {code.trim()}
    </Box>
);

/** Wrapper that simulates a fixed-height scrollable container for sticky demo */
const ScrollBox = ({ children }) => (
    <Box
        sx={{
            height: 260,
            overflowY: 'auto',
            border: '1.5px dashed #D9D9D9',
            borderRadius: '12px',
            backgroundColor: '#F7F7F7',
            display: 'flex',
            flexDirection: 'column',
        }}
    >
        {children}
    </Box>
);

// ─── Main Demo Page ───────────────────────────────────────────────

const ActionBarDemo = () => {
    const [fixedVisible, setFixedVisible] = useState(false);

    return (
        <Box
            sx={{
                maxWidth: 860,
                mx: 'auto',
                px: { xs: 2, md: 4 },
                py: 4,
                fontFamily: 'var(--font-sans, "Noto Sans", sans-serif)',
                pb: fixedVisible ? '90px' : 4,   // room for fixed bar
            }}
        >
            {/* ── Page heading ─────────────────────────────────────── */}
            <Box sx={{ mb: 5 }}>
                <Typography sx={{ fontSize: '22px', fontWeight: 700, color: '#132939', mb: 0.5 }}>
                    ActionBar — Component Demo
                </Typography>
                <Typography sx={{ fontSize: '14px', color: '#808080', lineHeight: 1.6 }}>
                    A reusable card-style bar for grouping buttons.
                    Supports three position modes and four alignment options.
                </Typography>
            </Box>

            <Divider sx={{ mb: 5 }} />

            {/* ══════════════════════════════════════════════════════
                1. INLINE — normal document flow
            ══════════════════════════════════════════════════════ */}
            <Section
                title='1 · position="inline" (default card, no sticky)' description="Sits in normal document flow. Use inside modals, panels, card footers, or anywhere you don't need sticky behaviour."
            >
                <ActionBar position="inline">
                    <Button variant="reset">Reset</Button>
                    <Button variant="return">Return</Button>
                    <Button variant="primary">Submit</Button>
                </ActionBar>

                <Snippet code={`<ActionBar position="inline">
  <Button variant="reset">Reset</Button>
  <Button variant="return">Return</Button>
  <Button variant="primary">Submit</Button>
</ActionBar>`} />
            </Section>

            {/* ══════════════════════════════════════════════════════
                2. STICKY — sticks inside scroll container
            ══════════════════════════════════════════════════════ */}
            <Section
                title='2 · position="sticky" (default)'
                description="Sticks to the bottom of the nearest scrolling ancestor. Scroll inside the box below to see it in action."
            >
                <ScrollBox>
                    {/* Fake form fields to create scroll */}
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Box
                            key={i}
                            sx={{
                                mx: 3,
                                my: 1.5,
                                height: 44,
                                borderRadius: '8px',
                                backgroundColor: '#E6E6E6',
                                opacity: 0.5 + i * 0.08,
                            }}
                        />
                    ))}

                    {/* Sticky bar lives inside the scroll box */}
                    <ActionBar position="sticky">
                        <Button variant="reset">Reset</Button>
                        <Button variant="return">Return</Button>
                        <Button variant="primary">Verify</Button>
                    </ActionBar>
                </ScrollBox>

                <Snippet code={`// Default — position="sticky" is the default prop value
<ActionBar>
  <Button variant="reset">Reset</Button>
  <Button variant="return">Return</Button>
  <Button variant="primary">Verify</Button>
</ActionBar>`} />
            </Section>

            {/* ══════════════════════════════════════════════════════
                3. FIXED — pinned to viewport bottom
            ══════════════════════════════════════════════════════ */}
            <Section
                title='3 · position="fixed"'
                description="Pinned to the bottom of the viewport — always visible regardless of scroll. Toggle the bar on/off below."
            >
                <Box sx={{ display: 'flex', gap: 1.5 }}>
                    <Button
                        variant={fixedVisible ? 'close' : 'submit'}
                        onClick={() => setFixedVisible((v) => !v)}
                    >
                        {fixedVisible ? 'Hide fixed bar' : 'Show fixed bar'}
                    </Button>
                </Box>

                {fixedVisible && (
                    <ActionBar position="fixed" align="right">
                        <Button variant="reset" onClick={() => setFixedVisible(false)}>
                            Reset
                        </Button>
                        <Button variant="return">Return</Button>
                        <Button variant="primary">Approve</Button>
                    </ActionBar>
                )}

                <Snippet code={`// Add "has-action-bar" to the page wrapper so the bar
// doesn't cover the last form field.
<div className="has-action-bar">
  {/* page content */}
  <ActionBar position="fixed">
    <Button variant="reset">Reset</Button>
    <Button variant="return">Return</Button>
    <Button variant="primary">Approve</Button>
  </ActionBar>
</div>`} />
            </Section>

            <Divider sx={{ mb: 5 }} />

            {/* ══════════════════════════════════════════════════════
                4. ALIGNMENT VARIANTS
            ══════════════════════════════════════════════════════ */}
            <Section title="4 · Alignment variants">

                {/* right */}
                <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#666', mb: 1 }}>
                    <Code>align="right"</Code> — default
                </Typography>
                <ActionBar position="inline" align="right">
                    <Button variant="reset">Reset</Button>
                    <Button variant="return">Return</Button>
                    <Button variant="primary">Submit</Button>
                </ActionBar>

                <Box sx={{ mb: 3 }} />

                {/* left */}
                <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#666', mb: 1 }}>
                    <Code>align="left"</Code>
                </Typography>
                <ActionBar position="inline" align="left">
                    <Button variant="reset">Reset</Button>
                    <Button variant="return">Return</Button>
                    <Button variant="primary">Submit</Button>
                </ActionBar>

                <Box sx={{ mb: 3 }} />

                {/* center */}
                <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#666', mb: 1 }}>
                    <Code>align="center"</Code>
                </Typography>
                <ActionBar position="inline" align="center">
                    <Button variant="reset">Reset</Button>
                    <Button variant="return">Return</Button>
                    <Button variant="primary">Submit</Button>
                </ActionBar>

                <Box sx={{ mb: 3 }} />

                {/* space-between */}
                <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#666', mb: 1 }}>
                    <Code>align="space-between"</Code> — cancel left · confirm right
                </Typography>
                <ActionBar position="inline" align="space-between">
                    <Button variant="close">Cancel</Button>
                    <Box sx={{ display: 'flex', gap: 1.5 }}>
                        <Button variant="draft">Save Draft</Button>
                        <Button variant="primary">Approve</Button>
                    </Box>
                </ActionBar>

                <Snippet code={`// right (default)
<ActionBar align="right">…</ActionBar>

// left
<ActionBar align="left">…</ActionBar>

// center
<ActionBar align="center">…</ActionBar>

// space-between — cancel on left, actions on right
<ActionBar align="space-between">
  <Button variant="close">Cancel</Button>
  <Box sx={{ display: 'flex', gap: 1.5 }}>
    <Button variant="draft">Save Draft</Button>
    <Button variant="primary">Approve</Button>
  </Box>
</ActionBar>`} />
            </Section>

            <Divider sx={{ mb: 5 }} />

            {/* ══════════════════════════════════════════════════════
                5. showAccent = false
            ══════════════════════════════════════════════════════ */}
            <Section
                title="5 · showAccent={false}"
                description="Hide the yellow left accent bar for a cleaner look — useful inside modals or compact panels."
            >
                <ActionBar position="inline" showAccent={false}>
                    <Button variant="close">Cancel</Button>
                    <Button variant="primary">Save</Button>
                </ActionBar>

                <Snippet code={`<ActionBar position="inline" showAccent={false}>
  <Button variant="close">Cancel</Button>
  <Button variant="primary">Save</Button>
</ActionBar>`} />
            </Section>

            <Divider sx={{ mb: 5 }} />

            {/* ══════════════════════════════════════════════════════
                6. REAL-WORLD PATTERNS
            ══════════════════════════════════════════════════════ */}
            <Section title="6 · Real-world patterns">

                {/* Creator form */}
                <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#666', mb: 1 }}>
                    Creator form actions
                </Typography>
                <ActionBar position="inline">
                    <Button variant="reset">Reset</Button>
                    <Button variant="draft">Save</Button>
                    <Button variant="primary">Submit</Button>
                </ActionBar>

                <Box sx={{ mb: 3 }} />

                {/* Verifier */}
                <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#666', mb: 1 }}>
                    Verifier actions
                </Typography>
                <ActionBar position="inline">
                    <Button variant="reset">Reset</Button>
                    <Button variant="return">Return</Button>
                    <Button variant="primary">Verify</Button>
                </ActionBar>

                <Box sx={{ mb: 3 }} />

                {/* Approver */}
                <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#666', mb: 1 }}>
                    Approver actions
                </Typography>
                <ActionBar position="inline">
                    <Button variant="reset">Reset</Button>
                    <Button variant="return">Return</Button>
                    <Button variant="primary">Approve</Button>
                </ActionBar>

                <Box sx={{ mb: 3 }} />

                {/* Modal */}
                <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#666', mb: 1 }}>
                    Modal footer (no accent, space-between)
                </Typography>
                <ActionBar position="inline" align="space-between" showAccent={false}>
                    <Button variant="close">Discard</Button>
                    <Button variant="primary">Save Changes</Button>
                </ActionBar>

                {/* Disabled state */}
                <Box sx={{ mb: 3 }} />
                <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#666', mb: 1 }}>
                    Disabled state (while submitting)
                </Typography>
                <ActionBar position="inline">
                    <Button variant="reset" disabled>Reset</Button>
                    <Button variant="return" disabled>Return</Button>
                    <Button variant="primary" disabled>Submitting…</Button>
                </ActionBar>

                <Snippet code={`// Creator
<ActionBar>
  <Button variant="reset">Reset</Button>
  <Button variant="draft">Save</Button>
  <Button variant="primary">Submit</Button>
</ActionBar>

// Verifier
<ActionBar>
  <Button variant="reset">Reset</Button>
  <Button variant="return">Return</Button>
  <Button variant="primary">Verify</Button>
</ActionBar>

// Approver
<ActionBar>
  <Button variant="reset">Reset</Button>
  <Button variant="return">Return</Button>
  <Button variant="primary">Approve</Button>
</ActionBar>

// Modal footer
<ActionBar position="inline" align="space-between" showAccent={false}>
  <Button variant="close">Discard</Button>
  <Button variant="primary">Save Changes</Button>
</ActionBar>

// Disabled while submitting
<ActionBar>
  <Button variant="reset"  disabled>Reset</Button>
  <Button variant="return" disabled>Return</Button>
  <Button variant="primary" disabled>Submitting…</Button>
</ActionBar>`} />
            </Section>

            {/* ══════════════════════════════════════════════════════
                Props table
            ══════════════════════════════════════════════════════ */}
            <Divider sx={{ mb: 4 }} />
            <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', letterSpacing: '0.06em', mb: 2 }}>
                Props Reference
            </Typography>
            <Box
                component="table"
                sx={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '13px',
                    '& th': { backgroundColor: '#1B6498', color: '#fff', padding: '10px 14px', textAlign: 'left', fontWeight: 600 },
                    '& td': { padding: '10px 14px', borderBottom: '1px solid #F2F2F2', color: '#262626', verticalAlign: 'top' },
                    '& tr:last-child td': { borderBottom: 'none' },
                    '& tbody tr:hover td': { backgroundColor: '#F6FAFD' },
                    border: '1px solid #D9D9D9',
                    borderRadius: '8px',
                    overflow: 'hidden',
                }}
            >
                <thead>
                    <tr>
                        <th>Prop</th>
                        <th>Type / Values</th>
                        <th>Default</th>
                        <th>Description</th>
                    </tr>
                </thead>
                <tbody>
                    {[
                        ['position', '"sticky" | "inline" | "fixed"', '"sticky"', 'Controls CSS positioning behaviour'],
                        ['align', '"right" | "left" | "center" | "space-between"', '"right"', 'How buttons are justified inside the bar'],
                        ['showAccent', 'boolean', 'true', 'Show / hide the yellow left accent bar'],
                        ['className', 'string', '""', 'Extra CSS class on the root element'],
                        ['style', 'object', '{}', 'Inline style overrides on the root element'],
                        ['children', 'ReactNode', '—', 'Button components (or any node)'],
                    ].map(([prop, type, def, desc]) => (
                        <tr key={prop}>
                            <td><Code>{prop}</Code></td>
                            <td style={{ color: '#808080', fontFamily: 'monospace', fontSize: '12px' }}>{type}</td>
                            <td><Code>{def}</Code></td>
                            <td style={{ color: '#4D4D4D' }}>{desc}</td>
                        </tr>
                    ))}
                </tbody>
            </Box>
        </Box>
    );
};

export default ActionBarDemo;
