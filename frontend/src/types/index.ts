export interface User {
  id: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
  createdAt?: string;
  karma?: number;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  link?: string;
  author: string;
  authorId: string;
  subreddit: string;
  createdAt: string;
  votes: number;
  commentCount: number;
  userVote?: 'up' | 'down' | null;
  imageUrl?: string | null;
}

export interface Comment {
  id: string;
  postId: string;
  author: string;
  authorId: string;
  content: string;
  createdAt: string;
  votes: number;
  userVote?: 'up' | 'down' | null;
}

export interface Subreddit {
  name: string;
  description: string;
  memberCount: number;
  postCount: number;
}

export interface AuthResponse {
  token: string;
  type?: string;
  id?: string | number;
  username?: string;
  email?: string;
  avatarUrl?: string | null;
  karma?: number;
}