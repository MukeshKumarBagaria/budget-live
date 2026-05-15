/**
 * ButtonDemo.jsx
 * src/pages/Demo/ButtonDemo.jsx
 * Route: <Route path="/button-demo" element={<ButtonDemo />} />
 */

import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import Button from '../../components/ui/Button/Button';

// ─── Helpers ──────────────────────────────────────────────────────

const Section = ({ title, description, children }) => (
    <Box sx={{ mb: 6 }}>
        <Typography sx={{
            fontSize: '11px', fontWeight: 700, color: '#1B6498',
            textTransform: 'uppercase', letterSpacing: '0.08em',
            mb: description ? 0.5 : 2,
        }}>
            {title}
        </Typography>
        {description && (
            <Typography sx={{ fontSize: '13px', color: '#808080', mb: 2.5, lineHeight: 1.6 }}>
                {description}
            </Typography>
        )}
        {children}
    </Box>
);

const Snippet = ({ code }) => (
    <Box component="pre" sx={{
        backgroundColor: '#0E1B25', color: '#A3D3F5', fontSize: '12px',
        lineHeight: 1.75, borderRadius: '10px', p: 2.5, mt: 2,
        overflowX: 'auto', fontFamily: '"Fira Code", monospace',
        border: '1px solid rgba(163,211,245,0.1)',
    }}>
        {code.trim()}
    </Box>
);

const Code = ({ children }) => (
    <Box component="code" sx={{
        backgroundColor: '#F2F2F2', color: '#1B6498', fontSize: '11px',
        fontWeight: 700, px: '6px', py: '2px', borderRadius: '4px',
        fontFamily: 'monospace',
    }}>
        {children}
    </Box>
);

const SectionNote = ({ children, tone = 'blue' }) => {
    const tones = {
        blue:   { bg: '#E5F4FF', border: '#A3D3F5', text: '#1A4666' },
        yellow: { bg: '#FFF9E5', border: '#FFE799', text: '#664E00' },
    };
    const t = tones[tone];
    return (
        <Box sx={{
            mt: 2, p: 2, borderRadius: '8px',
            background: t.bg, border: `1px solid ${t.border}`,
            fontSize: '12px', color: t.text, lineHeight: 1.7,
        }}>
            {children}
        </Box>
    );
};

const SubLabel = ({ children }) => (
    <Typography sx={{
        fontSize: '11px', fontWeight: 700, color: '#808080',
        textTransform: 'uppercase', letterSpacing: '0.06em', mb: 1.5,
    }}>
        {children}
    </Typography>
);

const StateLabel = ({ children, color = '#808080', minW = 72 }) => (
    <Typography sx={{
        fontSize: '10px', fontWeight: 700, color,
        textTransform: 'uppercase', letterSpacing: '0.07em',
        minWidth: minW, flexShrink: 0, pt: '4px',
    }}>
        {children}
    </Typography>
);

// ─── All variants ─────────────────────────────────────────────────

const VARIANTS = [
    { variant: 'primary',   label: 'Primary'   },
    { variant: 'secondary', label: 'Secondary' },
    { variant: 'reset',     label: 'Reset'     },
    { variant: 'muted',     label: 'Muted'     },
    { variant: 'return',    label: 'Return'    },
    { variant: 'draft',     label: 'Draft'     },
    { variant: 'hold',      label: 'Hold'      },
    { variant: 'close',     label: 'Close'     },
    { variant: 'reject',    label: 'Reject'    },
    { variant: 'delete',    label: 'Delete'    },
];

// ─── Reusable state matrix ────────────────────────────────────────

