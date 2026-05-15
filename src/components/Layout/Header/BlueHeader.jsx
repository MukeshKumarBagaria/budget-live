import React from 'react';
import { Box, Typography, Avatar, Breadcrumbs, Link } from '@mui/material';
import { useLocation, Link as RouterLink } from 'react-router-dom';

const getDynamicContent = (location) => {
  // 1. Handle Navigation State (from Worklist table, etc.)
  if (location.state && location.state.breadcrumbs) {
    let title = location.state.title;
    if (!title) {
      const breadcrumbs = location.state.breadcrumbs;
      title = `${breadcrumbs[breadcrumbs.length - 1].label} ${breadcrumbs[breadcrumbs.length - 2]?.label || ''}`.trim();
    }
    return { title, breadcrumbs: location.state.breadcrumbs };
  }

  // 2. Fallback to URL parsing
  const pathname = location.pathname;
  let paths = pathname.split('/').filter(Boolean);

  // Base case for Dashboard/Home
  if (paths.length === 0) return { title: 'Dashboard', breadcrumbs: [{ label: 'Home', path: '/' }] };

  const formatWord = (word) => word.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

  const breadcrumbs = paths.map((pathStr, index) => {
    const url = '/' + paths.slice(0, index + 1).join('/');

    return {
      label: formatWord(pathStr),
      path: url,
    };
  });

  // Title Logic
  let title = breadcrumbs[breadcrumbs.length - 1].label;
  if (pathname.includes('/worklist/') && paths.length >= 2) {
    title = `${formatWord(paths[paths.length - 1])} Worklist`;
  } else if (paths.length >= 2) {
    title = `${breadcrumbs[breadcrumbs.length - 1].label} ${breadcrumbs[breadcrumbs.length - 2].label}`;
  }

  return { title, breadcrumbs };
};

const BlueHeader = ({ isSidebarCollapsed = false }) => {
  const location = useLocation();
  const { title, breadcrumbs } = getDynamicContent(location);

  const userStr = localStorage.getItem('user');
  let user = { name: 'User', role: 98 };
  try {
    if (userStr) {
      user = JSON.parse(userStr);
    }
  } catch {
    localStorage.removeItem('user');
  }

  return (
    <Box sx={{
      background: 'var(--color-primary)',
      p: '23px',
      height: '150px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxSizing: 'border-box',
      transition: 'padding-left 0.22s ease',
      pl: isSidebarCollapsed ? '115px' : '300px'
    }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography component="h1" sx={{ color: 'white', fontSize: '1rem', fontWeight: 600, lineHeight: 1.5 }}>
          {title}
        </Typography>

        <Breadcrumbs sx={{ '& .MuiBreadcrumbs-separator': { color: 'rgba(255,255,255,0.6)' } }}>
          {breadcrumbs.map((crumb, index) => {
            const isFirst = index === 0;
            const isLast = index === breadcrumbs.length - 1;

            /** * Logic: 
             * 1. If it's the first route (index 0) -> Not Clickable
             * 2. If it's the current route (last index) -> Not Clickable
             * 3. Anything in the middle -> Clickable
             */
            const isClickable = !isFirst && !isLast;

            return isClickable ? (
              <Link
                key={index}
                component={RouterLink}
                to={crumb.path}
                underline="hover"
                sx={{
                  color: 'rgba(255,255,255,0.7)',
                  '&:hover': { color: 'white' },
                  fontSize: '12px',
                  fontWeight: 400
                }}
              >
                {crumb.label}
              </Link>
            ) : (
              <Typography
                key={index}
                sx={{
                  color: isLast ? 'white' : 'rgba(255,255,255,0.7)',
                  fontSize: '12px',
                  fontWeight: isLast ? 600 : 400
                }}
              >
                {crumb.label}
              </Typography>
            );
          })}
        </Breadcrumbs>
      </Box>

      {/* Info Card */}
      <Box sx={{
        bgcolor: 'rgba(255,255,255,0.1)',
        backdropFilter: 'blur(8px)',
        borderRadius: '16px',
        p: 2,
        minWidth: '350px',
        display: { xs: 'none', md: 'flex' },
        alignItems: 'center',
        gap: 2,
        border: '1px solid rgba(255,255,255,0.2)'
      }}>
        <Avatar variant="rounded" sx={{ width: 50, height: 50, borderRadius: '10px', bgcolor: 'rgba(255,255,255,0.2)', fontSize: '20px', fontWeight: 'bold' }}>
          {user.name.charAt(0)}
        </Avatar>
        <Box>
          <Typography sx={{ color: 'white', fontWeight: 700, fontSize: '14px' }}>{user.name}</Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '11px' }}>Role ID: {user.role}</Typography>
          <Typography sx={{ color: 'var(--color-warning)', fontSize: '10px', fontWeight: 600, mt: 0.5 }}>
            Session Active
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default BlueHeader;