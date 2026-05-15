import React from 'react';
import { Box, Typography, Paper, Divider } from '@mui/material';
import { colors, semantic } from '../../utils/theme';

const CodeBlock = ({ title, code }) => (
    <Box sx={{ mb: 3 }}>
        {title && <Typography sx={{ fontSize: '12px', fontWeight: 700, color: '#1B6498', mb: 1 }}>{title}</Typography>}
        <Box component="pre" sx={{ 
            p: 2, borderRadius: '8px', backgroundColor: '#0E1B25', color: '#A3D3F5', 
            fontSize: '12px', overflowX: 'auto', m: 0, fontFamily: 'monospace',
            border: '1px solid rgba(163,211,245,0.1)'
        }}>
            {code}
        </Box>
    </Box>
);

const ColorBlock = ({ name, hex }) => (
    <Box sx={{ display: 'flex', flexDirection: 'column', width: 80, mb: 2 }}>
        <Box 
            sx={{ 
                height: 60, 
                backgroundColor: hex, 
                borderRadius: '8px', 
                mb: 1, 
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                border: '1px solid rgba(0,0,0,0.05)'
            }} 
        />
        <Typography sx={{ fontSize: '11px', fontWeight: 600, color: '#4D4D4D', textTransform: 'capitalize' }}>
            {name}
        </Typography>
        <Typography sx={{ fontSize: '10px', color: '#808080', fontFamily: 'monospace' }}>
            {hex}
        </Typography>
    </Box>
);

const PaletteRow = ({ title, palette }) => (
    <Box sx={{ mb: 4 }}>
        <Typography sx={{ fontSize: '14px', fontWeight: 700, color: '#1B6498', mb: 2 }}>
            {title}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
            {Object.entries(palette).map(([key, hex]) => (
                <ColorBlock key={key} name={key} hex={hex} />
            ))}
        </Box>
    </Box>
);

const SemanticBlock = ({ label, hex, description }) => (
    <Paper sx={{ display: 'flex', alignItems: 'center', p: 2, gap: 2, border: '1px solid #E6E6E6', boxShadow: 'none' }}>
        <Box sx={{ width: 40, height: 40, borderRadius: '6px', backgroundColor: hex, flexShrink: 0, border: '1px solid rgba(0,0,0,0.1)' }} />
        <Box>
            <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#262626' }}>{label}</Typography>
            <Typography sx={{ fontSize: '11px', color: '#808080', fontFamily: 'monospace', mt: 0.5 }}>{hex}</Typography>
        </Box>
        <Typography sx={{ fontSize: '12px', color: '#666', ml: 'auto', textAlign: 'right' }}>
            {description}
        </Typography>
    </Paper>
);

const ColorPaletteDemo = () => {
    return (
        <Box sx={{ p: { xs: 2, md: 4 }, backgroundColor: '#FAFAFA', minHeight: '100vh', fontFamily: 'var(--font-sans, "Noto Sans", sans-serif)' }}>
            <Typography variant="h5" sx={{ mb: 1, fontWeight: 700, color: '#132939' }}>
                Color Palette Gallery
            </Typography>
            <Typography sx={{ mb: 5, color: '#808080', fontSize: '14px' }}>
                Standardized design tokens tracking single source of truth from Figma. Contains code guides for MUI <code style={{ backgroundColor: '#e2e8f0', padding: '2px 6px', borderRadius: 4 }}>sx</code>, native <code style={{ backgroundColor: '#e2e8f0', padding: '2px 6px', borderRadius: 4 }}>style</code>, Tailwind classes, and CSS variables.
            </Typography>

            <Divider sx={{ mb: 4 }} />

            {/* Comprehensive Usage Guide */}
            <Typography sx={{ fontSize: '18px', fontWeight: 700, color: '#132939', mb: 3 }}>
                How to Use Colors
            </Typography>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4, mb: 6 }}>
                <Box>
                    <Typography sx={{ fontSize: '15px', fontWeight: 600, color: '#262626', mb: 2 }}>
                        1. React JS (MUI <code>sx</code> & Inline Styles)
                    </Typography>
                    <Typography sx={{ fontSize: '13px', color: '#666', mb: 2, lineHeight: 1.6 }}>
                        Import the <code>colors</code> or <code>semantic</code> dictionaries directly from <code>src/utils/theme</code>. Ideal for MUI components.
                    </Typography>
                    <CodeBlock 
                        title="Importing & Applying" 
                        code={`import { colors, semantic } from '@/utils/theme';

// Example 1: Using MUI 'sx' prop
<Box sx={{ backgroundColor: semantic.primary, color: colors.text.whitePrimary }}>
  Hello World
</Box>

// Example 2: Font coloring inline
<p style={{ color: colors.blue[700], borderBottom: \`1px solid \${colors.grey[200]}\` }}>
  Underlined Text
</p>`} 
                    />
                </Box>
                
                <Box>
                    <Typography sx={{ fontSize: '15px', fontWeight: 600, color: '#262626', mb: 2 }}>
                        2. Tailwind Classes & External CSS
                    </Typography>
                    <Typography sx={{ fontSize: '13px', color: '#666', mb: 2, lineHeight: 1.6 }}>
                        Colors are automatically ported from Figma into Tailwind via <code>index.css</code>. Prefix names with <code>bg-</code>, <code>text-</code>, or <code>border-</code>.
                    </Typography>
                    <CodeBlock 
                        title="Tailwind & Native CSS" 
                        code={`/* Example 1: Tailwind Classes */
<div className="bg-primary text-on-dark border border-blue-200">
  <span className="text-success font-bold">Success!</span>
</div>

/* Example 2: External/Internal CSS */
.my-custom-card {
  background-color: var(--color-blue-50);
  color: var(--color-text-dark-primary);
  border: 1px solid var(--color-border);
}`} 
                    />
                </Box>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* Semantic Use Cases */}
            <Typography sx={{ fontSize: '16px', fontWeight: 600, color: '#132939', mb: 3 }}>
                Semantic Applications
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 6 }}>
                <SemanticBlock label="semantic.primary" hex={semantic.primary} description="Main application brand color. Used for prominent active actions." />
                <SemanticBlock label="semantic.success" hex={semantic.success} description="Success states, completion, safe operations." />
                <SemanticBlock label="semantic.error" hex={semantic.error} description="Destructive actions, rejection, urgent warnings." />
                <SemanticBlock label="semantic.warning" hex={semantic.warning} description="Non-blocking alerts, drafts, or warnings." />
            </Box>

            <Divider sx={{ mb: 5 }} />

            {/* Raw Dictionaries */}
            <Typography sx={{ fontSize: '16px', fontWeight: 600, color: '#132939', mb: 4 }}>
                Raw Color Dictionaries
            </Typography>
            
            <PaletteRow title="Blue (Primary Scaling)" palette={colors.blue} />
            <PaletteRow title="Yellow (Accent Scaling)" palette={colors.yellow} />
            <PaletteRow title="Green (Success Scaling)" palette={colors.green} />
            <PaletteRow title="Red (Destructive Scaling)" palette={colors.red} />
            <PaletteRow title="Orange (Reset Scaling)" palette={colors.orange} />
            <PaletteRow title="Grey (Neutral Scaling)" palette={colors.grey} />
        </Box>
    );
};

export default ColorPaletteDemo;
