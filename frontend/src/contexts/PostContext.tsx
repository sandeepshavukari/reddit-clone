import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { Post, Comment } from '../types';
import { postService } from '../services/postService';

interface PostContextType {
  posts: Post[];
  comments: Comment[];
  loading: boolean;
  error: string | null;
  fetchPosts: (sortBy?: string, subreddit?: string) => Promise<void>;
  fetchPostById: (id: string) => Promise<Post | null>;
  fetchComments: (postId: string) => Promise<void>;
  createPost: (postData: Omit<Post, 'id' | 'createdAt' | 'votes' | 'commentCount' | 'authorId' | 'userVote'>) => Promise<Post | null>;
  createComment: (postId: string, commentData: { content: string; parentCommentId?: string | null }) => Promise<Comment | null>;
  votePost: (postId: string, voteType: 'up' | 'down') => Promise<void>;
  voteComment: (commentId: string, voteType: 'up' | 'down') => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
}

const PostContext = createContext<PostContextType | undefined>(undefined);

export const usePosts = () => {
  const context = useContext(PostContext);
  if (!context) {
    throw new Error('usePosts must be used within PostProvider');
  }
  return context;
};

export const PostProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = async (sortBy = 'latest', subreddit?: string) => {
    setLoading(true);
    setError(null);
    try {
      const fetchedPosts = await postService.getPosts(sortBy, subreddit);
      setPosts(fetchedPosts);
    } catch (err) {
      setError('Failed to fetch posts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPostById = async (id: string): Promise<Post | null> => {
    setLoading(true);
    try {
      const post = await postService.getPostById(id);
      return post;
    } catch (err) {
      setError('Failed to fetch post');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (postId: string) => {
    setLoading(true);
    try {
      const fetchedComments = await postService.getComments(postId);
      setComments(fetchedComments);
    } catch (err) {
      setError('Failed to fetch comments');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async (postData: Omit<Post, 'id' | 'createdAt' | 'votes' | 'commentCount' | 'authorId' | 'userVote'>): Promise<Post | null> => {
    setLoading(true);
    try {
      const newPost = await postService.createPost(postData);
      setPosts(prev => [newPost, ...prev]);
      return newPost;
    } catch (err) {
      setError('Failed to create post');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createComment = async (postId: string, commentData: { content: string; parentCommentId?: string | null }): Promise<Comment | null> => {
    setLoading(true);
    try {
      const newComment = await postService.createComment(postId, commentData);
      setComments(prev => [...prev, newComment]);
      return newComment;
    } catch (err) {
      setError('Failed to create comment');
      console.error(err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const votePost = async (postId: string, voteType: 'up' | 'down') => {
    try {
      const updatedPost = await postService.votePost(postId, voteType);
      setPosts(prev => prev.map(post => 
        post.id === postId ? { ...post, votes: updatedPost.votes, userVote: updatedPost.userVote ?? (voteType as any) } : post
      ));
    } catch (err) {
      console.error('Failed to vote:', err);
    }
  };

  const voteComment = async (commentId: string, voteType: 'up' | 'down') => {
    try {
      const updatedComment = await postService.voteComment(commentId, voteType);
      setComments(prev => prev.map(comment =>
        comment.id === commentId ? { ...comment, votes: updatedComment.votes, userVote: updatedComment.userVote ?? (voteType as any) } : comment
      ));
    } catch (err) {
      console.error('Failed to vote on comment:', err);
    }
  };

  const deletePost = async (postId: string) => {
    setLoading(true);
    try {
      await postService.deletePost(postId);
      setPosts(prev => prev.filter(post => post.id !== postId));
    } catch (err) {
      setError('Failed to delete post');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteComment = async (commentId: string) => {
    setLoading(true);
    try {
      await postService.deleteComment(commentId);
      setComments(prev => prev.filter(comment => comment.id !== commentId));
    } catch (err) {
      setError('Failed to delete comment');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <PostContext.Provider
      value={{
        posts,
        comments,
        loading,
        error,
        fetchPosts,
        fetchPostById,
        fetchComments,
        createPost,
        createComment,
        votePost,
        voteComment,
        deletePost,
        deleteComment,
      }}
    >
      {children}
    </PostContext.Provider>
  );
};