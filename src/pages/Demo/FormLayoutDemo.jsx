import React from 'react';
import { Box, Typography } from '@mui/material';
import { FormLayout, FormSection } from '../../components/Layout/FormLayout';
import InputField from '../../components/ui/InputField/InputField';
import { PageTitle } from '../../components/ui/PageTitle';
import { Divider } from '@mui/material';
import Button from '../../components/ui/Button/Button';
import ActionBar from '../../components/ui/ActionBar/ActionBar';

const FormLayoutDemo = () => {
    return (
        <Box sx={{ p: { xs: 2, md: 4 }, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
            <Typography variant="h5" sx={{ mb: 4, fontWeight: 600, color: '#132939' }}>
                FormLayout Component Demo
            </Typography>

            <Typography sx={{ mb: 4, color: '#808080' }}>
                Below is a live implementation of FormLayout acting as the primary page skeleton. It integrates `PageTitle`, multiple `FormSection` grids, and an `ActionBar` stuck to the bottom of the card.
            </Typography>
            
            <Box sx={{ border: '2px solid #E6E6E6', borderRadius: '12px', overflow: 'hidden' }}>
                <FormLayout
                    header={{ title: "Register Employee", subtitle: "Enter employee details for onboarding." }}
                    actions={
                        <ActionBar>
                            <Button variant="reset">Clear Out</Button>
                            <Button variant="draft">Save Later</Button>
                            <Button variant="primary">Submit Data</Button>
                        </ActionBar>
                    }
                >
                    <FormSection columns={2}>
                        <InputField type="text" label="First Name" />
                        <InputField type="text" label="Last Name" />
                        <InputField type="dropdown" label="Department" options={[{ value: 'hr', label: 'HR' }]} />
                        <InputField type="digit" label="Employee ID" />
                    </FormSection>
                    
                    <FormSection columns={1}>
                        <InputField type="textarea" label="System Remarks" placeholder="Any internal notes regarding this onboarding..." />
                    </FormSection>
                </FormLayout>
            </Box>

            <Divider sx={{ my: 4 }} />

            <Box>
                <Typography sx={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', mb: 2 }}>
                    Props Reference
                </Typography>
                <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', '& th': { textAlign: 'left', p: 1, backgroundColor: '#1B6498', color: '#fff' }, '& td': { p: 1, borderBottom: '1px solid #D9D9D9' } }}>
                    <thead><tr><th>Prop</th><th>Type</th><th>Default</th><th>Description</th></tr></thead>
                    <tbody>
                        <tr><td><code>header</code></td><td>{`{ title: string, subtitle?: string }`}</td><td>—</td><td>Passed down cleanly into the embedded PageTitle.</td></tr>
                        <tr><td><code>actions</code></td><td>ReactNode</td><td>—</td><td>Typically receives an ActionBar to snap logic securely onto the layout's footer.</td></tr>
                        <tr><td><code>children</code></td><td>ReactNode</td><td>—</td><td>Insert `FormSection` components to build the grid.</td></tr>
                    </tbody>
                </Box>
            </Box>

        </Box>
    );
};

export default FormLayoutDemo;
