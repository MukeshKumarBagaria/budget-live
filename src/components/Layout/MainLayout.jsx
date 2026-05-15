// library/components/layout/MainLayout.jsx
import React from 'react';
import { Box } from '@mui/material';
import  {Header, BlueHeader} from './Header';
import { Sidebar } from './Sidebar';
import { Outlet } from 'react-router-dom';

// Accept 'title' and 'children' as props
const MainLayout = ({ title = "Page Title", children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);

  return (
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'column',
      height: '100vh', 
      width: '100vw', 
      bgcolor: '#f4f7f9', 
      overflow: 'hidden', 
      margin: 0, 
      padding: 0
    }}
      data-sidebar-collapsed={isSidebarCollapsed}
    >
      {/* TOP HEADER - Always visible */}
      <Box sx={{ flexShrink: 0, zIndex: 1300 }}>
        <Header />
      </Box>

      {/* MAIN CONTENT CONTAINER */}
      <Box sx={{ 
        display: 'flex', 
        flexGrow: 1, 
        width: '100%', 
        overflow: 'hidden',
        position: 'relative'
      }}>
        
        {/* SIDEBAR - Positioned absolutely, overlapping blue header */}
        <Box sx={{ 
          position: 'absolute',
          left: 0,
          top: 0,
          width: isSidebarCollapsed ? 84 : 270,
          height: '100%',
          zIndex: 1100,
          padding: '20px 0 20px 20px',
          transition: 'width 0.22s ease'
        }}>
          <Sidebar collapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
        </Box>

        {/* RIGHT CONTENT AREA */}
        <Box sx={{ 
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          overflow: 'hidden'
        }}>
          {/* BLUE HEADER */}
          <Box sx={{ 
            flexShrink: 0,
            zIndex: 1000
          }}>
            <BlueHeader title={title} isSidebarCollapsed={isSidebarCollapsed} />
          </Box>

          {/* MAIN CONTENT AREA */}
          <Box sx={{ 
            flexGrow: 1, 
            overflowY: 'auto',
            pt: '38px',
            pr: '28px',
            pb: '20px',
            pl: isSidebarCollapsed ? '136px' : '313px',
            transition: 'padding-left 0.22s ease',
            bgcolor: '#f4f7f9'
          }}>
            <Outlet />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;