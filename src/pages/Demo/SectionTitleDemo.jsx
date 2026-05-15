import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import SectionTitle from '../../components/ui/SectionTitle/SectionTitle';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { MdOutlineHistory } from 'react-icons/md';
import Button from '../../components/ui/Button/Button';
import { Divider } from '@mui/material';

const SectionTitleDemo = () => {
    return (
        <Box sx={{ p: 4, backgroundColor: '#f5f5f5', minHeight: '100vh', fontFamily: 'var(--font-sans, "Noto Sans", sans-serif)' }}>
            <Typography variant="h4" sx={{ mb: 4, fontWeight: 600, color: '#132939' }}>
                SectionTitle Component Demo
            </Typography>

            <Paper sx={{ p: 4, maxWidth: 900, display: 'flex', flexDirection: 'column', gap: 6 }}>
                
                <Box>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                        1. Standard Variant (Title Only)
                    </Typography>
                    <SectionTitle title="Budget Head Details" />
                </Box>

                <Box>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                        2. Title + Subtext
                    </Typography>
                    <SectionTitle 
                        title="File Processing Configuration" 
                        subText="Setup file routing and storage logic below." 
                    />
                </Box>

                <Box>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                        3. With Default Icon
                    </Typography>
                    <SectionTitle 
                        title="System Metadata" 
                        subText="View the internal metadata values registered in the system." 
                        showIcon={true}
                    />
                </Box>

                <Box>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                        4. With Custom Icon Injection
                    </Typography>
                    <SectionTitle 
                        title="Financial Breakdown" 
                        subText="Audit tracking metrics" 
                        icon={<AccountBalanceWalletIcon sx={{ fontSize: '1.2rem' }} />}
                    />
                </Box>

                <Box>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                        5. With buttons
                    </Typography>
                    <SectionTitle 
                        title="Action Control Bar" 
                        actions={
                            <>
                                <Button variant="secondary" size='xs' icon={MdOutlineHistory} sx={{ py: 0.5, px: 1.5 }}>
                                   Button
                                </Button>
                                <Button variant="secondary" size='xs' icon={MdOutlineHistory} sx={{ py: 0.5, px: 1.5 }}>
                                    Button
                                </Button>
                                <Button variant="secondary" size='xs' icon={MdOutlineHistory} sx={{ py: 0.5, px: 1.5 }}>
                                    Button
                                </Button>
                                <Button variant="secondary" size='xs' icon={MdOutlineHistory} sx={{ py: 0.5, px: 1.5 }}>
                                  Button
                                </Button>
                            </>
                        }
                    />
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box>
                    <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                        Props Reference
                    </Typography>
                    <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', '& th': { textAlign: 'left', p: 1, backgroundColor: '#1B6498', color: '#fff' }, '& td': { p: 1, borderBottom: '1px solid #D9D9D9' } }}>
                        <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                        <tbody>
                            <tr><td><code>title</code></td><td>string</td><td>—</td><td>Primary heading inside the block.</td></tr>
                            <tr><td><code>subText</code></td><td>string</td><td>—</td><td>Secondary text displayed beneath the title.</td></tr>
                            <tr><td><code>showIcon</code></td><td>boolean</td><td>false</td><td>Toggle default downward arrow.</td></tr>
                            <tr><td><code>icon</code></td><td>ReactNode</td><td>—</td><td>Supply a custom icon.</td></tr>
                            <tr><td><code>actions</code></td><td>ReactNode</td><td>—</td><td>Node for appending controls to the far right.</td></tr>
                            <tr><td><code>sx</code></td><td>object</td><td>—</td><td>Styling prop to override master box container.</td></tr>
                        </tbody>
                    </Box>
                </Box>

            </Paper>
        </Box>
    );
};

export default SectionTitleDemo;
