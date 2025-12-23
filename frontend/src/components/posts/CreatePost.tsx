import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Chip,
  InputAdornment,
  Typography,
} from '@mui/material';
import {
  TextFields,
  Link as LinkIcon,
  Tag,
  Image,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { usePosts } from '../../contexts/PostContext';

interface CreatePostProps {
  open: boolean;
  onClose: () => void;
}

const CreatePost: React.FC<CreatePostProps> = ({ open, onClose }) => {
  const { user } = useAuth();
  const { createPost } = usePosts();
  
  const [postType, setPostType] = useState<'text' | 'link' | 'image'>('text');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [link, setLink] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [subreddit, setSubreddit] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!user) return;

      const postData: any = {
        title: title.trim(),
        author: user.username,
        subreddit: subreddit.trim() || 'general',
        tags,
      };

      if (postType === 'text') {
        postData.content = content.trim();
      } else if (postType === 'link') {
        postData.link = link.trim();
      } else if (postType === 'image' && photoFile) {
        // Convert file to base64
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(photoFile);
        });
        postData.photoUrl = base64Data;
      }

      await createPost(postData);
      handleClose();
    } catch (error) {
      console.error('Failed to create post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setTitle('');
    setContent('');
    setLink('');
    setPhotoFile(null);
    setPhotoPreview('');
    setSubreddit('');
    setTags([]);
    setTagInput('');
    setPostType('text');
    onClose();
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotoPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        Create a Post
      </DialogTitle>
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          {/* Post Type */}
          <Box sx={{ mb: 3 }}>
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
              <ToggleButton value="image">
                <Image sx={{ mr: 1 }} />
                Photo
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Subreddit */}
          <Box sx={{ mb: 3 }}>
            <TextField
              select
              fullWidth
              label="Choose a community"
              value={subreddit}
              onChange={(e) => setSubreddit(e.target.value)}
              SelectProps={{ native: true }}
            >
              <option value="">Select a community</option>
              {popularSubreddits.map((sub) => (
                <option key={sub} value={sub}>
                  r/{sub}
                </option>
              ))}
            </TextField>
          </Box>

          {/* Title */}
          <TextField
            fullWidth
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="An interesting title"
            sx={{ mb: 3 }}
          />

          {/* Content, Link, or Image */}
          {postType === 'text' ? (
            <TextField
              fullWidth
              label="Text (optional)"
              multiline
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your thoughts..."
              sx={{ mb: 3 }}
            />
          ) : postType === 'link' ? (
            <TextField
              fullWidth
              label="URL"
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              required
              placeholder="https://example.com"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LinkIcon color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 3 }}
            />
          ) : (
            <Box sx={{ mb: 3 }}>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoFileChange}
                style={{ marginBottom: '16px' }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                Choose an image file (optional)
              </Typography>
              {photoPreview && (
                <Box sx={{ mt: 2, textAlign: 'center' }}>
                  <img src={photoPreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: 300 }} />
                  <Button 
                    size="small" 
                    color="error" 
                    onClick={() => {
                      setPhotoFile(null);
                      setPhotoPreview('');
                    }}
                    sx={{ mt: 1 }}
                  >
                    Remove Image
                  </Button>
                </Box>
              )}
            </Box>
          )}

          {/* Tags */}
          <Box sx={{ mb: 2 }}>
            <TextField
              fullWidth
              label="Add tags (optional)"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Tag color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Button size="small" onClick={handleAddTag}>
                      Add
                    </Button>
                  </InputAdornment>
                ),
              }}
            />
            <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => handleRemoveTag(tag)}
                  size="small"
                />
              ))}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!title.trim() || !subreddit.trim() || loading}
          >
            {loading ? 'Posting...' : 'Post'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default CreatePost;