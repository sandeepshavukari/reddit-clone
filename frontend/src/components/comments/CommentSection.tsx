import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Avatar,
  Paper,
  IconButton,
} from '@mui/material';
import {
  ArrowUpward,
  ArrowDownward,
  MoreHoriz,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import type { Comment } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { usePosts } from '../../contexts/PostContext';

interface CommentSectionProps {
  postId: string;
  comments?: Comment[];
}

const CommentSection: React.FC<CommentSectionProps> = ({ postId }) => {
  const { user, isAuthenticated } = useAuth();
  const { comments, createComment, voteComment, deleteComment } = usePosts();
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  const postComments = comments.filter(comment => comment.postId === postId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    setLoading(true);
    try {
      await createComment(postId, {
        content: newComment.trim(),
        parentCommentId: null,
      });
      setNewComment('');
    } catch (error) {
      console.error('Failed to create comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = (commentId: string, voteType: 'up' | 'down') => {
    if (isAuthenticated) {
      voteComment(commentId, voteType);
    }
  };

  const handleDelete = (commentId: string) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      deleteComment(commentId);
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
      {/* Comment Form */}
      {isAuthenticated ? (
        <Paper sx={{ p: 2, mb: 3 }}>
          <Typography variant="subtitle1" gutterBottom>
            Comment as {user?.username}
          </Typography>
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              multiline
              rows={3}
              placeholder="What are your thoughts?"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              disabled={loading}
              sx={{ mb: 2 }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                disabled={!newComment.trim() || loading}
              >
                Comment
              </Button>
            </Box>
          </form>
        </Paper>
      ) : (
        <Paper sx={{ p: 3, textAlign: 'center', mb: 3 }}>
          <Typography variant="body1" color="text.secondary">
            Please log in to comment
          </Typography>
        </Paper>
      )}

      {/* Comments List */}
      <Typography variant="h6" gutterBottom>
        {postComments.length} Comments
      </Typography>

      {postComments.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            No comments yet. Be the first to share your thoughts!
          </Typography>
        </Paper>
      ) : (
        postComments.map((comment) => (
          <Paper key={comment.id} sx={{ p: 2, mb: 2 }}>
            <Box sx={{ display: 'flex' }}>
              {/* Vote Buttons */}
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mr: 2 }}>
                <IconButton
                  size="small"
                  onClick={() => handleVote(comment.id, 'up')}
                  color={comment.userVote === 'up' ? 'primary' : 'default'}
                  disabled={!isAuthenticated}
                >
                  <ArrowUpward fontSize="small" />
                </IconButton>
                <Typography variant="body2" fontWeight="bold">
                  {comment.votes}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => handleVote(comment.id, 'down')}
                  color={comment.userVote === 'down' ? 'error' : 'default'}
                  disabled={!isAuthenticated}
                >
                  <ArrowDownward fontSize="small" />
                </IconButton>
              </Box>

              {/* Comment Content */}
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Avatar sx={{ width: 24, height: 24, mr: 1 }}>
                    {comment.author[0]?.toUpperCase()}
                  </Avatar>
                  <Typography variant="body2" fontWeight="bold">
                    {comment.author}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </Typography>
                  {user?.username === comment.author && (
                    <Button
                      size="small"
                      color="error"
                      sx={{ ml: 'auto' }}
                      onClick={() => handleDelete(comment.id)}
                    >
                      Delete
                    </Button>
                  )}
                  <IconButton size="small" sx={{ ml: 1 }}>
                    <MoreHoriz fontSize="small" />
                  </IconButton>
                </Box>

                <Typography variant="body1" paragraph>
                  {comment.content}
                </Typography>
              </Box>
            </Box>
          </Paper>
        ))
      )}
    </Box>
  );
};

export default CommentSection;