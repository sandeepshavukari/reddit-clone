export const APP_NAME = 'Reddit Clone';
export const APP_DESCRIPTION = 'A Reddit-like social platform built with React and Material UI';

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
};

// Pagination
export const PAGINATION = {
  POSTS_PER_PAGE: 20,
  COMMENTS_PER_PAGE: 10,
};

// Sorting Options
export const SORT_OPTIONS = {
  LATEST: 'latest',
  POPULAR: 'popular',
  TOP: 'top',
  CONTROVERSIAL: 'controversial',
};

// Time Formats
export const TIME_FORMATS = {
  RELATIVE: 'relative',
  ABSOLUTE: 'absolute',
  DATE_ONLY: 'date',
};

// Subreddit Categories
export const SUBREDDIT_CATEGORIES = [
  {
    name: 'Technology',
    subreddits: ['programming', 'webdev', 'technology', 'gadgets'],
  },
  {
    name: 'Entertainment',
    subreddits: ['movies', 'music', 'gaming', 'television'],
  },
  {
    name: 'Science',
    subreddits: ['science', 'space', 'biology', 'physics'],
  },
  {
    name: 'News',
    subreddits: ['worldnews', 'news', 'politics', 'economics'],
  },
  {
    name: 'Lifestyle',
    subreddits: ['food', 'travel', 'fitness', 'photography'],
  },
];

// Popular Subreddits (for sidebar)
export const POPULAR_SUBREDDITS = [
  'webdev',
  'programming',
  'technology',
  'gaming',
  'movies',
  'music',
  'science',
  'worldnews',
  'askreddit',
  'funny',
  'pics',
  'gifs',
  'videos',
  'todayilearned',
  'showerthoughts',
];

// Post Types
export const POST_TYPES = {
  TEXT: 'text',
  LINK: 'link',
  IMAGE: 'image',
  VIDEO: 'video',
  POLL: 'poll',
} as const;

// Vote Types
export const VOTE_TYPES = {
  UPVOTE: 'up',
  DOWNVOTE: 'down',
} as const;

// User Roles
export const USER_ROLES = {
  USER: 'USER',
  MODERATOR: 'MODERATOR',
  ADMIN: 'ADMIN',
} as const;

// Validation Constants
export const VALIDATION = {
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 20,
    REGEX: /^[a-zA-Z0-9_]+$/,
  },
  PASSWORD: {
    MIN_LENGTH: 6,
  },
  POST: {
    TITLE_MAX_LENGTH: 300,
    CONTENT_MAX_LENGTH: 40000,
  },
  COMMENT: {
    MAX_LENGTH: 10000,
  },
  SUBREDDIT: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 21,
    REGEX: /^[a-zA-Z0-9_]+$/,
  },
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You need to be logged in to perform this action.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION: 'Please check your input and try again.',
  SERVER: 'Server error. Please try again later.',
  DEFAULT: 'Something went wrong. Please try again.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  POST_CREATED: 'Post created successfully!',
  POST_UPDATED: 'Post updated successfully!',
  POST_DELETED: 'Post deleted successfully!',
  COMMENT_CREATED: 'Comment posted successfully!',
  COMMENT_DELETED: 'Comment deleted successfully!',
  VOTE_REGISTERED: 'Vote registered!',
  PROFILE_UPDATED: 'Profile updated successfully!',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  LANGUAGE: 'language',
  RECENT_SEARCHES: 'recent_searches',
};

// Theme Constants
export const THEME = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
};

// Breakpoints for responsive design
export const BREAKPOINTS = {
  XS: 0,
  SM: 600,
  MD: 900,
  LG: 1200,
  XL: 1536,
};

// Default Avatar Colors (for user avatars)
export const AVATAR_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#FFD166', // Yellow
  '#06D6A0', // Green
  '#118AB2', // Blue
  '#EF476F', // Pink
  '#7209B7', // Purple
  '#F3722C', // Orange
];

// Animation Durations
export const ANIMATION = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
};

// Feature Flags (for enabling/disabling features)
export const FEATURE_FLAGS = {
  ENABLE_DARK_MODE: true,
  ENABLE_NOTIFICATIONS: true,
  ENABLE_OFFLINE_MODE: false,
  ENABLE_PWA: true,
  ENABLE_ANALYTICS: false,
};