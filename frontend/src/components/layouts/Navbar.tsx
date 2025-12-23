import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Button,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Typography,
  InputBase,
  Badge,
  Tooltip,
} from '@mui/material';
import {
  Search as SearchIcon,
  Home as HomeIcon,
  Add as AddIcon,
  Person as PersonIcon,
  Logout as LogoutIcon,
  Login as LoginIcon,
  PersonAdd as PersonAddIcon,
  Notifications as NotificationsIcon,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [unreadCount, setUnreadCount] = React.useState<number>(0);
  const { getUnreadCount } = React.useMemo(() => ({ getUnreadCount: undefined }), []);
  
  // dynamic import of notificationService to avoid startup errors when backend not ready
  React.useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const { notificationService } = await import('../../services/notificationService');
        const poll = async () => {
          try {
            const c = await notificationService.getUnreadCount();
            if (mounted) setUnreadCount(Number(c));
          } catch (e) {
            // ignore
          }
        };
        // initial
        await poll();
        const id = setInterval(poll, 10000);
        return () => clearInterval(id);
      } catch (e) {
        // ignore
      }
    };
    if (isAuthenticated) {
      const cleanupPromise = load();
      return () => {
        mounted = false;
        // no-op for cleanupPromise
      };
    }
  }, [isAuthenticated]);
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
    navigate('/');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <AppBar position="sticky" elevation={1}>
      <Toolbar sx={{ gap: 2 }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Avatar
              sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}
              src="/reddit-logo.png"
            >
              R
            </Avatar>
            <Typography variant="h6" sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>
              Reddit Clone
            </Typography>
          </Box>
        </Link>

        {/* Search Bar */}
        <Box
          component="form"
          onSubmit={handleSearch}
          sx={{
            flexGrow: 1,
            maxWidth: 600,
            display: 'flex',
            alignItems: 'center',
            bgcolor: 'background.default',
            borderRadius: 20,
            px: 2,
            py: 0.5,
          }}
        >
          <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
          <InputBase
            placeholder="Search Reddit"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ flex: 1 }}
          />
        </Box>

        {/* Navigation */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Home">
            <IconButton component={Link} to="/">
              <HomeIcon />
            </IconButton>
          </Tooltip>

          {isAuthenticated && (
            <>
              <Tooltip title="Create Post">
                <IconButton component={Link} to="/create-post">
                  <AddIcon />
                </IconButton>
              </Tooltip>

              <Tooltip title="Notifications">
                <IconButton>
                  <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                  </Badge>
                </IconButton>
              </Tooltip>
            </>
          )}

          {isAuthenticated ? (
            <>
              <Tooltip title="Account">
                <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
                  <Avatar sx={{ width: 32, height: 32 }} src={user?.avatarUrl || undefined}>
                    {!user?.avatarUrl && (user?.username?.[0]?.toUpperCase() || <PersonIcon />)}
                  </Avatar>
                </IconButton>
              </Tooltip>

              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
              >
                <MenuItem onClick={() => { navigate(`/user/${user?.username}`); handleMenuClose(); }}>
                  <PersonIcon sx={{ mr: 2 }} />
                  Profile
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                  <LogoutIcon sx={{ mr: 2 }} />
                  Logout
                </MenuItem>
              </Menu>
            </>
          ) : (
            <>
              <Button
                variant="outlined"
                startIcon={<LoginIcon />}
                component={Link}
                to="/login"
                size="small"
              >
                Login
              </Button>
              <Button
                variant="contained"
                startIcon={<PersonAddIcon />}
                component={Link}
                to="/register"
                size="small"
              >
                Sign Up
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;