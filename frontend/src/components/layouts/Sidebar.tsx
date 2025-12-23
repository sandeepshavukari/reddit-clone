import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardHeader,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Typography,
  Button,
  Divider,
  Chip,
  Box,
} from '@mui/material';
import {
  Add,
  People,
  Category,
  ExpandMore,
  ExpandLess,
} from '@mui/icons-material';
import { postService } from '../../services/postService';

const Sidebar: React.FC = () => {
  const [subreddits, setSubreddits] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const fetchSubreddits = async () => {
      try {
        const data = await postService.getSubreddits();
        setSubreddits(data);
      } catch (error) {
        console.error('Failed to fetch subreddits:', error);
      }
    };
    fetchSubreddits();
  }, []);

  const displayedSubreddits = showAll ? subreddits : subreddits.slice(0, 5);

  return (
    <Box sx={{ position: 'sticky', top: 80 }}>
      {/* Create Post Card */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Create a post
          </Typography>
          <Button
            variant="contained"
            fullWidth
            startIcon={<Add />}
            component={Link}
            to="/create-post"
          >
            Create Post
          </Button>
        </CardContent>
      </Card>

      {/* Popular Communities */}
      <Card>
        <CardHeader
          title="Popular Communities"
          avatar={<People color="primary" />}
        />
        <Divider />
        <CardContent>
          <List disablePadding>
            {displayedSubreddits.map((subreddit: string) => (
              <ListItem
                key={subreddit}
                component={Link}
                to={`/r/${subreddit}`}
                sx={{
                  textDecoration: 'none',
                  color: 'inherit',
                  borderRadius: 1,
                  '&:hover': {
                    bgcolor: 'action.hover',
                  },
                }}
              >
                <ListItemIcon>
                  <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main' }}>
                    {subreddit[0]?.toUpperCase()}
                  </Avatar>
                </ListItemIcon>
                <ListItemText primary={`r/${subreddit}`} />
                <Chip label="5.2k" size="small" variant="outlined" />
              </ListItem>
            ))}
          </List>
          
          {subreddits.length > 5 && (
            <Button
              fullWidth
              startIcon={showAll ? <ExpandLess /> : <ExpandMore />}
              onClick={() => setShowAll(!showAll)}
              sx={{ mt: 1 }}
            >
              {showAll ? 'Show Less' : 'See More'}
            </Button>
          )}
        </CardContent>
      </Card>

      {/* About Card */}
      <Card sx={{ mt: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            About
          </Typography>
          <Typography variant="body2" color="text.secondary" paragraph>
            Welcome to Reddit Clone! A fully functional Reddit-like platform where you can:
          </Typography>
          <List dense disablePadding>
            {[
              'Create and share posts',
              'Vote on content',
              'Comment and discuss',
              'Join communities',
              'Follow your interests',
            ].map((item, index) => (
              <ListItem key={index} sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 32 }}>
                  <Category fontSize="small" color="primary" />
                </ListItemIcon>
                <ListItemText primary={item} />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Sidebar;