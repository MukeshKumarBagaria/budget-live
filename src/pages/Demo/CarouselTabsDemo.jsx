/**
 * CarouselTabsDemo.jsx
 * src/pages/Demo/CarouselTabsDemo.jsx
 *
 * Add route in App.jsx:
 *   import CarouselTabsDemo from './pages/Demo/CarouselTabsDemo';
 *   <Route path="/carousel-tabs-demo" element={<CarouselTabsDemo />} />
 */

import React, { useState } from 'react';
import { Box, Typography, Divider, Chip } from '@mui/material';
import {
  MdDashboard, MdListAlt, MdGroup, MdDescription,
  MdBadge, MdTrackChanges, MdAssessment, MdNotificationsActive,
} from 'react-icons/md';
import CarouselTabs from '../../components/ui/CarouselTabs';
import { Button } from '../../components/ui/Button';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const Section = ({ title, description, badge, children }) => (
  <Box sx={{ mb: 5 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: description ? 0.5 : 2 }}>
      <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
        {title}
      </Typography>
      {badge && (
        <Box sx={{ fontSize: '10px', fontWeight: 700, px: 1, py: 0.25, borderRadius: '6px', background: '#E5F4FF', color: '#1B6498' }}>
          {badge}
        </Box>
      )}
    </Box>
    {description && (
      <Typography sx={{ fontSize: '13px', color: '#808080', mb: 2, lineHeight: 1.6 }}>
        {description}
      </Typography>
    )}
    {children}
  </Box>
);

const Card = ({ children }) => (
  <Box sx={{
    background: '#fff',
    borderRadius: '22px',
    padding: '12px 20px',
    boxShadow: '0 12px 28px rgba(19, 41, 57, 0.08)',
    border: '1px solid rgba(27, 100, 152, 0.08)',
  }}>
    {children}
  </Box>
);

const ActiveLabel = ({ label }) => (
  <Box sx={{ mt: 1.5, display: 'inline-flex', alignItems: 'center', gap: 1, px: 1.5, py: 0.5, background: '#F6FAFD', borderRadius: '8px', border: '1px solid #A3D3F5' }}>
    <Box sx={{ width: 6, height: 6, borderRadius: '50%', background: '#309CE8' }} />
    <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#1A4666' }}>
      Active: <span style={{ color: '#1B6498' }}>{label}</span>
    </Typography>
  </Box>
);

const Snippet = ({ code }) => (
  <Box component="pre" sx={{
    background: '#0E1B25', color: '#A3D3F5', fontSize: '12px', lineHeight: 1.75,
    borderRadius: '10px', p: 2.5, mt: 2, overflowX: 'auto',
    fontFamily: '"Fira Code", "Cascadia Code", monospace',
    border: '1px solid rgba(163, 211, 245, 0.1)',
  }}>
    {code.trim()}
  </Box>
);

// ─── Data ─────────────────────────────────────────────────────────────────────

const WORKLIST_HEADS = [
  { id: 'demand-head',    label: 'Demand Number' },
  { id: 'major-head',     label: 'Major Head' },
  { id: 'sub-major-head', label: 'Sub Major Head' },
  { id: 'minor-head',     label: 'Minor Head' },
  { id: 'detail-head',    label: 'Detail Head' },
  { id: 'segment-code',   label: 'Segment Code' },
  { id: 'object-code',    label: 'Object Code' },
  { id: 'book-no',        label: 'Book Number' },
];

const STATUS_FILTERS = [
  { value: 'ALL', label: 'All Status',               color: 'default'  },
  { value: '4',   label: 'Approved',                 color: 'success'  },
  { value: '2',   label: 'Waiting for Verifier',     color: 'warning'  },
  { value: '3',   label: 'Waiting for Approver',     color: 'warning'  },
  { value: '5',   label: 'Returned to Creator',      color: 'error'    },
  { value: '1',   label: 'Draft Saved',              color: 'default'  },
  { value: '7',   label: 'Rejected',                 color: 'error'    },
];

const NAV_ITEMS = [
  { id: 'dashboard',  label: 'Dashboard',  icon: MdDashboard,          badge: null },
  { id: 'worklist',   label: 'Worklist',   icon: MdListAlt,            badge: 28   },
  { id: 'team',       label: 'Team',       icon: MdGroup,              badge: 3    },
  { id: 'documents',  label: 'Documents',  icon: MdDescription,        badge: null },
  { id: 'profile',    label: 'Profile',    icon: MdBadge,              badge: null },
  { id: 'tracking',   label: 'Tracking',   icon: MdTrackChanges,       badge: null },
  { id: 'audit',      label: 'Audit',      icon: MdAssessment,         badge: null },
  { id: 'alerts',     label: 'Alerts',     icon: MdNotificationsActive, badge: 5   },
];

