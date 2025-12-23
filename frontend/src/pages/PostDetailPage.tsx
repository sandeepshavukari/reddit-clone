import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  IconButton,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  ArrowUpward,
  ArrowDownward,
  ChatBubbleOutline,
  ShareOutlined,
  BookmarkBorder,
  MoreHoriz,
  ArrowBack,
  Edit,
  Delete,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';
import { usePosts } from '../contexts/PostContext';
import CommentSection from '../components/comments/CommentSection';

const PostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { fetchPostById, fetchComments, votePost, deletePost, error } = usePosts();
  
  const [post, setPost] = useState<any>(null);
  const [localLoading, setLocalLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadPost();
    }
  }, [id]);

  const loadPost = async () => {
    setLocalLoading(true);
    try {
      const fetchedPost = await fetchPostById(id!);
      setPost(fetchedPost);
      // load comments for this post
      if (fetchedPost?.id) {
        await fetchComments(String(fetchedPost.id));
      }
    } catch (err) {
      console.error('Failed to load post:', err);
    } finally {
      setLocalLoading(false);
    }
  };

  const handleVote = async (voteType: 'up' | 'down') => {
    if (isAuthenticated && post) {
      await votePost(post.id, voteType);
      loadPost(); // Refresh post data
    }
  };

  const handleDelete = async () => {
    if (post && user?.username === post.author) {
      if (window.confirm('Are you sure you want to delete this post?')) {
        await deletePost(post.id);
        navigate('/');
      }
    }
  };

  if (localLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error || !post) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Alert severity="error">
          {error || 'Post not found'}
        </Alert>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/')}
          sx={{ mt: 2 }}
        >
          Back to Home
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Back Button */}
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate(-1)}
        sx={{ mb: 3 }}
      >
        Back
      </Button>

      {/* Post */}
      <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex' }}>
          {/* Vote Buttons */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mr: 3,
              minWidth: 40,
            }}
          >
            <IconButton
              onClick={() => handleVote('up')}
              color={post.userVote === 'up' ? 'primary' : 'default'}
              disabled={!isAuthenticated}
            >
              <ArrowUpward />
            </IconButton>
            <Typography
              variant="h6"
              fontWeight="bold"
              color={post.votes > 0 ? 'primary.main' : post.votes < 0 ? 'error.main' : 'text.primary'}
            >
              {post.votes}
            </Typography>
            <IconButton
              onClick={() => handleVote('down')}
              color={post.userVote === 'down' ? 'error' : 'default'}
              disabled={!isAuthenticated}
            >
              <ArrowDownward />
            </IconButton>
          </Box>

          {/* Content */}
          <Box sx={{ flex: 1 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Chip
                label={`r/${post.subreddit}`}
                component="a"
                href={`/r/${post.subreddit}`}
                size="small"
                clickable
                sx={{ mr: 1 }}
              />
              <Typography variant="caption" color="text.secondary">
                Posted by{' '}
                <Typography
                  component="span"
                  variant="caption"
                  sx={{ fontWeight: 'bold', cursor: 'pointer' }}
                  onClick={() => navigate(`/user/${post.author}`)}
                >
                  u/{post.author}
                </Typography>
                {' • '}
                {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </Typography>
              
              {user?.username === post.author && (
                <Box sx={{ ml: 'auto' }}>
                  <IconButton size="small" sx={{ mr: 1 }}>
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={handleDelete}>
                    <Delete fontSize="small" />
                  </IconButton>
                </Box>
              )}
            </Box>

            {/* Title */}
            <Typography variant="h4" component="h1" gutterBottom>
              {post.title}
            </Typography>

            {/* Content */}
            {post.content && (
              <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-wrap' }}>
                {post.content}
              </Typography>
            )}

            {/* Link */}
            {post.link && (
              <Box
                sx={{
                  bgcolor: 'grey.50',
                  p: 2,
                  borderRadius: 1,
                  mb: 2,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {post.link}
                </Typography>
              </Box>
            )}

            {/* Actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
              <Button startIcon={<ChatBubbleOutline />}>
                {post.commentCount} Comments
              </Button>
              <Button startIcon={<ShareOutlined />} sx={{ ml: 1 }}>
                Share
              </Button>
              <Button startIcon={<BookmarkBorder />} sx={{ ml: 1 }}>
                Save
              </Button>
              <IconButton sx={{ ml: 'auto' }}>
                <MoreHoriz />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* Comments */}
      <CommentSection postId={post.id} />
    </Container>
  );
};

export default PostDetailPage;