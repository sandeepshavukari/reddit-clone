import React from 'react';
import { Link } from 'react-router-dom';
import { Chip, Avatar } from '@mui/material';
import type { ChipProps } from '@mui/material';
import { Tag } from '@mui/icons-material';

interface SubredditChipProps extends Omit<ChipProps, 'avatar'> {
  subreddit: string;
  showIcon?: boolean;
  size?: 'small' | 'medium';
  clickable?: boolean;
}

const SubredditChip: React.FC<SubredditChipProps> = ({
  subreddit,
  showIcon = true,
  size = 'small',
  clickable = true,
  ...props
}) => {
  const chipContent = (
    <Chip
      avatar={
        showIcon ? (
          <Avatar
            sx={{
              width: size === 'small' ? 20 : 24,
              height: size === 'small' ? 20 : 24,
              bgcolor: 'primary.main',
              fontSize: size === 'small' ? '0.75rem' : '0.875rem',
            }}
          >
            {subreddit[0]?.toUpperCase()}
          </Avatar>
        ) : undefined
      }
      label={`r/${subreddit}`}
      size={size}
      variant="outlined"
      icon={!showIcon ? <Tag /> : undefined}
      {...props}
    />
  );

  if (clickable) {
    return (
      <Link to={`/r/${subreddit}`} style={{ textDecoration: 'none' }}>
        {chipContent}
      </Link>
    );
  }

  return chipContent;
};

export default SubredditChip;