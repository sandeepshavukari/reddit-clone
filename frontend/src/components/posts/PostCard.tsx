import React from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  IconButton,
  Button,
  Chip,
} from '@mui/material';
import {
  ArrowUpward,
  ArrowDownward,
  ChatBubbleOutline,
  ShareOutlined,
  BookmarkBorder,
  MoreHoriz,
  Link as LinkIcon,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import type { Post } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { usePosts } from '../../contexts/PostContext';

interface PostCardProps {
  post: Post;
}

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { user, isAuthenticated } = useAuth();
  const { votePost, deletePost } = usePosts();

  const handleVote = (voteType: 'up' | 'down') => {
    if (isAuthenticated) {
      votePost(post.id, voteType);
    }
  };

  const handleDelete = () => {
    if (user && post.author === user.username) {
      if (window.confirm('Are you sure you want to delete this post?')) {
        deletePost(post.id);
      }
    }
  };

  return (
    <Card sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex' }}>
        {/* Vote Buttons */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            bgcolor: 'grey.50',
            p: 1,
            minWidth: 40,
          }}
        >
          <IconButton
            size="small"
            onClick={() => handleVote('up')}
            color={post.userVote === 'up' ? 'primary' : 'default'}
            disabled={!isAuthenticated}
          >
            <ArrowUpward />
          </IconButton>
          <Typography
            variant="body1"
            fontWeight="bold"
            color={post.votes > 0 ? 'primary.main' : post.votes < 0 ? 'error.main' : 'text.primary'}
          >
            {post.votes}
          </Typography>
          <IconButton
            size="small"
            onClick={() => handleVote('down')}
            color={post.userVote === 'down' ? 'error' : 'default'}
            disabled={!isAuthenticated}
          >
            <ArrowDownward />
          </IconButton>
        </Box>

        {/* Content */}
        <CardContent sx={{ flex: 1, p: 2 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Chip
              label={`r/${post.subreddit}`}
              component={Link}
              to={`/r/${post.subreddit}`}
              size="small"
              clickable
              sx={{ mr: 1 }}
            />
            <Typography variant="caption" color="text.secondary">
              Posted by{' '}
              <Link to={`/user/${post.author}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                u/{post.author}
              </Link>
              {' • '}
              {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
            </Typography>
          </Box>

          {/* Title */}
          <Typography
            variant="h6"
            component={Link}
            to={`/post/${post.id}`}
            sx={{
              textDecoration: 'none',
              color: 'text.primary',
              '&:hover': { color: 'primary.main' },
              display: 'block',
              mb: 1,
            }}
          >
            {post.title}
          </Typography>

          {/* Content/Link Preview */}
          {post.content && (
            <Typography variant="body2" color="text.secondary" paragraph>
              {post.content.length > 200
                ? `${post.content.substring(0, 200)}...`
                : post.content}
            </Typography>
          )}

          {post.imageUrl && (
            <Box
              sx={{
                mb: 2,
                borderRadius: 1,
                overflow: 'hidden',
                maxHeight: 400,
              }}
            >
              <img src={post.imageUrl} alt={post.title} style={{ width: '100%', display: 'block' }} />
            </Box>
          )}

          {post.link && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                bgcolor: 'grey.50',
                p: 1,
                borderRadius: 1,
                mb: 1,
              }}
            >
              <LinkIcon sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                {post.link}
              </Typography>
            </Box>
          )}

          {/* Actions */}
          <CardActions sx={{ px: 0, pt: 1 }}>
            <Button
              startIcon={<ChatBubbleOutline />}
              component={Link}
              to={`/post/${post.id}`}
              size="small"
            >
              {post.commentCount} Comments
            </Button>
            <Button startIcon={<ShareOutlined />} size="small">
              Share
            </Button>
            <Button startIcon={<BookmarkBorder />} size="small">
              Save
            </Button>
            {user?.username === post.author && (
              <Button size="small" color="error" onClick={handleDelete}>
                Delete
              </Button>
            )}
            <IconButton size="small" sx={{ ml: 'auto' }}>
              <MoreHoriz />
            </IconButton>
          </CardActions>
        </CardContent>
      </Box>
    </Card>
  );
};

export default PostCard;