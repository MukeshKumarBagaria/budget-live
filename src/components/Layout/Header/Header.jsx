import React, { useState } from 'react';
import { Box, Typography, Avatar, InputBase, Badge, IconButton, styled, Menu, MenuItem, Divider, ListItemIcon } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsIcon from '@mui/icons-material/Notifications';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import LogoutIcon from '@mui/icons-material/Logout';
import logo from '../../../assets/logo.png';
import { useNavigate } from 'react-router-dom';
const SearchContainer = styled('div')({
  position: 'relative',
  borderRadius: '8px',
  backgroundColor: '#f1f4f9',
  width: '350px',
  display: 'flex',
  alignItems: 'center',
  padding: '4px 12px',
});

const ROLES = [
    { id: 'creator', label: 'Creator', roleId: 98 },
    { id: 'verifier', label: 'Verifier', roleId: 99 },
    { id: 'approver', label: 'Approver', roleId: 100 },
];

export default function Header() {
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  
  // Read user from localStorage
  const userStr = localStorage.getItem('user');
  let user = { name: 'Creator User', role: 98 };
  try {
    if (userStr) {
      user = JSON.parse(userStr);
    }
  } catch {
    localStorage.removeItem('user');
  }
  
  const currentRole = ROLES.find(r => r.roleId === user.role) || ROLES[0];

  const handleOpenMenu = (event) => setAnchorEl(event.currentTarget);
  const handleCloseMenu = () => setAnchorEl(null);

  const handleRoleChange = (roleObj) => {
      const updatedUser = { ...user, role: roleObj.roleId, name: `${roleObj.label} User` };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      handleCloseMenu();
      window.dispatchEvent(new Event('userChanged'));
      navigate('/worklist/demand-head');
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    handleCloseMenu();
    navigate('/login');
  };

  return (
    <Box sx={{ 
      height: '70px', 
      bgcolor: 'white', 
      px: 3, 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between',
      borderBottom: '1px solid #eee',
      zIndex: 1201,
      flexShrink: 0
    }}>
      {/* Branding inside Top Bar */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box component="img" src={logo} sx={{ width: 46 }} />
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography sx={{ fontWeight: 800, color: 'var(--color-primary)', fontSize: '22px', lineHeight: 1.1 }}>
            IFMIS-NG
          </Typography>
          <Typography sx={{ fontSize: '13px', color: 'gray', fontWeight: 600 }}>Financial Management</Typography>
        </Box>
      </Box>

      {/* Search and User Section */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
        <SearchContainer>
          <SearchIcon sx={{ color: 'gray', fontSize: '20px' }} />
          <InputBase placeholder="Search" sx={{ ml: 1, flex: 1, fontSize: '14px' }} />
        </SearchContainer>

        <IconButton>
          <Badge badgeContent={5} color="error">
            <NotificationsIcon sx={{ color: 'var(--color-primary)' }} />
          </Badge>
        </IconButton>

        <Box 
            sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', p: 0.5, borderRadius: 1, '&:hover': { bgcolor: '#f5f5f5' } }}
            onClick={handleOpenMenu}
        >
          <Avatar sx={{ bgcolor: 'var(--color-primary-light)', color: 'var(--color-primary)', width: 32, height: 32, fontSize: '12px', fontWeight: 700 }}>
            {currentRole.label.charAt(0)}
          </Avatar>
          <Typography sx={{ fontSize: '13px', fontWeight: 600, color: '#333' }}>
            {currentRole.label}
          </Typography>
          <KeyboardArrowDownIcon sx={{ color: 'gray', fontSize: '18px' }} />
        </Box>

        <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleCloseMenu}
            PaperProps={{ sx: { width: 160, mt: 1 } }}
        >
            {ROLES.map((r) => (
                <MenuItem 
                    key={r.id} 
                    onClick={() => handleRoleChange(r)}
                    selected={r.roleId === currentRole.roleId}
                    sx={{ fontSize: '14px', fontWeight: 500 }}
                >
                    {r.label}
                </MenuItem>
            ))}
            <Divider />
            <MenuItem onClick={handleLogout} sx={{ fontSize: '14px', fontWeight: 500, color: 'error.main' }}>
                <ListItemIcon>
                    <LogoutIcon fontSize="small" color="error" />
                </ListItemIcon>
                Logout
            </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
}