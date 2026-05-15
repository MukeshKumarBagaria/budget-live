/**
 * StatusIconDemo.jsx
 * src/pages/Demo/StatusIconDemo.jsx
 *
 * Route: <Route path="/status-icon-demo" element={<StatusIconDemo />} />
 */

import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import {
  MdOutlineCheckCircle,
  MdCheckCircleOutline,
  MdErrorOutline,
  MdOutlineInfo,
  MdWarningAmber,
  MdOutlineHourglassTop,
  MdOutlineCancel,
  MdOutlineThumbUp,
  MdOutlineChecklist,
  MdOutlineNotifications,
  MdDeleteOutline,
  MdOutlineLock,
  MdPersonOutline,
  MdOutlineBarChart,
  MdOutlineHistory,
  MdPauseCircleOutline,
} from 'react-icons/md';
import StatusIcon from '../../components/ui/StatusIcon/StatusIcon';

// ─── Helpers ──────────────────────────────────────────────────────

const Section = ({ title, description, children }) => (
  <Box sx={{ mb: 6 }}>
    <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', letterSpacing: '0.08em', mb: description ? 0.5 : 2 }}>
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

const Cell = ({ children }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
    {children}
  </Box>
);

const Label = ({ children, sub }) => (
  <Box sx={{ textAlign: 'center' }}>
    <Typography sx={{ fontSize: '12px', fontWeight: 600, color: '#262626', lineHeight: 1.3 }}>{children}</Typography>
    {sub && <Typography sx={{ fontSize: '10px', color: '#808080', mt: 0.25 }}>{sub}</Typography>}
  </Box>
);

const Row = ({ children, gap = 3 }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap }}>
    {children}
  </Box>
);

const Code = ({ children }) => (
  <Box component="code" sx={{ backgroundColor: '#F2F2F2', color: '#1B6498', fontSize: '11px', fontWeight: 700, px: '6px', py: '2px', borderRadius: '4px', fontFamily: 'monospace' }}>
    {children}
  </Box>
);

const Snippet = ({ code }) => (
  <Box component="pre" sx={{ backgroundColor: '#0E1B25', color: '#A3D3F5', fontSize: '12px', lineHeight: 1.75, borderRadius: '10px', p: 2.5, mt: 2, overflowX: 'auto', fontFamily: '"Fira Code", "Cascadia Code", monospace', border: '1px solid rgba(163,211,245,0.1)' }}>
    {code.trim()}
  </Box>
);

// ─── Tone reference row ────────────────────────────────────────────

const TONE_REFERENCE = [
  {
    tone: 'info',
    label: 'info / total',
    outer: '#E5F4FF',
    inner: '#A3D3F5',
    iconColor: '#1B557E',
    source: 'WorklistStats total card',
    aliases: 'total',
    icon: MdOutlineChecklist,
  },
  {
    tone: 'success',
    label: 'success / approved',
    outer: '#DEF7D4',
    inner: '#BDF0A8',
    iconColor: '#2C6C13',
    source: 'WorklistStats approved card',
    aliases: 'approved',
    icon: MdOutlineThumbUp,
  },
  {
    tone: 'warning',
    label: 'warning / pending',
    outer: '#FFF3CC',
    inner: '#FFE799',
    iconColor: '#8A6D0F',
    source: 'WorklistStats pending card',
    aliases: 'pending',
    icon: MdOutlineHourglassTop,
  },
  {
    tone: 'error',
    label: 'error / rejected',
    outer: '#F7D4D5',
    inner: '#F0A8AC',
    iconColor: '#6C1318',
    source: 'WorklistStats rejected card',
    aliases: 'rejected, delete',
    icon: MdOutlineCancel,
  },
  {
    tone: 'hold',
    label: 'hold / caution',
    outer: '#FFF0E5',
    inner: '#FFE1CC',
    iconColor: '#662A00',
    source: 'button.css hold / Image 5',
    aliases: 'caution',
    icon: MdPauseCircleOutline,
  },
  {
    tone: 'neutral',
    label: 'neutral / locked',
    outer: '#F2F2F2',
    inner: '#D9D9D9',
    iconColor: '#666666',
    source: 'grey scale',
    aliases: 'locked, disabled',
    icon: MdOutlineLock,
  },
];

// ─── Simulated stats card ──────────────────────────────────────────

