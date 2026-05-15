import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';

// Demo Imports
import ActionBarDemo from './ActionBarDemo';
import ButtonDemo from './ButtonDemo';
import CarouselTabsDemo from './CarouselTabsDemo';
import DataTableDemo from './DataTableDemo';
import InputFieldDemo from './InputFieldDemo';
import ModalDemo from './ModalDemo';
import PageTitleDemo from './PageTitleDemo';
import PaginationTestPage from './PaginationTestPage';
import SectionTitleDemo from './SectionTitleDemo';
import StatusIconDemo from './StatusIconDemo';
import ToastDemo from './ToastDemo';
import FormLayoutDemo from './FormLayoutDemo';
import ColorPaletteDemo from './ColorPaletteDemo';

const COMPONENT_LIST = [
    { id: 'color-palette', label: 'Color Palette', component: <ColorPaletteDemo /> },
    { id: 'action-bar', label: 'Action Bar', component: <ActionBarDemo /> },
    { id: 'button', label: 'Button', component: <ButtonDemo /> },
    { id: 'carousel-tabs', label: 'Carousel Tabs', component: <CarouselTabsDemo /> },
    { id: 'data-table', label: 'Data Table', component: <DataTableDemo /> },
    { id: 'form-layout', label: 'Form Layout', component: <FormLayoutDemo /> },
    { id: 'input-field', label: 'Input Field', component: <InputFieldDemo /> },
    { id: 'modal', label: 'Modal Dialogs', component: <ModalDemo /> },
    { id: 'page-title', label: 'Page Title', component: <PageTitleDemo /> },
    { id: 'pagination', label: 'Pagination', component: <PaginationTestPage /> },
    { id: 'section-title', label: 'Section Title', component: <SectionTitleDemo /> },
    { id: 'status-icon', label: 'Status Icon', component: <StatusIconDemo /> },
    { id: 'toast', label: 'Toast Messages', component: <ToastDemo /> },
];

const UIComponentsGallery = () => {
    const [activeComponent, setActiveComponent] = useState(COMPONENT_LIST[0].id);

    const activeDemo = COMPONENT_LIST.find(c => c.id === activeComponent)?.component;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#F8FAFC', fontFamily: 'var(--font-sans, "Noto Sans", sans-serif)' }}>
            
            {/* Top Navigation Gallery Header */}
            <Box 
                sx={{ 
                    width: '100%', 
                    backgroundColor: '#FFFFFF', 
                    borderBottom: '1px solid #E2E8F0',
                    display: 'flex',
                    flexDirection: 'column',
                    p: 2.5,
                    zIndex: 10,
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.03)'
                }}
            >
                <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box>
                        <Typography sx={{ fontSize: '18px', fontWeight: 700, color: '#0F172A', lineHeight: 1 }}>
                            UI Playground
                        </Typography>
                        <Typography sx={{ fontSize: '11px', color: '#64748B', mt: 0.5, fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                            Component Sandbox Gallery
                        </Typography>
                    </Box>
                </Box>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {COMPONENT_LIST.map((comp) => (
                        <button
                            key={comp.id}
                            onClick={() => setActiveComponent(comp.id)}
                            style={{
                                padding: '6px 14px',
                                borderRadius: '99px',
                                border: '1px solid',
                                borderColor: activeComponent === comp.id ? '#1D81C9' : '#E2E8F0',
                                cursor: 'pointer',
                                fontSize: '12px',
                                fontWeight: activeComponent === comp.id ? 700 : 500,
                                outline: 'none',
                                transition: 'all 0.15s ease',
                                backgroundColor: activeComponent === comp.id ? '#E5F4FF' : '#FFFFFF',
                                color: activeComponent === comp.id ? '#1A4666' : '#475569',
                            }}
                            onMouseEnter={e => {
                                if (activeComponent !== comp.id) {
                                    e.currentTarget.style.backgroundColor = '#F8FAFC';
                                    e.currentTarget.style.color = '#0F172A';
                                }
                            }}
                            onMouseLeave={e => {
                                if (activeComponent !== comp.id) {
                                    e.currentTarget.style.backgroundColor = '#FFFFFF';
                                    e.currentTarget.style.color = '#475569';
                                }
                            }}
                        >
                            {comp.label}
                        </button>
                    ))}
                </Box>
            </Box>

            {/* Display Viewport */}
            <Box sx={{ flex: 1, overflowY: 'auto' }}>
                <Box sx={{ width: '100%', minHeight: '100%', position: 'relative' }}>
                    {activeDemo}
                </Box>
            </Box>
            
        </Box>
    );
};

export default UIComponentsGallery;
