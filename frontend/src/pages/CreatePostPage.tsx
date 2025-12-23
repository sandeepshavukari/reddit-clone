import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  ToggleButton,
  ToggleButtonGroup,
  InputAdornment,
} from '@mui/material';
import {
  TextFields,
  Link as LinkIcon,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { usePosts } from '../contexts/PostContext';

const CreatePostPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { createPost } = usePosts();
  const navigate = useNavigate();

  const [postType, setPostType] = useState<'text' | 'link'>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [link, setLink] = useState('');
  const [subreddit, setSubreddit] = useState('');
  const [customSubreddit, setCustomSubreddit] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const popularSubreddits = [
    'webdev',
    'programming',
    'technology',
    'gaming',
    'movies',
    'music',
    'science',
    'worldnews',
  ];

  if (!isAuthenticated || !user) {
    return (
      <Container maxWidth="md" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Please log in to create a post
        </Typography>
        <Button variant="contained" href="/login">
          Go to Login
        </Button>
      </Container>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!title.trim()) {
      setError('Title is required');
      setLoading(false);
      return;
    }

    if (!subreddit.trim() && !customSubreddit.trim()) {
      setError('Please select or enter a subreddit');
      setLoading(false);
      return;
    }

    const finalSubreddit = customSubreddit.trim() || subreddit;

    try {
      const newPost = await createPost({
        title: title.trim(),
        content: postType === 'text' ? content.trim() : '',
        link: postType === 'link' ? link.trim() : undefined,
        author: user.username,
        subreddit: finalSubreddit,
      });

      if (newPost) {
        navigate(`/post/${newPost.id}`);
      }
    } catch (err) {
      setError('Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Create a post
      </Typography>

      <Paper elevation={2} sx={{ p: 3 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          {/* Post Type Selector */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Select post type
            </Typography>
            <ToggleButtonGroup
              value={postType}
              exclusive
              onChange={(_event, newType) => newType && setPostType(newType)}
              aria-label="post type"
              fullWidth
            >
              <ToggleButton value="text">
                <TextFields sx={{ mr: 1 }} />
                Text
              </ToggleButton>
              <ToggleButton value="link">
                <LinkIcon sx={{ mr: 1 }} />
                Link
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Subreddit Selection */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Choose a community
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
              {popularSubreddits.map((sub) => (
                <Button
                  key={sub}
                  variant={subreddit === sub ? 'contained' : 'outlined'}
                  onClick={() => {
                    setSubreddit(sub);
                    setCustomSubreddit('');
                  }}
                  size="small"
                >
                  r/{sub}
                </Button>
              ))}
            </Box>
            <TextField
              fullWidth
              label="Or enter custom subreddit"
              value={customSubreddit}
              onChange={(e) => {
                setCustomSubreddit(e.target.value);
                setSubreddit('');
              }}
              placeholder="e.g., mycommunity"
            />
          </Box>

          {/* Title */}
          <TextField
            fullWidth
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            margin="normal"
            required
            placeholder="An interesting title"
            sx={{ mb: 3 }}
          />

          {/* Content or Link */}
          {postType === 'text' ? (
            <TextField
              fullWidth
              label="Text (optional)"
              multiline
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              margin="normal"
              placeholder="Share your thoughts..."
              sx={{ mb: 3 }}
            />
          ) : (
            <TextField
              fullWidth
              label="URL"
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              margin="normal"
              required
              placeholder="https://example.com"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LinkIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />
          )}

          {/* Buttons */}
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 3 }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={loading}
            >
              {loading ? 'Posting...' : 'Post'}
            </Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default CreatePostPage;