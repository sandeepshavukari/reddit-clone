import api from './api';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  bio?: string;
  avatarUrl?: string | null;
  karma: number;
  createdAt: string;
  postCount: number;
  commentCount: number;
  followedSubreddits?: string[];
}

export const userService = {
  async getUserProfile(username: string): Promise<UserProfile> {
    const response = await api.get(`/users/${username}`);
    const data = response.data as any;
    return {
      id: String(data.id),
      username: data.username,
      email: data.email,
      bio: data.bio,
      avatarUrl: data.avatarUrl,
      karma: data.karma ?? 0,
      createdAt: data.createdAt,
      postCount: data.postCount ?? 0,
      commentCount: data.commentCount ?? 0,
      followedSubreddits: data.followedSubreddits ?? [],
    } as UserProfile;
  },

  async followSubreddit(subreddit: string): Promise<void> {
    await api.post(`/users/follow/${subreddit}`);
  },

  async unfollowSubreddit(subreddit: string): Promise<void> {
    await api.delete(`/users/follow/${subreddit}`);
  },
  async updateProfile(avatarUrl?: string | null, bio?: string | null): Promise<void> {
    await api.put('/users/me', { avatarUrl, bio });
  },
};
