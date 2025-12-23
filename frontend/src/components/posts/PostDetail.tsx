import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  IconButton,
  Chip,
  Alert,
  CircularProgress,
  Container,
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  Delete,
  Share,
  BookmarkBorder,
  MoreHoriz,
  Link as LinkIcon,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { usePosts } from '../../contexts/PostContext';
import CommentSection from '../comments/CommentSection';
import VoteButtons from '../ui/VoteButtons';

const PostDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { fetchPostById, deletePost, error } = usePosts();
  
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
    } catch (err) {
      console.error('Failed to load post:', err);
    } finally {
      setLocalLoading(false);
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

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post?.title,
        text: post?.content,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      // Show success message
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
      <Paper elevation={2} sx={{ p: { xs: 2, md: 3 }, mb: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
          {/* Vote Buttons */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'row', md: 'column' },
              alignItems: 'center',
              mr: { xs: 0, md: 3 },
              mb: { xs: 2, md: 0 },
              minWidth: 40,
            }}
          >
            <VoteButtons
              postId={post.id}
              votes={post.votes}
              userVote={post.userVote}
              onVote={(_voteType) => {
                // Handle vote
              }}
              disabled={!isAuthenticated}
            />
          </Box>

          {/* Content */}
          <Box sx={{ flex: 1 }}>
            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
              <Chip
                label={`r/${post.subreddit}`}
                component="a"
                href={`/r/${post.subreddit}`}
                size="small"
                clickable
                sx={{ mr: 1, mb: 1 }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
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
                <Box sx={{ ml: 'auto', display: 'flex', mb: 1 }}>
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
            <Typography variant="h4" component="h1" gutterBottom sx={{ wordBreak: 'break-word' }}>
              {post.title}
            </Typography>

            {/* Content */}
            {post.content && (
              <Typography variant="body1" paragraph sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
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
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <LinkIcon sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  {post.link}
                </Typography>
              </Box>
            )}

            {/* Actions */}
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
              <Button startIcon={<Share />} onClick={handleShare} sx={{ mr: 1 }}>
                Share
              </Button>
              <Button startIcon={<BookmarkBorder />} sx={{ mr: 1 }}>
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

export default PostDetails;