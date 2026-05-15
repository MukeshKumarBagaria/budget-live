import React from 'react';
import { Box, Typography, Paper, Divider } from '@mui/material';
import { PageTitle } from '../../components/ui/PageTitle';

const PageTitleDemo = () => {
    return (
        <Box sx={{ p: 4, backgroundColor: '#f5f5f5', minHeight: '100vh', fontFamily: 'var(--font-sans, "Noto Sans", sans-serif)' }}>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 600, color: '#132939' }}>
                PageTitle Component Demo
            </Typography>

            <Paper sx={{ p: 4, maxWidth: 900, display: 'flex', flexDirection: 'column', gap: 6 }}>
                
                <Box>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                        1. Basic Title
                    </Typography>
                    {/* Render PageTitle within a bounded box to show spacing */}
                    <Box sx={{ border: '1px dashed #A3D3F5', backgroundColor: '#fff', borderRadius: '8px' }}>
                        <PageTitle title="Create Minor Head" />
                    </Box>
                </Box>

                <Box>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                        2. Title with Subtitle
                    </Typography>
                    {/* Render PageTitle within a bounded box to show spacing */}
                    <Box sx={{ border: '1px dashed #A3D3F5', backgroundColor: '#fff', borderRadius: '8px' }}>
                        <PageTitle 
                            title="Verify Demand Master" 
                            subtitle="Review and verify the demand master record details." 
                        />
                    </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                        Props Reference
                    </Typography>
                    <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', '& th': { textAlign: 'left', p: 1, backgroundColor: '#1B6498', color: '#fff' }, '& td': { p: 1, borderBottom: '1px solid #D9D9D9' } }}>
                        <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                        <tbody>
                            <tr><td><code>title</code></td><td>string</td><td>—</td><td>Required main title text.</td></tr>
                            <tr><td><code>subtitle</code></td><td>string</td><td>—</td><td>Optional subtitle string for secondary info.</td></tr>
                        </tbody>
                    </Box>
                </Box>

            </Paper>
        </Box>
    );
};

export default PageTitleDemo;
