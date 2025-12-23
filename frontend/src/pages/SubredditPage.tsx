import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Grid,
  Box,
  Typography,
  Button,
  Avatar,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  Paper,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  TrendingUp,
  AccessTime,
  Add,
  People,
  Article,
} from '@mui/icons-material';
import PostCard from '../components/posts/PostCard';

import { usePosts } from '../contexts/PostContext';
import { useAuth } from '../contexts/AuthContext';

const SubredditPage: React.FC = () => {
  const { name } = useParams<{ name: string }>();
  const navigate = useNavigate();
  const { posts, loading, error, fetchPosts } = usePosts();
  const { isAuthenticated } = useAuth();
  
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');
  const [subredditPosts, setSubredditPosts] = useState<any[]>([]);

  useEffect(() => {
    if (name) {
      fetchPosts(sortBy, name);
    }
  }, [name, sortBy]);

  useEffect(() => {
    if (name) {
      const filtered = posts.filter(post => 
        post.subreddit.toLowerCase() === name.toLowerCase()
      );
      setSubredditPosts(filtered);
    }
  }, [posts, name]);

  if (loading && subredditPosts.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  const handleSortChange = (
    _event: React.MouseEvent<HTMLElement>,
    newSortBy: 'latest' | 'popular'
  ) => {
    if (newSortBy !== null) {
      setSortBy(newSortBy);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Subreddit Header */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Avatar
            sx={{
              width: 64,
              height: 64,
              bgcolor: 'primary.main',
              fontSize: '2rem',
              mr: 3,
            }}
          >
            {name?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" component="h1">
              r/{name}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              A community for {name} enthusiasts
            </Typography>
          </Box>
          {isAuthenticated && (
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => navigate('/create-post')}
            >
              Create Post
            </Button>
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Chip
            icon={<People />}
            label={`${subredditPosts.length} Posts`}
            variant="outlined"
          />
          <Chip
            icon={<Article />}
            label="Community"
            variant="outlined"
          />
        </Box>
      </Paper>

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
          {subredditPosts.length === 0 ? (
            <Paper sx={{ p: 8, textAlign: 'center' }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No posts in r/{name} yet
              </Typography>
              <Typography variant="body1" color="text.secondary" paragraph>
                Be the first to create a post!
              </Typography>
              {isAuthenticated && (
                <Button
                  variant="contained"
                  startIcon={<Add />}
                  onClick={() => navigate('/create-post')}
                >
                  Create Post
                </Button>
              )}
            </Paper>
          ) : (
            subredditPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </Grid>

        {/* Sidebar */}
        <Grid xs={12} md={4}>
          <Box sx={{ position: 'sticky', top: 80 }}>
            {/* About Community */}
            <Paper sx={{ p: 3, mb: 2 }}>
              <Typography variant="h6" gutterBottom>
                About r/{name}
              </Typography>
              <Typography variant="body2" color="text.secondary" paragraph>
                Welcome to r/{name}! This community is dedicated to discussions about {name}.
                Share your thoughts, ask questions, and connect with other enthusiasts.
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">Members</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {Math.floor(subredditPosts.length * 10)}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2">Posts</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {subredditPosts.length}
                </Typography>
              </Box>
            </Paper>

            {/* Community Rules */}
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Community Rules
              </Typography>
              <Typography variant="body2" color="text.secondary">
                1. Be respectful
              </Typography>
              <Typography variant="body2" color="text.secondary">
                2. No spam
              </Typography>
              <Typography variant="body2" color="text.secondary">
                3. Stay on topic
              </Typography>
              <Typography variant="body2" color="text.secondary">
                4. Follow Reddit's content policy
              </Typography>
            </Paper>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
};

export default SubredditPage;