const StateMatrix = ({ size = 'md' }) => {
    const isXs   = size === 'xs';
    const gap    = isXs ? 1 : 1.5;
    const colMinW = isXs ? 92 : 140;
    const stateLabelMinW = isXs ? 56 : 72;

    const Row = ({ label, labelColor, disabled = false, sx = {} }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap, flexWrap: 'wrap' }}>
            <StateLabel color={labelColor} minW={stateLabelMinW}>{label}</StateLabel>
            {VARIANTS.map(({ variant, label: btnLabel }) => (
                <Button
                    key={variant}
                    variant={variant}
                    size={size}
                    disabled={disabled}
                    sx={sx}
                >
                    {btnLabel}
                </Button>
            ))}
        </Box>
    );

    return (
        <Box>
            {/* Column headers */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap, flexWrap: 'wrap', mb: 1 }}>
                <Box sx={{ minWidth: stateLabelMinW }} />
                {VARIANTS.map(({ label }) => (
                    <Typography key={label} sx={{
                        fontSize: '10px', fontWeight: 700, color: '#BFBFBF',
                        textTransform: 'uppercase', letterSpacing: '0.06em',
                        minWidth: colMinW, textAlign: 'center',
                    }}>
                        {label}
                    </Typography>
                ))}
            </Box>

            <Box sx={{
                display: 'flex', flexDirection: 'column', gap: 1.5,
                p: 3, borderRadius: '14px',
                background: '#F7F9FC', border: '1px solid #E6E6E6',
            }}>
                <Row label="Default"  labelColor="#262626" />
                <Divider sx={{ borderStyle: 'dashed', borderColor: '#E6E6E6' }} />
                <Row label="Hover"    labelColor="#1D81C9" />
                <Divider sx={{ borderStyle: 'dashed', borderColor: '#E6E6E6' }} />
                <Row label="Pressed"  labelColor="#1B557E" />
                <Divider sx={{ borderStyle: 'dashed', borderColor: '#E6E6E6' }} />
                <Row label="Disabled" labelColor="#808080" disabled />
                <Divider sx={{ borderStyle: 'dashed', borderColor: '#E6E6E6' }} />
                <Row
                    label="Focused"
                    labelColor="#309CE8"
                    sx={{ outline: '2px solid #A3D3F5', outlineOffset: '2px' }}
                />
            </Box>
        </Box>
    );
};

// ─── Page ──────────────────────────────────────────────────────────

