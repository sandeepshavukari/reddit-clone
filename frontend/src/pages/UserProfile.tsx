import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Avatar,
  Tabs,
  Tab,
  Chip,
  Divider,
  CircularProgress,
  Alert,
  Button,
  TextField,
} from '@mui/material';
import {
  Cake,
  PostAdd,
  Comment,
  ThumbUp,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import PostCard from '../components/posts/PostCard';
import { postService } from '../services/postService';
import { userService } from '../services/userService';
import type { Post } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div role="tabpanel" hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const UserProfile: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const [tabValue, setTabValue] = useState(0);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userData, setUserData] = useState({
    username: '',
    karma: 0,
    postCount: 0,
    commentCount: 0,
    createdAt: new Date().toISOString(),
    bio: '',
    avatarUrl: null as string | null,
  });

  useEffect(() => {
    if (username) {
      loadUserData();
    }
  }, [username]);

  const loadUserData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch user profile
      const profile = await userService.getUserProfile(username!);
      setUserData({
        username: profile.username,
        karma: profile.karma,
        postCount: profile.postCount,
        commentCount: profile.commentCount,
        createdAt: profile.createdAt,
        bio: profile.bio || '',
        avatarUrl: profile.avatarUrl || null,
      });

      // Fetch user posts
      const posts = await postService.getPostsByUser(username!);
      setUserPosts(posts);
    } catch (err) {
      setError('Failed to load user data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const { user } = useAuth();
  const { updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [bioInput, setBioInput] = useState<string | null>(null);

  useEffect(() => {
    if (user && user.username === username) {
      setAvatarPreview(user.avatarUrl ?? null);
      setBioInput(userData.bio ?? '');
    }
  }, [user, username, userData.bio]);

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setAvatarPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveProfile = async () => {
    try {
      let avatarUrl = user?.avatarUrl ?? null;
      if (avatarFile) {
        // Convert file to base64
        avatarUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(avatarFile);
        });
      }
      await userService.updateProfile(avatarUrl, bioInput);
      
      // Update the AuthContext with new avatar
      if (user && user.username === username) {
        updateUser({ avatarUrl, bio: bioInput ?? undefined });
      }
      
      setEditing(false);
      setAvatarFile(null);
      await loadUserData();
    } catch (err) {
      console.error('Failed to update profile', err);
    }
  };

  if (loading) {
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

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* User Header */}
      <Paper sx={{ p: 4, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Avatar
            sx={{
              width: 80,
              height: 80,
              bgcolor: 'primary.main',
              fontSize: '2rem',
              mr: 3,
              color: '#fff',
            }}
            src={userData.avatarUrl || undefined}
          >
            {!userData.avatarUrl && username?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" component="h1" gutterBottom>
              u/{username}
            </Typography>
            {userData.bio && (
              <Typography variant="body2" color="text.secondary" paragraph>
                {userData.bio}
              </Typography>
            )}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <Chip
                icon={<Cake />}
                label={`Joined ${formatDistanceToNow(new Date(userData.createdAt), { addSuffix: true })}`}
                size="small"
                variant="outlined"
              />
              <Chip
                icon={<ThumbUp />}
                label={`${userData.karma} Karma`}
                size="small"
                variant="outlined"
              />
              {user?.username === username && (
                <Button size="small" onClick={() => setEditing(true)}>Edit Profile</Button>
              )}
            </Box>
          </Box>
        </Box>

        {/* Stats */}
        <Grid container spacing={2}>
          <Grid xs={12} sm={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h5" color="primary" fontWeight="bold">
                {userData.postCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Posts
              </Typography>
            </Paper>
          </Grid>
          <Grid xs={12} sm={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h5" color="primary" fontWeight="bold">
                {userData.commentCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Comments
              </Typography>
            </Paper>
          </Grid>
          <Grid xs={12} sm={4}>
            <Paper sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h5" color="primary" fontWeight="bold">
                {userData.karma}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Karma
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Paper>

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          variant="fullWidth"
        >
          <Tab icon={<PostAdd />} label="POSTS" />
          <Tab icon={<Comment />} label="COMMENTS" />
        </Tabs>
        <Divider />
      </Paper>

      {/* Tab Content */}
      {editing && (
        <Paper sx={{ p: 3, mb: 2 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Edit Profile</Typography>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Avatar (optional - choose file)
            </Typography>
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarFileChange}
              style={{ marginBottom: '16px' }}
            />
            {avatarPreview && (
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                <Avatar
                  src={avatarPreview}
                  sx={{ width: 80, height: 80 }}
                />
                <Button 
                  size="small" 
                  color="error" 
                  onClick={() => {
                    setAvatarFile(null);
                    setAvatarPreview(null);
                  }}
                >
                  Remove Avatar
                </Button>
              </Box>
            )}
          </Box>
          <TextField 
            fullWidth 
            label="Bio" 
            value={bioInput ?? ''} 
            onChange={e => setBioInput(e.target.value)} 
            sx={{ mb: 3 }} 
            multiline 
            rows={3} 
          />
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            <Button onClick={() => setEditing(false)}>Cancel</Button>
            <Button variant="contained" onClick={saveProfile}>Save</Button>
          </Box>
        </Paper>
      )}
      <TabPanel value={tabValue} index={0}>
        {userPosts.length === 0 ? (
          <Paper sx={{ p: 8, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No posts yet
            </Typography>
          </Paper>
        ) : (
          userPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))
        )}
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Paper sx={{ p: 8, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            Comments feature coming soon
          </Typography>
        </Paper>
      </TabPanel>
    </Container>
  );
};

export default UserProfile;