const MONTHS = [
  { id: '1', label: 'January'   }, { id: '2',  label: 'February'  },
  { id: '3', label: 'March'     }, { id: '4',  label: 'April'     },
  { id: '5', label: 'May'       }, { id: '6',  label: 'June'      },
  { id: '7', label: 'July'      }, { id: '8',  label: 'August'    },
  { id: '9', label: 'September' }, { id: '10', label: 'October'   },
  { id: '11', label: 'November' }, { id: '12', label: 'December'  },
];

const PRIORITY_TAGS = [
  { id: 'all',      label: 'All',      count: 142, bg: '#F2F2F2', text: '#4D4D4D',  activeBg: '#262626', activeText: '#fff'  },
  { id: 'critical', label: 'Critical', count: 12,  bg: '#F7D4D5', text: '#B8141D',  activeBg: '#B8141D', activeText: '#fff'  },
  { id: 'high',     label: 'High',     count: 34,  bg: '#FFF0E5', text: '#FF6A00',  activeBg: '#FF6A00', activeText: '#fff'  },
  { id: 'medium',   label: 'Medium',   count: 56,  bg: '#FFF3CC', text: '#8A6D0F',  activeBg: '#FFC300', activeText: '#333'  },
  { id: 'low',      label: 'Low',      count: 40,  bg: '#DEF7D4', text: '#2C6C13',  activeBg: '#358217', activeText: '#fff'  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

const CarouselTabsDemo = () => {
  const [ex1, setEx1] = useState('demand-head');
  const [ex2, setEx2] = useState('ALL');
  const [ex3, setEx3] = useState('dashboard');
  const [ex4, setEx4] = useState('3');
  const [ex5, setEx5] = useState('all');
  const [exFew, setExFew] = useState('overview');

  const findLabel = (items, id, getId = (i) => i.id) =>
    items.find((i) => getId(i) === id)?.label ?? id;

  return (
    <Box sx={{ maxWidth: 940, mx: 'auto', px: { xs: 2, md: 4 }, py: 5, fontFamily: 'var(--font-sans, "Noto Sans", sans-serif)' }}>

      {/* Heading */}
      <Box sx={{ mb: 5 }}>
        <Typography sx={{ fontSize: '24px', fontWeight: 800, color: '#132939', mb: 0.5, letterSpacing: '-0.5px' }}>
          CarouselTabs — Component Demo
        </Typography>
        <Typography sx={{ fontSize: '13px', color: '#808080', lineHeight: 1.7 }}>
          Generic, reusable horizontal scrolling tabs. Default renders <strong>Button</strong> (primary/secondary).
          Pass <code style={{ background: '#F2F2F2', padding: '1px 5px', borderRadius: 3, fontSize: 12 }}>renderTab</code> for any custom content.
        </Typography>
      </Box>

      <Divider sx={{ mb: 5 }} />

      {/* ─── 1. Default — Button tabs (WorklistHeadSlider replacement) ─── */}
      <Section
        title="1 · Default rendering — WorklistHeadSlider"
        description="No renderTab. Uses Button: primary variant when active, secondary when not. Direct drop-in for WorklistHeadSlider — just simplify the wrapper."
      >
          <CarouselTabs
            items={WORKLIST_HEADS}
            activeId={ex1}
            onChange={setEx1}
          />
        <ActiveLabel label={findLabel(WORKLIST_HEADS, ex1)} />
        <Snippet code={`// WorklistHeadSlider.jsx — now a thin wrapper
import CarouselTabs from '@/components/ui/CarouselTabs';

const WorklistHeadSlider = ({ heads, activeHeadId, onChange }) => (
  <div className="worklist-head-slider">
    <CarouselTabs
      items={heads}
      activeId={activeHeadId}
      onChange={onChange}
    />
  </div>
);`} />
      </Section>

      {/* ─── 2. MUI Chip — status filter ───────────────────────────────────── */}
      <Section
        title="2 · MUI Chip tabs"
        badge="renderTab"
        description="Carousel handles scroll & arrows — you control the visual with renderTab."
      >
          <CarouselTabs
            items={STATUS_FILTERS}
            activeId={ex2}
            onChange={setEx2}
            getKey={(item) => item.value}
            gap="8px"
            containerPadding="4px 0"
            renderTab={({ item, isActive, onClick }) => (
              <Chip
                label={item.label}
                onClick={onClick}
                color={isActive ? (item.color === 'default' ? 'primary' : item.color) : 'default'}
                variant={isActive ? 'filled' : 'outlined'}
                size="small"
                sx={{ fontWeight: isActive ? 700 : 500, cursor: 'pointer', fontSize: '12px' }}
              />
            )}
          />
        <ActiveLabel label={findLabel(STATUS_FILTERS, ex2, (i) => i.value)} />
        <Snippet code={`<CarouselTabs
  items={STATUS_FILTERS}
  activeId={activeStatus}
  onChange={setActiveStatus}
  getKey={(item) => item.value}
  renderTab={({ item, isActive, onClick }) => (
    <Chip
      label={item.label}
      onClick={onClick}
      color={isActive ? item.color : 'default'}
      variant={isActive ? 'filled' : 'outlined'}
    />
  )}
/>`} />
      </Section>

      {/* ─── 3. Icon + badge tabs on dark bg ────────────────────────────────── */}
      <Section
        title="3 · Icon + badge tabs"
        badge="renderTab"
        description="Dark background nav — icon above label with optional count badge."
      >
          <CarouselTabs
            items={NAV_ITEMS}
            activeId={ex3}
            onChange={setEx3}
            gap="4px"
            containerPadding="4px 8px"
          renderTab={({ item, isActive, onClick }) => {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
        padding: '8px 16px', border: 'none', borderRadius: '10px', cursor: 'pointer',
        background: isActive ? '#E5F4FF' : 'transparent',
        color: isActive ? '#1B6498' : '#808080',
        transition: 'all 0.18s ease', position: 'relative', minWidth: '64px',
        fontFamily: 'inherit',
      }}
    >
      {item.badge && (
        <span style={{
          position: 'absolute', top: 4, right: 8,
          background: '#B8141D', color: '#fff', fontSize: '9px', fontWeight: 700,
          minWidth: '16px', height: '16px', borderRadius: '8px',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px',
        }}>
          {item.badge}
        </span>
      )}
      <Icon style={{ fontSize: '20px' }} />
      <span style={{ fontSize: '11px', fontWeight: isActive ? 700 : 500, whiteSpace: 'nowrap' }}>
        {item.label}
      </span>
      {isActive && <span style={{ width: '20px', height: '2px', borderRadius: '2px', background: '#1B6498' }} />}
    </button>
  );
}}
          />
        <ActiveLabel label={findLabel(NAV_ITEMS, ex3)} />
        <Snippet code={`<CarouselTabs
  items={NAV_ITEMS}
  activeId={activeNav}
  onChange={setActiveNav}
  renderTab={({ item, isActive, onClick }) => {
    const Icon = item.icon;
    return (
      <button onClick={onClick} style={{ ... }}>
        {item.badge && <Badge>{item.badge}</Badge>}
        <Icon />
        <span>{item.label}</span>
      </button>
    );
  }}
/>`} />
      </Section>

      {/* ─── 4. Underline tabs — month selector ─────────────────────────────── */}
      <Section
        title="4 · Underline tabs — month selector"
        description="12 months — arrows auto-appear only when the track overflows."
      >
          <CarouselTabs
            items={MONTHS}
            activeId={ex4}
            onChange={setEx4}
            gap="0px"
            containerPadding="0 4px"
            renderTab={({ item, isActive, onClick }) => (
              <button
                type="button"
                onClick={onClick}
                style={{
                  padding: '12px 16px', border: 'none', background: 'transparent', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: '13px', fontWeight: isActive ? 700 : 500,
                  color: isActive ? '#1B6498' : '#808080',
                  borderBottom: isActive ? '2.5px solid #1B6498' : '2.5px solid transparent',
                  transition: 'all 0.15s ease', whiteSpace: 'nowrap',
                }}
              >
                {item.label}
              </button>
            )}
          />
        <ActiveLabel label={findLabel(MONTHS, ex4)} />
        <Snippet code={`<CarouselTabs
  items={MONTHS}
  activeId={selectedMonth}
  onChange={setSelectedMonth}
  gap="0px"
  renderTab={({ item, isActive, onClick }) => (
    <button
      onClick={onClick}
      style={{
        borderBottom: isActive ? '2.5px solid #1B6498' : '2.5px solid transparent',
        color: isActive ? '#1B6498' : '#808080',
      }}
    >
      {item.label}
    </button>
  )}
/>`} />
      </Section>

      {/* ─── 5. Priority pills with count ───────────────────────────────────── */}
      <Section
        title="5 · Priority pills with counts"
        badge="renderTab"
        description="showArrows={false} — arrows disabled entirely. Scroll still works via touch/mouse drag."
      >
          <CarouselTabs
            items={PRIORITY_TAGS}
            activeId={ex5}
            onChange={setEx5}
            gap="8px"
            showArrows={false}
            renderTab={({ item, isActive, onClick }) => (
              <button
                type="button"
                onClick={onClick}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  padding: '6px 14px', borderRadius: '999px', border: 'none', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: '13px', fontWeight: 600,
                  background: isActive ? item.activeBg : item.bg,
                  color: isActive ? item.activeText : item.text,
                  transition: 'all 0.18s ease',
                  boxShadow: isActive ? '0 3px 10px rgba(0,0,0,0.15)' : 'none',
                }}
              >
                {item.label}
                <span style={{
                  fontSize: '11px', fontWeight: 700, borderRadius: '99px', padding: '1px 7px', lineHeight: 1.4,
                  background: isActive ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.08)',
                }}>
                  {item.count}
                </span>
              </button>
            )}
          />
        <ActiveLabel label={findLabel(PRIORITY_TAGS, ex5)} />
        <Snippet code={`<CarouselTabs
  items={PRIORITY_TAGS}
  activeId={activePriority}
  onChange={setActivePriority}
  showArrows={false}          // no arrows — touch/mouse scroll still works
  renderTab={({ item, isActive, onClick }) => (
    <button onClick={onClick} style={{ background: isActive ? item.activeBg : item.bg }}>
      {item.label}
      <span>{item.count}</span>
    </button>
  )}
/>`} />
      </Section>

      {/* ─── 6. Few items — arrows auto-hide ────────────────────────────────── */}
      <Section
        title="6 · Few items — arrows auto-hide"
        description="showArrowsOnlyWhenOverflow (default: true). With 3 tabs there's no overflow so arrows are hidden. Resize the window to see them appear."
      >
          <CarouselTabs
            items={[
              { id: 'overview', label: 'Overview' },
              { id: 'details',  label: 'Details'  },
              { id: 'audit',    label: 'Audit Trail' },
            ]}
            activeId={exFew}
            onChange={setExFew}
          />
        <ActiveLabel label={exFew.charAt(0).toUpperCase() + exFew.slice(1)} />
        <Snippet code={`// Arrows auto-hide when all tabs fit — no prop needed (default behaviour)
<CarouselTabs
  items={[
    { id: 'overview', label: 'Overview' },
    { id: 'details',  label: 'Details'  },
    { id: 'audit',    label: 'Audit Trail' },
  ]}
  activeId={activeTab}
  onChange={setActiveTab}
/>`} />
      </Section>

      <Divider sx={{ mb: 5 }} />

      {/* Props table */}
      <Typography sx={{ fontSize: '11px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', letterSpacing: '0.08em', mb: 2 }}>
        Props Reference
      </Typography>
      <Box component="table" sx={{
        width: '100%', borderCollapse: 'collapse', fontSize: '12.5px',
        '& th': { background: '#1B6498', color: '#fff', padding: '10px 14px', textAlign: 'left', fontWeight: 600, fontSize: '12px' },
        '& td': { padding: '10px 14px', borderBottom: '1px solid #F2F2F2', color: '#262626', verticalAlign: 'top', lineHeight: 1.5 },
        '& tr:last-child td': { borderBottom: 'none' },
        '& tbody tr:hover td': { background: '#F6FAFD' },
        border: '1px solid #D9D9D9', borderRadius: '10px', overflow: 'hidden',
      }}>
        <thead>
          <tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr>
        </thead>
        <tbody>
          {[
            ['items', 'Array', '[ ]', 'Array of data objects (any shape)'],
            ['activeId', 'string | number', '—', 'Key of the currently active tab'],
            ['onChange', '(id) => void', '—', 'Called with item key on tab click'],
            ['getKey', '(item) => id', 'item.id', 'Extracts the unique key from each item'],
            ['getLabel', '(item) => string', 'item.label', 'Extracts the label for the default Button tab'],
            ['renderTab', '({ item, isActive, onClick, index }) => ReactNode', 'undefined', 'Custom renderer — replaces Button entirely'],
            ['scrollStep', 'number', '220', 'Pixels scrolled per arrow click'],
            ['gap', 'string (CSS)', '"16px"', 'CSS gap between tab items in the track'],
            ['containerPadding', 'string (CSS)', '"0"', 'Padding around the scroll track'],
            ['showArrows', 'boolean', 'true', 'Show / hide navigation arrows'],
            ['showArrowsOnlyWhenOverflow', 'boolean', 'true', 'Auto-hide arrows when all tabs fit without scrolling'],
            ['defaultTabSx', 'object', '{ }', 'Extra MUI sx overrides applied to the default Button tabs'],
            ['className', 'string', '""', 'Extra className on the root element'],
            ['style', 'object', '{ }', 'Inline style on the root element'],
          ].map(([prop, type, def, desc]) => (
            <tr key={prop}>
              <td><code style={{ background: '#E5F4FF', color: '#1B6498', padding: '1px 6px', borderRadius: 4, fontSize: 11, fontWeight: 700 }}>{prop}</code></td>
              <td style={{ color: '#808080', fontFamily: 'monospace', fontSize: '11.5px' }}>{type}</td>
              <td><code style={{ background: '#F2F2F2', color: '#4D4D4D', padding: '1px 6px', borderRadius: 4, fontSize: 11 }}>{def}</code></td>
              <td style={{ color: '#4D4D4D', fontSize: '12px' }}>{desc}</td>
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
};

export default CarouselTabsDemo;