const ButtonDemo = () => (
    <Box sx={{
        maxWidth: 1200, mx: 'auto',
        px: { xs: 2, md: 4 }, py: 5,
        fontFamily: 'var(--font-sans, "Noto Sans", sans-serif)',
    }}>

        {/* Page heading */}
        <Box sx={{ mb: 5 }}>
            <Typography sx={{ fontSize: '22px', fontWeight: 700, color: '#132939', mb: 0.5 }}>
                Button — Component Demo
            </Typography>
            <Typography sx={{ fontSize: '13px', color: '#808080', lineHeight: 1.7 }}>
                10 variants · 5 states · 4 sizes · unified <Code>#A3D3F5</Code> focus ring.
                Font, icon, and height scale per size. No movement on hover or press — colour change only.
            </Typography>
        </Box>

        <Divider sx={{ mb: 5 }} />

        {/* ══ 1. md state matrix ══ */}
        <Section
            title="1 · Regular Buttons (md) — All Variants × All States"
            description="Default size — h=48 · p=12/24 · font=16px/24px · icon=24px · minWidth=140px on desktop. Hover and Pressed are live."
        >
            <StateMatrix size="md" />
            <SectionNote tone="blue">
                <strong>Focus ring</strong> — all variants use <Code>#A3D3F5</Code> on <Code>:focus-visible</Code>.
                Tab through the buttons above to see it in action.
            </SectionNote>
        </Section>

        <Divider sx={{ mb: 5 }} />

        {/* ══ 2. xs state matrix ══ */}
        <Section
            title="2 · Small Buttons (xs) — All Variants × All States"
            description="Compact size for table action columns, filter bars, and toolbars. h=29 · p=4/8 · font=14px/21px · icon=20px · minWidth=auto always."
        >
            <StateMatrix size="xs" />
            <SectionNote tone="yellow">
                <strong>xs disabled</strong> uses a <Code>white</Code> background + <Code>#D9D9D9</Code> border
                + <Code>#BFBFBF</Code> text — different from the solid grey fill used by sm/md/lg.
            </SectionNote>
            <Snippet code={`// Table action column — typical xs usage
<Button variant="primary"   size="xs">Open</Button>
<Button variant="draft"     size="xs">Verify</Button>
<Button variant="hold"      size="xs">Hold</Button>
<Button variant="reject"    size="xs" showIcon={false}>Reject</Button>`} />
        </Section>

        <Divider sx={{ mb: 5 }} />

        {/* ══ 3. All 4 sizes ══ */}
        <Section
            title="3 · All 4 Sizes — Comparison"
            description="Font size, icon size, and height all scale together. minWidth only applies on md and lg (and collapses to auto on mobile)."
        >
            {/* Size side-by-side */}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 3, mb: 4 }}>
                {[
                    { size: 'xs', h: '29px', py: '4',  px: '8',  font: '14px', icon: '20px', minW: 'auto',  use: 'table / filter' },
                    { size: 'sm', h: '36px', py: '8',  px: '16', font: '14px', icon: '20px', minW: 'auto',  use: 'compact forms'  },
                    { size: 'md', h: '48px', py: '12', px: '24', font: '16px', icon: '24px', minW: '140px', use: '← default'      },
                    { size: 'lg', h: '56px', py: '16', px: '32', font: '18px', icon: '28px', minW: '160px', use: 'hero / CTA'     },
                ].map(({ size, h, py, px, font, icon, minW, use }) => (
                    <Box key={size} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}>
                        <Button variant="primary" size={size}>Primary</Button>
                        <Code>{size}</Code>
                        <Box sx={{ textAlign: 'center' }}>
                            <Typography sx={{ fontSize: '10px', color: '#808080', fontFamily: 'monospace' }}>h={h} · p={py}/{px}</Typography>
                            <Typography sx={{ fontSize: '10px', color: '#808080', fontFamily: 'monospace' }}>font={font} · icon={icon}</Typography>
                            <Typography sx={{ fontSize: '10px', color: '#808080', fontFamily: 'monospace' }}>minW={minW}</Typography>
                            <Typography sx={{ fontSize: '10px', color: '#1B6498', fontWeight: 700, mt: 0.25 }}>{use}</Typography>
                        </Box>
                    </Box>
                ))}
            </Box>

            {/* All variants per size */}
            {(['sm', 'md', 'lg']).map((size) => (
                <Box key={size} sx={{ mb: 2.5 }}>
                    <SubLabel>All variants · size="{size}"</SubLabel>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                        {VARIANTS.map(({ variant, label }) => (
                            <Button key={variant} variant={variant} size={size}>{label}</Button>
                        ))}
                    </Box>
                </Box>
            ))}
            <Box>
                <SubLabel>All variants · size="xs"</SubLabel>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {VARIANTS.map(({ variant, label }) => (
                        <Button key={variant} variant={variant} size="xs">{label}</Button>
                    ))}
                </Box>
            </Box>
        </Section>

        <Divider sx={{ mb: 5 }} />

        {/* ══ 4. Width control ══ */}
        <Section
            title="4 · Width Control"
            description="Three ways to control button width — fullWidth, custom fixed width via sx, and overriding minWidth."
        >
            {/* 4a — fullWidth */}
            <SubLabel>fullWidth — fills 100% of parent container</SubLabel>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 4 }}>
                <Button variant="primary"   size="md" fullWidth>Primary — fullWidth</Button>
                <Button variant="secondary" size="md" fullWidth>Secondary — fullWidth</Button>
                <Button variant="draft"     size="md" fullWidth>Draft — fullWidth</Button>
            </Box>
            <Snippet code={`// Fills the parent container — useful for modals, cards, mobile layouts
<Button variant="primary" fullWidth>Submit</Button>

// Works with any size
<Button variant="primary" size="xs" fullWidth>Submit</Button>`} />

            <Divider sx={{ my: 4, borderStyle: 'dashed' }} />

            {/* 4b — custom fixed width */}
            <SubLabel>Custom fixed width via sx — overrides minWidth</SubLabel>
            <Typography sx={{ fontSize: '12px', color: '#808080', mb: 2, lineHeight: 1.7 }}>
                Pass <Code>sx={`{{ width: '...' }}`}</Code> to set an explicit width.
                When <Code>width</Code> is set, it takes precedence over <Code>minWidth</Code> — the button
                will be exactly that wide regardless of the size's default minWidth.
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 2, mb: 1.5 }}>
                {[120, 160, 200, 260, 320].map((w) => (
                    <Box key={w} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}>
                        <Button variant="primary" size="md" sx={{ width: w }}>Submit</Button>
                        <Code>width={w}</Code>
                    </Box>
                ))}
            </Box>
            <Snippet code={`// Explicit fixed width — overrides minWidth entirely
<Button variant="primary" sx={{ width: 120 }}>Submit</Button>
<Button variant="primary" sx={{ width: 200 }}>Submit</Button>
<Button variant="primary" sx={{ width: '100%' }}>Submit</Button>  // same as fullWidth

// Set a percentage width (relative to parent)
<Button variant="primary" sx={{ width: '50%' }}>Submit</Button>`} />

            <Divider sx={{ my: 4, borderStyle: 'dashed' }} />

            {/* 4c — removing minWidth constraint */}
            <SubLabel>Removing the minWidth constraint</SubLabel>
            <Typography sx={{ fontSize: '12px', color: '#808080', mb: 2, lineHeight: 1.7 }}>
                By default <Code>md</Code> and <Code>lg</Code> enforce a minWidth (140/160px) so short labels
                don't produce tiny mismatched buttons in a button group. Override with{' '}
                <Code>sx={`{{ minWidth: 'auto' }}`}</Code> to let the button shrink to its content.
                This also happens automatically on mobile (xs/sm viewport breakpoints).
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 2, mb: 1.5 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}>
                    <Button variant="primary" size="md">OK</Button>
                    <Typography sx={{ fontSize: '10px', color: '#808080' }}>default (minW=140px)</Typography>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}>
                    <Button variant="primary" size="md" sx={{ minWidth: 'auto' }}>OK</Button>
                    <Typography sx={{ fontSize: '10px', color: '#1B6498', fontWeight: 600 }}>minWidth: auto</Typography>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}>
                    <Button variant="secondary" size="md">Cancel</Button>
                    <Typography sx={{ fontSize: '10px', color: '#808080' }}>default (minW=140px)</Typography>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}>
                    <Button variant="secondary" size="md" sx={{ minWidth: 'auto' }}>Cancel</Button>
                    <Typography sx={{ fontSize: '10px', color: '#1B6498', fontWeight: 600 }}>minWidth: auto</Typography>
                </Box>
            </Box>
            <Snippet code={`// md buttons enforce minWidth: 140px by default
// Override to shrink to content width:
<Button variant="primary" sx={{ minWidth: 'auto' }}>OK</Button>

// Mobile behaviour — md/lg minWidth auto-collapses on xs/sm viewport
// (handled internally, no prop needed)

// Summary of width control priority (highest → lowest):
//   1. width (sx)        — explicit fixed size, wins over everything
//   2. fullWidth         — sets width: 100%
//   3. minWidth (sx)     — override the size's default minWidth
//   4. size default      — minWidth from SIZE_CONFIG (140px for md, 160px for lg)
//   5. mobile collapse   — auto on xs/sm viewport (built-in)`} />

            <Divider sx={{ my: 4, borderStyle: 'dashed' }} />

            {/* 4d — responsive width */}
            <SubLabel>Responsive width with MUI sx breakpoints</SubLabel>
            <Typography sx={{ fontSize: '12px', color: '#808080', mb: 2, lineHeight: 1.7 }}>
                Use MUI's responsive sx syntax to set different widths at different viewport sizes.
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 1.5 }}>
                <Button
                    variant="primary"
                    size="md"
                    sx={{ width: { xs: '100%', sm: 'auto', md: 200 } }}
                >
                    Responsive width
                </Button>
                <Button
                    variant="secondary"
                    size="md"
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                    Full on mobile
                </Button>
            </Box>
            <Snippet code={`// Full width on mobile, auto on tablet+, 200px on desktop
<Button
    variant="primary"
    sx={{ width: { xs: '100%', sm: 'auto', md: 200 } }}
>
    Submit
</Button>

// Full width only on mobile
<Button
    variant="secondary"
    sx={{ width: { xs: '100%', sm: 'auto' } }}
>
    Cancel
</Button>`} />
        </Section>

        <Divider sx={{ mb: 5 }} />

        {/* ══ 5. Icon positions ══ */}
        <Section
            title="5 · Icon Positions"
            description="showIcon=true (default). iconPosition controls which side. Custom icon overrides the variant's default."
        >
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', mb: 2 }}>
                <Button variant="primary" size="md" iconPosition="start">Icon start</Button>
                <Button variant="primary" size="md" iconPosition="end">Icon end</Button>
                <Button variant="primary" size="md" showIcon={false}>No icon</Button>
            </Box>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                <Button variant="primary"   size="xs" iconPosition="start">Open</Button>
                <Button variant="draft"     size="xs" iconPosition="end">Verify</Button>
                <Button variant="hold"      size="xs" showIcon={false}>Hold</Button>
                <Button variant="reject"    size="xs" showIcon={false}>Reject</Button>
            </Box>
            <Snippet code={`<Button variant="primary" iconPosition="start">Submit</Button>   // default
<Button variant="primary" iconPosition="end">Submit</Button>
<Button variant="primary" showIcon={false}>Submit</Button>

// Custom icon (overrides variant default)
import { MdSend } from 'react-icons/md';
<Button variant="primary" icon={MdSend}>Send</Button>`} />
        </Section>

        <Divider sx={{ mb: 5 }} />

        {/* ══ 6. xs in a table ══ */}
        <Section
            title="6 · xs in Context — Table Action Column"
            description="Typical usage of xs buttons in a worklist table."
        >
            <Box sx={{ border: '1.5px solid #D9D9D9', borderRadius: '10px', overflow: 'hidden', background: '#fff' }}>
                <Box sx={{ display: 'grid', gridTemplateColumns: '52px 1fr 180px 220px', background: '#1A4666' }}>
                    {['#', 'Record Name', 'Status', 'Actions'].map((h) => (
                        <Typography key={h} sx={{ fontSize: '12px', fontWeight: 700, color: '#A3D3F5', p: '10px 14px' }}>{h}</Typography>
                    ))}
                </Box>
                {[
                    { id: '001', name: 'Demand Number — 001 · Revenue Dept', status: 'Waiting for Verifier', tone: '#8A6D0F', bg: '#FFF3CC', actions: [{ v: 'primary', t: 'Open' }, { v: 'hold', t: 'Hold' }, { v: 'reject', t: 'Reject' }] },
                    { id: '002', name: 'Major Head — 2045 · Education',  status: 'Approved',             tone: '#2C6C13', bg: '#DEF7D4', actions: [{ v: 'primary', t: 'Open' }, { v: 'secondary', t: 'Details' }] },
                    { id: '003', name: 'Sub Major — 21 · General',       status: 'Draft Saved',          tone: '#4D4D4D', bg: '#F2F2F2', actions: [{ v: 'primary', t: 'Open' }, { v: 'draft', t: 'Verify' }, { v: 'reject', t: 'Reject' }] },
                ].map((row) => (
                    <Box key={row.id} sx={{
                        display: 'grid', gridTemplateColumns: '52px 1fr 180px 220px',
                        borderTop: '1px solid #F2F2F2',
                        '&:hover': { background: '#F6FAFD' },
                    }}>
                        <Typography sx={{ fontSize: '12px', color: '#BFBFBF', fontWeight: 700, p: '12px 14px' }}>{row.id}</Typography>
                        <Typography sx={{ fontSize: '13px', color: '#262626', p: '12px 14px', display: 'flex', alignItems: 'center' }}>{row.name}</Typography>
                        <Box sx={{ p: '10px 14px', display: 'flex', alignItems: 'center' }}>
                            <Box sx={{ px: 1.5, py: 0.5, borderRadius: '99px', background: row.bg }}>
                                <Typography sx={{ fontSize: '11px', fontWeight: 700, color: row.tone }}>{row.status}</Typography>
                            </Box>
                        </Box>
                        <Box sx={{ p: '10px 14px', display: 'flex', alignItems: 'center', gap: 1 }}>
                            {row.actions.map(({ v, t }) => (
                                <Button key={v} variant={v} size="xs" showIcon={false}>{t}</Button>
                            ))}
                        </Box>
                    </Box>
                ))}
            </Box>
        </Section>

        <Divider sx={{ mb: 5 }} />

        {/* ══ 7. Form patterns ══ */}
        <Section title="7 · Real-world Form Patterns">
            {[
                { label: 'Creator',           btns: [{ v: 'reset', t: 'Reset' }, { v: 'draft', t: 'Save' }, { v: 'primary', t: 'Submit' }] },
                { label: 'Verifier',          btns: [{ v: 'return', t: 'Revert' }, { v: 'primary', t: 'Verify' }] },
                { label: 'Approver',          btns: [{ v: 'return', t: 'Revert' }, { v: 'primary', t: 'Approve' }] },
                { label: 'Modal confirm',     btns: [{ v: 'secondary', t: 'Cancel' }, { v: 'primary', t: 'Confirm' }] },
                { label: 'Destructive modal', btns: [{ v: 'secondary', t: 'Cancel' }, { v: 'delete', t: 'Delete' }] },
            ].map(({ label, btns }) => (
                <Box key={label} sx={{ mb: 2.5 }}>
                    <SubLabel>{label}</SubLabel>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                        {btns.map(({ v, t }) => <Button key={v} variant={v} size="md">{t}</Button>)}
                    </Box>
                </Box>
            ))}
            <Box>
                <SubLabel>All disabled (API in-flight)</SubLabel>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                    {VARIANTS.map(({ variant, label }) => (
                        <Button key={variant} variant={variant} size="md" disabled>{label}</Button>
                    ))}
                </Box>
            </Box>
            <Snippet code={`// 'submit' alias still works → maps to 'primary'
<Button variant="submit">Submit</Button>

<Button variant="reset">Reset</Button>
<Button variant="draft">Save</Button>
<Button variant="primary">Submit</Button>

<Button variant="return">Revert</Button>
<Button variant="primary">Approve</Button>

<Button variant="secondary">Cancel</Button>
<Button variant="delete">Delete</Button>`} />
        </Section>

        <Divider sx={{ mb: 5 }} />

        {/* ══ 8. Props + size tables ══ */}
        <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 2 }}>
            Props Reference
        </Typography>
        <Box component="table" sx={{
            width: '100%', borderCollapse: 'collapse', fontSize: '13px', mb: 5,
            '& th': { background: '#1B6498', color: '#fff', p: '10px 14px', textAlign: 'left', fontWeight: 600 },
            '& td': { p: '10px 14px', borderBottom: '1px solid #F2F2F2', color: '#262626', verticalAlign: 'top', lineHeight: 1.5 },
            '& tr:last-child td': { borderBottom: 'none' },
            '& tbody tr:hover td': { background: '#F6FAFD' },
            border: '1px solid #D9D9D9', borderRadius: '8px', overflow: 'hidden',
        }}>
            <thead><tr><th>Prop</th><th>Type / Values</th><th>Default</th><th>Description</th></tr></thead>
            <tbody>
                {[
                    ['variant', '"primary"|"secondary"|"reset"|"return"|"draft"|"hold"|"close"|"reject"|"delete"', '"primary"', '"submit" still works as alias → primary'],
                    ['size', '"xs"|"sm"|"md"|"lg"', '"md"', 'Controls height, padding, font, and icon size'],
                    ['icon', 'React component', 'variant default', 'Override icon. Renders at the size\'s icon-size token.'],
                    ['showIcon', 'boolean', 'true', 'Set false to hide the icon'],
                    ['iconPosition', '"start"|"end"', '"start"', 'Icon side relative to label'],
                    ['disabled', 'boolean', 'false', 'xs: white+border · sm/md/lg: solid grey'],
                    ['fullWidth', 'boolean', 'false', 'width: 100% — fills parent container'],
                    ['onClick', 'function', '—', 'Click handler'],
                    ['sx', 'object', '{}', 'MUI sx overrides. Use sx={{ width }} for custom width, sx={{ minWidth: "auto" }} to remove minWidth constraint.'],
                ].map(([prop, type, def, desc]) => (
                    <tr key={prop}>
                        <td><Code>{prop}</Code></td>
                        <td style={{ color: '#808080', fontFamily: 'monospace', fontSize: '11px' }}>{type}</td>
                        <td><Code>{def}</Code></td>
                        <td style={{ color: '#4D4D4D', fontSize: '12px' }}>{desc}</td>
                    </tr>
                ))}
            </tbody>
        </Box>

        <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 2 }}>
            Size Reference
        </Typography>
        <Box component="table" sx={{
            width: '100%', borderCollapse: 'collapse', fontSize: '12px',
            '& th': { background: '#132939', color: '#A3D3F5', p: '8px 12px', textAlign: 'left', fontWeight: 600, fontSize: '11px' },
            '& td': { p: '8px 12px', borderBottom: '1px solid #F2F2F2', fontFamily: 'monospace' },
            '& tr:last-child td': { borderBottom: 'none' },
            border: '1px solid #D9D9D9', borderRadius: '8px', overflow: 'hidden',
        }}>
            <thead>
                <tr><th>size</th><th>height</th><th>padding y/x</th><th>gap</th><th>font-size</th><th>line-height</th><th>icon</th><th>minWidth</th><th>disabled</th></tr>
            </thead>
            <tbody>
                {[
                    ['xs', '29px', '4 / 8',   '4px', '14px', '21px', '20px', 'auto',  'white + border', false],
                    ['sm', '36px', '8 / 16',  '6px', '14px', '21px', '20px', 'auto',  'solid grey',     false],
                    ['md', '48px', '12 / 24', '6px', '16px', '24px', '24px', '140px', 'solid grey',     true ],
                    ['lg', '56px', '16 / 32', '6px', '18px', '27px', '28px', '160px', 'solid grey',     false],
                ].map(([sz, h, p, g, fs, lh, ic, mw, dis, isMd]) => (
                    <tr key={sz} style={{ background: isMd ? '#F6FAFD' : undefined }}>
                        <td>
                            <Code>{sz}</Code>
                            {isMd && <Box component="span" sx={{ ml: 1, fontSize: '10px', fontFamily: 'sans-serif', color: '#1B6498', fontWeight: 700 }}>default</Box>}
                        </td>
                        <td>{h}</td><td>{p}</td><td>{g}</td><td>{fs}</td><td>{lh}</td><td>{ic}</td><td>{mw}</td>
                        <td style={{ fontFamily: 'sans-serif', fontSize: '11px', color: '#808080' }}>{dis}</td>
                    </tr>
                ))}
            </tbody>
        </Box>

    </Box>
);

export default ButtonDemo;