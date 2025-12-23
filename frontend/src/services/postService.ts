import api from './api';
import type { Post, Comment } from '../types';

function mapPostResponseToPost(data: any): Post {
  return {
    id: String(data.id),
    title: data.title,
    content: data.content,
    link: data.link,
    author: data.author,
    authorId: data.authorId ?? String(data.user?.id ?? ''),
    subreddit: data.subreddit,
    createdAt: data.createdAt,
    votes: data.voteCount ?? 0,
    commentCount: data.commentCount ?? 0,
    userVote: data.userVote === 'UPVOTE' ? 'up' : data.userVote === 'DOWNVOTE' ? 'down' : null,
    imageUrl: data.imageUrl ?? data.photoUrl ?? null,
  } as Post;
}

function mapCommentResponseToComment(data: any): Comment {
  return {
    id: String(data.id),
    postId: String(data.postId),
    author: data.author,
    authorId: String(data.authorId ?? ''),
    content: data.content,
    createdAt: data.createdAt,
    votes: data.voteCount ?? 0,
    userVote: data.userVote === 'UPVOTE' ? 'up' : data.userVote === 'DOWNVOTE' ? 'down' : null,
  } as Comment;
}

export const postService = {
  async getPosts(sortBy = 'latest', subreddit?: string): Promise<Post[]> {
    const params = new URLSearchParams();
    params.append('sortBy', sortBy);
    if (subreddit) params.append('subreddit', subreddit);

    const response = await api.get(`/posts?${params.toString()}`);
    const data = response.data as any;
    const items = Array.isArray(data?.content) ? data.content : Array.isArray(data) ? data : [];
    return items.map(mapPostResponseToPost);
  },

  async getPostById(id: string): Promise<Post> {
    const response = await api.get(`/posts/${id}`);
    return mapPostResponseToPost(response.data);
  },

  async getComments(postId: string): Promise<Comment[]> {
    const response = await api.get(`/comments/post/${postId}`);
    const data = response.data as any;
    const items = Array.isArray(data?.content) ? data.content : Array.isArray(data) ? data : [];
    return items.map(mapCommentResponseToComment);
  },

  async createPost(postData: Omit<Post, 'id' | 'createdAt' | 'votes' | 'commentCount' | 'authorId' | 'userVote'>): Promise<Post> {
    const response = await api.post('/posts', postData);
    return mapPostResponseToPost(response.data);
  },

  async createComment(postId: string, commentData: { content: string; parentCommentId?: string | null; }): Promise<Comment> {
    const response = await api.post(`/comments/post/${postId}`, commentData);
    return mapCommentResponseToComment(response.data);
  },

  async votePost(postId: string, voteType: 'up' | 'down'): Promise<Post> {
    const payload = { voteType: voteType === 'up' ? 'UPVOTE' : 'DOWNVOTE' };
    const response = await api.post(`/posts/${postId}/vote`, null, { params: payload });
    return mapPostResponseToPost(response.data);
  },

  async voteComment(commentId: string, voteType: 'up' | 'down'): Promise<Comment> {
    const payload = { voteType: voteType === 'up' ? 'UPVOTE' : 'DOWNVOTE' };
    const response = await api.post(`/comments/${commentId}/vote`, null, { params: payload });
    return mapCommentResponseToComment(response.data);
  },

  async deletePost(postId: string): Promise<void> {
    await api.delete(`/posts/${postId}`);
  },

  async deleteComment(commentId: string): Promise<void> {
    await api.delete(`/comments/${commentId}`);
  },

  async getSubreddits(): Promise<string[]> {
    const response = await api.get('/posts/subreddits');
    return response.data;
  },

  async getPostsByUser(username: string): Promise<Post[]> {
    const response = await api.get(`/posts/user/${username}`);
    const data = response.data as any;
    const items = Array.isArray(data?.content) ? data.content : Array.isArray(data) ? data : [];
    return items.map(mapPostResponseToPost);
  },
};