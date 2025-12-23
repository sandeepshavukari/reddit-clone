import React from 'react';
import { Box, Container, Grid } from '@mui/material';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, showSidebar = true }) => {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={3}>
          <Grid xs={12} md={showSidebar ? 8 : 12}>
            {children}
          </Grid>
          {showSidebar && (
            <Grid xs={12} md={4}>
              <Sidebar />
            </Grid>
          )}
        </Grid>
      </Container>
    </Box>
  );
};

export default Layout;