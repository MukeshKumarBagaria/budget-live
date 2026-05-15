import React, { useState } from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { Pagination } from '../../components/ui/Pagination';

export default function PaginationTestPage() {
    const [pageCase1, setPageCase1] = useState(1);
    const [pageCase2, setPageCase2] = useState(1);
    const [pageCase3, setPageCase3] = useState(1);
    const [pageCase4, setPageCase4] = useState(5);

    const renderScenario = (title, description, totalPages, currentPage, onChangePage) => (
        <Box sx={{ mb: 4, p: 3, border: '1px solid #E5E7EB', borderRadius: '12px', background: '#fff' }}>
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 600, color: '#111827' }}>
                {title}
            </Typography>
            <Typography variant="body2" sx={{ mb: 3, color: '#6B7280' }}>
                {description}
            </Typography>
            <Divider sx={{ mb: 3 }} />
            
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                {/* To ensure the demo clearly shows the behavior, wrapping in a box to see how the pagination reacts. */}
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onChange={onChangePage}
                />
            </Box>
            
            <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: '#374151', fontWeight: 500 }}>
                    Current Page: {currentPage} of {totalPages}
                </Typography>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ minHeight: '100vh', background: '#F9FAFB', p: 4 }}>
            <Box sx={{ maxWidth: '800px', margin: '0 auto' }}>
                <Box sx={{ mb: 5 }}>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: '#1F2937', mb: 1 }}>
                        Pagination Component Demo
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#4B5563' }}>
                        This page demonstrates the <code style={{ background: '#E5E7EB', padding: '2px 6px', borderRadius: '4px' }}>Pagination</code> component in various scenarios.
                    </Typography>
                </Box>

                {renderScenario(
                    "Scenario 1: Single Page",
                    "When there is only 1 page. The Next and Previous buttons should be disabled. Currently, it renders 1 page item.",
                    1,
                    pageCase1,
                    setPageCase1
                )}

                {renderScenario(
                    "Scenario 2: Few Pages (e.g., 5 Pages)",
                    "A moderate amount of pages where all pages might fit without ellipses.",
                    5,
                    pageCase2,
                    setPageCase2
                )}

                {renderScenario(
                    "Scenario 3: Many Pages (e.g., 15 Pages)",
                    "A scenario with more than 10 pages. Ellipses will appear dynamically as you navigate.",
                    15,
                    pageCase3,
                    setPageCase3
                )}

                {renderScenario(
                    "Scenario 4: Many Pages - Middle selection",
                    "A scenario with more than 10 pages, showing what happens when a middle page is selected.",
                    20,
                    pageCase4,
                    setPageCase4
                )}
            </Box>
        </Box>
    );
}
