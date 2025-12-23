import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  CircularProgress,
  Alert,
  Button,
} from '@mui/material';
import {
  TrendingUp,
  AccessTime,
  Add,
} from '@mui/icons-material';
import PostCard from '../components/posts/PostCard';
import Sidebar from '../components/layouts/Sidebar';
import { usePosts } from '../contexts/PostContext';
import { useAuth } from '../contexts/AuthContext';

const Home: React.FC = () => {
  const { posts, loading, error, fetchPosts } = usePosts();
  const { isAuthenticated } = useAuth();
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');

  useEffect(() => {
    fetchPosts(sortBy);
  }, [sortBy]);

  const handleSortChange = (
    _event: React.MouseEvent<HTMLElement>,
    newSortBy: 'latest' | 'popular'
  ) => {
    if (newSortBy !== null) {
      setSortBy(newSortBy);
    }
  };

  if (loading && posts.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid xs={12} md={8}>
          {/* Sort Buttons */}
          <Box sx={{ mb: 3 }}>
            <ToggleButtonGroup
              value={sortBy}
              exclusive
              onChange={handleSortChange}
              aria-label="sort posts"
              size="small"
            >
              <ToggleButton value="popular">
                <TrendingUp sx={{ mr: 1 }} />
                Popular
              </ToggleButton>
              <ToggleButton value="latest">
                <AccessTime sx={{ mr: 1 }} />
                Latest
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Posts */}
          {posts.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No posts yet
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Be the first to create a post!
              </Typography>
              {isAuthenticated && (
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  href="/create-post"
                >
                  Create Post
                </Button>
              )}
            </Box>
          ) : (
            posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </Grid>

        {/* Sidebar */}
        <Grid xs={12} md={4}>
          <Sidebar />
        </Grid>
      </Grid>
    </Container>
  );
};

export default Home;