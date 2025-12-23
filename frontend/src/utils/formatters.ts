import { format, formatDistanceToNow, formatRelative, isValid } from 'date-fns';

/**
 * Format a date to a relative time string (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    if (!isValid(dateObj)) {
      return 'Invalid date';
    }

    return formatDistanceToNow(dateObj, { addSuffix: true });
  } catch (error) {
    console.error('Error formatting relative time:', error);
    return 'Invalid date';
  }
};

/**
 * Format a date to a readable string (e.g., "Jan 1, 2023")
 */
export const formatDate = (
  date: string | Date,
  formatStr: string = 'MMM d, yyyy'
): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    if (!isValid(dateObj)) {
      return 'Invalid date';
    }

    return format(dateObj, formatStr);
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

/**
 * Format a date to a relative format (e.g., "Yesterday at 3:45 PM")
 */
export const formatRelativeDate = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    if (!isValid(dateObj)) {
      return 'Invalid date';
    }

    return formatRelative(dateObj, new Date());
  } catch (error) {
    console.error('Error formatting relative date:', error);
    return 'Invalid date';
  }
};

/**
 * Format a number with K/M suffixes for large numbers
 */
export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  
  return num.toString();
};

/**
 * Format a number as a percentage
 */
export const formatPercentage = (num: number, decimals: number = 1): string => {
  return `${(num * 100).toFixed(decimals)}%`;
};

/**
 * Truncate text to a specific length with ellipsis
 */
export const truncateText = (
  text: string,
  maxLength: number = 100,
  ellipsis: string = '...'
): string => {
  if (!text) return '';
  
  if (text.length <= maxLength) {
    return text;
  }
  
  return text.substring(0, maxLength) + ellipsis;
};

/**
 * Format a file size in bytes to human readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Format a URL for display (remove protocol, www, etc.)
 */
export const formatUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    let hostname = urlObj.hostname.replace(/^www\./, '');
    return hostname + urlObj.pathname;
  } catch (error) {
    return url;
  }
};

/**
 * Format a username with @ prefix
 */
export const formatUsername = (username: string): string => {
  if (!username) return '';
  return `@${username}`;
};

/**
 * Format a subreddit name with r/ prefix
 */
export const formatSubreddit = (subreddit: string): string => {
  if (!subreddit) return '';
  return `r/${subreddit}`;
};

/**
 * Format a post title for URL slug
 */
export const formatSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 50);
};

/**
 * Format a time duration in seconds to readable format
 */
export const formatDuration = (seconds: number): string => {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m`;
  } else if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    return `${hours}h`;
  } else {
    const days = Math.floor(seconds / 86400);
    return `${days}d`;
  }
};

/**
 * Format a vote count with proper formatting
 */
export const formatVotes = (votes: number): string => {
  const absVotes = Math.abs(votes);
  
  if (absVotes >= 1000000) {
    return (votes / 1000000).toFixed(1) + 'M';
  }
  
  if (absVotes >= 1000) {
    return (votes / 1000).toFixed(1) + 'K';
  }
  
  return votes.toString();
};

/**
 * Format a comment count with proper formatting
 */
export const formatCommentCount = (count: number): string => {
  if (count === 0) return 'No comments';
  if (count === 1) return '1 comment';
  if (count < 1000) return `${count} comments`;
  return formatNumber(count) + ' comments';
};

/**
 * Format a list of tags with # prefix
 */
export const formatTags = (tags: string[]): string[] => {
  return tags.map(tag => `#${tag}`);
};

/**
 * Capitalize the first letter of a string
 */
export const capitalize = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Convert camelCase to Title Case
 */
export const camelToTitle = (str: string): string => {
  if (!str) return '';
  
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, char => char.toUpperCase())
    .trim();
};

/**
 * Generate a random color for avatars
 */
export const getRandomColor = (): string => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#FFD166', '#06D6A0',
    '#118AB2', '#EF476F', '#7209B7', '#F3722C',
    '#073B4C', '#FF9A76', '#7BDFF2', '#B2F7EF',
  ];
  
  return colors[Math.floor(Math.random() * colors.length)];
};