const StatsCard = ({ tone, label, value, icon }) => {
  const config = TONE_REFERENCE.find(t => t.tone === tone);
  const gradients = {
    info:    'linear-gradient(90deg, #F6FAFD, #D1E9FA)',
    success: 'linear-gradient(90deg, #F6FDF6, #D1FAD1)',
    warning: 'linear-gradient(90deg, #FDFDF6, #FAFAD1)',
    error:   'linear-gradient(90deg, #FDF6F6, #FAD1D1)',
    hold:    'linear-gradient(90deg, #FFFBF7, #FFE9D5)',
    neutral: 'linear-gradient(90deg, #F9F9F9, #EEEEEE)',
  };
  const borders = {
    info:    '#309CE8',
    success: '#7AE052',
    warning: '#FFCF33',
    error:   '#E05259',
    hold:    '#FFAA66',
    neutral: '#BFBFBF',
  };

  return (
    <Box sx={{
      position: 'relative',
      width: 200,
      height: 130,
      padding: '16px',
      borderRadius: '16px',
      border: `1px solid ${borders[tone]}`,
      background: gradients[tone],
      boxShadow: '0 10px 22px rgba(19,41,57,0.06)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
        <StatusIcon icon={icon} tone={tone} size="md" />
      </Box>
      <Typography sx={{ fontSize: '13px', fontWeight: 500, color: config?.iconColor, maxWidth: '65%', lineHeight: 1.3 }}>
        {label}
      </Typography>
      <Typography sx={{ mt: 'auto', fontSize: '28px', fontWeight: 600, color: config?.iconColor, lineHeight: 1 }}>
        {String(value).padStart(2, '0')}
      </Typography>
    </Box>
  );
};

// ─── Notification card ─────────────────────────────────────────────

const NotifCard = ({ tone, label, date, text, icon }) => {
  const config = TONE_REFERENCE.find(t => t.tone === tone);
  const borderColors = { info: '#A3D3F5', success: '#BDF0A8', warning: '#FFE799', error: '#F0A8AC', hold: '#FFD4AA', neutral: '#D9D9D9' };
  const bgColors = { info: '#F6FAFD', success: '#F6FDF6', warning: '#FDFDF6', error: '#FDF6F6', hold: '#FFFBF7', neutral: '#F9F9F9' };

  return (
    <Box sx={{
      display: 'flex', alignItems: 'flex-start', gap: 1.5,
      p: '12px 16px', mb: 1.5,
      borderRadius: '10px',
      border: `1px solid ${borderColors[tone]}`,
      background: bgColors[tone],
    }}>
      <StatusIcon icon={icon} tone={tone} size="sm" />
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.25 }}>
          <Typography sx={{ fontSize: '13px', fontWeight: 700, color: config?.iconColor }}>{label}</Typography>
          <Typography sx={{ fontSize: '12px', color: '#808080' }}>{date}</Typography>
        </Box>
        <Typography sx={{ fontSize: '13px', color: '#4D4D4D', lineHeight: 1.55 }}>{text}</Typography>
      </Box>
    </Box>
  );
};

// ─── Page ──────────────────────────────────────────────────────────

