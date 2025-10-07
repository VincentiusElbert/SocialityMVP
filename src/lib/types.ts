export interface User {
  id: number;
  username: string;
  name: string;
  email: string;
  phone?: string;
  bio?: string;
  avatarUrl?: string;
  counts?: {
    post: number;
    followers: number;
    following: number;
    likes: number;
  };
  isFollowing?: boolean;
  isMe?: boolean;
  createdAt?: string;
}

export interface Post {
  id: number;
  userId: number;
  user: User;
  imageUrl: string;
  caption: string;
  counts?: {
    likes: number;
    comments: number;
  };
  isLiked?: boolean;
  isSaved?: boolean;
  createdAt: string;
}

export interface Comment {
  id: number;
  postId: number;
  userId: number;
  user: User;
  text: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
