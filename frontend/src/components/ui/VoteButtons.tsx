import React from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { ArrowUpward, ArrowDownward } from '@mui/icons-material';

interface VoteButtonsProps {
  postId: string;
  votes: number;
  userVote?: 'up' | 'down' | null;
  onVote: (postId: string, voteType: 'up' | 'down') => void;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
}

const VoteButtons: React.FC<VoteButtonsProps> = ({
  postId,
  votes,
  userVote,
  onVote,
  disabled = false,
  size = 'medium',
}) => {
  const iconSize: 'small' | 'medium' | 'large' = size;

  const handleUpvote = () => {
    if (!disabled) {
      onVote(postId, 'up');
    }
  };

  const handleDownvote = () => {
    if (!disabled) {
      onVote(postId, 'down');
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: size === 'small' ? 0.5 : 1,
      }}
    >
      <IconButton
        size={iconSize}
        onClick={handleUpvote}
        color={userVote === 'up' ? 'primary' : 'default'}
        disabled={disabled}
        sx={{
          '&:hover': {
            color: 'primary.main',
            bgcolor: 'primary.50',
          },
        }}
      >
        <ArrowUpward fontSize={iconSize} />
      </IconButton>

      <Typography
        variant={size === 'small' ? 'body2' : 'body1'}
        fontWeight="bold"
        color={
          votes > 0
            ? 'primary.main'
            : votes < 0
            ? 'error.main'
            : 'text.primary'
        }
        sx={{ userSelect: 'none' }}
      >
        {votes}
      </Typography>

      <IconButton
        size={iconSize}
        onClick={handleDownvote}
        color={userVote === 'down' ? 'error' : 'default'}
        disabled={disabled}
        sx={{
          '&:hover': {
            color: 'error.main',
            bgcolor: 'error.50',
          },
        }}
      >
        <ArrowDownward fontSize={iconSize} />
      </IconButton>
    </Box>
  );
};

export default VoteButtons;