const StatusIconDemo = () => (
  <Box sx={{ maxWidth: 920, mx: 'auto', px: { xs: 2, md: 4 }, py: 5, fontFamily: 'var(--font-sans, "Noto Sans", sans-serif)' }}>

    {/* Heading */}
    <Box sx={{ mb: 5 }}>
      <Typography sx={{ fontSize: '22px', fontWeight: 700, color: '#132939', mb: 0.5 }}>
        StatusIcon — Component Demo
      </Typography>
      <Typography sx={{ fontSize: '13px', color: '#808080', lineHeight: 1.7 }}>
        Reusable layered-ring icon component. Colors match <strong>WorklistStats</strong> exactly.
        6 tones · 5 sizes · pulse & shadow modifiers.
      </Typography>
    </Box>

    <Divider sx={{ mb: 5 }} />

    {/* ── 1. Tone reference with color swatches ── */}
    <Section
      title="1 · All Tones — with colour reference"
      description="Every outer/inner/icon value pulled directly from WorklistStats.css and index.css."
    >
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        {TONE_REFERENCE.map(({ tone, label, outer, inner, iconColor, source, aliases, icon }) => (
          <Box key={tone} sx={{
            border: '1px solid #F2F2F2',
            borderRadius: '12px',
            p: 2,
            background: '#fff',
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
            minWidth: 240,
          }}>
            {/* Icon preview */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <StatusIcon icon={icon} tone={tone} size="lg" />
              <Box>
                <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#262626' }}>{label}</Typography>
                <Typography sx={{ fontSize: '11px', color: '#808080' }}>aliases: {aliases}</Typography>
              </Box>
            </Box>

            {/* Colour swatches */}
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              {/* Outer ring swatch */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: outer, border: '1px solid rgba(0,0,0,0.08)' }} />
                <Typography sx={{ fontSize: '9px', color: '#808080', fontFamily: 'monospace' }}>{outer}</Typography>
                <Typography sx={{ fontSize: '9px', color: '#aaa' }}>outer</Typography>
              </Box>
              {/* Inner circle swatch */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: inner, border: '1px solid rgba(0,0,0,0.08)' }} />
                <Typography sx={{ fontSize: '9px', color: '#808080', fontFamily: 'monospace' }}>{inner}</Typography>
                <Typography sx={{ fontSize: '9px', color: '#aaa' }}>inner</Typography>
              </Box>
              {/* Icon colour swatch */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                <Box sx={{ width: 28, height: 28, borderRadius: '50%', backgroundColor: iconColor, border: '1px solid rgba(0,0,0,0.08)' }} />
                <Typography sx={{ fontSize: '9px', color: '#808080', fontFamily: 'monospace' }}>{iconColor}</Typography>
                <Typography sx={{ fontSize: '9px', color: '#aaa' }}>icon</Typography>
              </Box>
            </Box>

            <Typography sx={{ fontSize: '10px', color: '#1B6498', fontStyle: 'italic' }}>Source: {source}</Typography>
          </Box>
        ))}
      </Box>

      <Snippet code={`// The new "hold / caution" tone (peach / orange)
// Semantic: on-hold records, requires-attention, softer than error
<StatusIcon icon={MdPauseCircleOutline} tone="hold" />
<StatusIcon icon={MdOutlineInfo}        tone="caution" />  // alias

// All tones
<StatusIcon icon={icon} tone="info"    />  // blue   — total / neutral info
<StatusIcon icon={icon} tone="success" />  // green  — approved / completed
<StatusIcon icon={icon} tone="warning" />  // yellow — pending / caution
<StatusIcon icon={icon} tone="error"   />  // red    — rejected / failed
<StatusIcon icon={icon} tone="hold"    />  // peach  — on hold / requires attention
<StatusIcon icon={icon} tone="neutral" />  // grey   — locked / disabled`} />
    </Section>

    {/* ── 2. All sizes ── */}
    <Section title="2 · All Sizes">
      <Row gap={4} sx={{ alignItems: 'flex-end' }}>
        {(['xs', 'sm', 'md', 'lg', 'xl']).map((size) => (
          <Cell key={size}>
            <StatusIcon icon={MdOutlineCheckCircle} tone="success" size={size} />
            <Label sub={['28px', '34px', '40px', '54px', '76px'][['xs','sm','md','lg','xl'].indexOf(size)]}>
              size="{size}"
            </Label>
          </Cell>
        ))}
      </Row>
      <Snippet code={`<StatusIcon icon={MdCheckCircle} size="xs" />  {/* 28px */}
<StatusIcon icon={MdCheckCircle} size="sm" />  {/* 34px */}
<StatusIcon icon={MdCheckCircle} size="md" />  {/* 40px — default */}
<StatusIcon icon={MdCheckCircle} size="lg" />  {/* 54px */}
<StatusIcon icon={MdCheckCircle} size="xl" />  {/* 76px */}`} />
    </Section>

    {/* ── 3. Pulse + Shadow ── */}
    <Section title="3 · Pulse & Shadow">
      <Row gap={4}>
        {TONE_REFERENCE.slice(0, 5).map(({ tone, icon }) => (
          <Cell key={tone}>
            <StatusIcon icon={icon} tone={tone} size="lg" pulse />
            <Label sub="pulse">{tone}</Label>
          </Cell>
        ))}
      </Row>
      <Box sx={{ mt: 3 }}>
        <Row gap={4}>
          {TONE_REFERENCE.map(({ tone, icon }) => (
            <Cell key={tone}>
              <StatusIcon icon={icon} tone={tone} size="md" shadow />
              <Label sub="shadow">{tone}</Label>
            </Cell>
          ))}
        </Row>
      </Box>
      <Snippet code={`<StatusIcon icon={MdCheckCircle}    tone="success" size="lg" pulse />
<StatusIcon icon={MdOutlineInfo}    tone="hold"    size="lg" pulse />
<StatusIcon icon={MdWarningAmber}   tone="warning" size="md" shadow />
<StatusIcon icon={MdHourglass}      tone="hold"    size="lg" pulse shadow />`} />
    </Section>

    <Divider sx={{ mb: 5 }} />

    {/* ── 4. WorklistStats integration ── */}
    <Section
      title="4 · In Context — WorklistStats Cards"
      description="StatusIcon replaces the inline icon block in WorklistStats — same colors, now reusable."
    >
      <Row gap={2}>
        <StatsCard tone="info"    label="Total Employees" value={12} icon={MdPersonOutline} />
        <StatsCard tone="success" label="Approved"        value={7}  icon={MdOutlineThumbUp} />
        <StatsCard tone="warning" label="Pending"         value={3}  icon={MdOutlineHourglassTop} />
        <StatsCard tone="error"   label="Rejected"        value={1}  icon={MdOutlineCancel} />
        <StatsCard tone="hold"    label="On Hold"         value={1}  icon={MdPauseCircleOutline} />
      </Row>
      <Snippet code={`// WorklistStats card — replace inline icon block:
<Box sx={{ position: 'absolute', top: 16, right: 16 }}>
  <StatusIcon icon={CARD_ICONS[card.tone]} tone={card.tone} size="md" />
</Box>`} />
    </Section>

    {/* ── 5. Notification cards ── */}
    <Section
      title="5 · In Context — Notification / Alert Cards"
      description="Matches Image 3 design: icon left, bold label + date, description text right."
    >
      <NotifCard
        tone="success" icon={MdCheckCircleOutline}
        label="Success" date="02 / 03 / 2026"
        text="Record has been approved and forwarded to the next stage successfully."
      />
      <NotifCard
        tone="error" icon={MdErrorOutline}
        label="Alert" date="02 / 03 / 2026"
        text="Submission failed — the server returned an error. Please try again or contact support."
      />
      <NotifCard
        tone="hold" icon={MdPauseCircleOutline}
        label="On Hold" date="02 / 03 / 2026"
        text="This record has been placed on hold pending additional review by the approver."
      />
      <NotifCard
        tone="info" icon={MdOutlineInfo}
        label="Notification" date="02 / 03 / 2026"
        text="Your session will expire in 10 minutes. Save your work to avoid losing changes."
      />
      <Snippet code={`<Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
  <StatusIcon icon={MdCheckCircleOutline} tone="success" size="sm" />
  <Box>
    <Typography>Success <span>02/03/2026</span></Typography>
    <Typography>Record approved successfully.</Typography>
  </Box>
</Box>

// hold / caution — new tone
<StatusIcon icon={MdPauseCircleOutline} tone="hold" size="sm" />`} />
    </Section>

    <Divider sx={{ mb: 5 }} />

    {/* Props table */}
    <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 2 }}>
      Props Reference
    </Typography>
    <Box component="table" sx={{
      width: '100%', borderCollapse: 'collapse', fontSize: '13px',
      '& th': { background: '#1B6498', color: '#fff', padding: '10px 14px', textAlign: 'left', fontWeight: 600 },
      '& td': { padding: '10px 14px', borderBottom: '1px solid #F2F2F2', color: '#262626', verticalAlign: 'top', lineHeight: 1.5 },
      '& tr:last-child td': { borderBottom: 'none' },
      '& tbody tr:hover td': { background: '#F6FAFD' },
      border: '1px solid #D9D9D9', borderRadius: '8px', overflow: 'hidden',
    }}>
      <thead>
        <tr><th>Prop</th><th>Type / Values</th><th>Default</th><th>Description</th></tr>
      </thead>
      <tbody>
        {[
          ['icon', 'React component', '—', 'Icon rendered inside the inner circle'],
          ['tone', '"info"|"total"|"success"|"approved"|"warning"|"pending"|"error"|"rejected"|"delete"|"hold"|"caution"|"neutral"|"locked"', '"info"', 'Controls outer ring, inner circle, and icon color'],
          ['size', '"xs"|"sm"|"md"|"lg"|"xl"', '"md"', '28 / 34 / 40 / 54 / 76 px'],
          ['pulse', 'boolean', 'false', 'Gentle scale pulse animation'],
          ['shadow', 'boolean', 'false', 'Tone-tinted drop shadow'],
          ['className', 'string', '""', 'Extra class on root'],
          ['style', 'object', '{}', 'Inline style on root'],
          ['iconClassName', 'string', '""', 'Extra class on icon element'],
          ['iconStyle', 'object', '{}', 'Inline style on icon element'],
          ['aria-label', 'string', '"<tone> status"', 'Accessible label'],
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

  </Box>
);

export default StatusIconDemo;