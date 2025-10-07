import api from '@/lib/api';
import { User, Post, PaginatedResponse } from '@/lib/types';

export const userService = {
  searchUsers: async (query: string, page = 1, limit = 20): Promise<PaginatedResponse<User>> => {
    const response = await api.get(`/api/users/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`);
    if (response.data.success) {
      return {
        data: response.data.data.users || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0
        }
      };
    }
    throw new Error(response.data.message || 'Failed to search users');
  },

  getUserByUsername: async (username: string): Promise<User> => {
    const response = await api.get(`/api/users/${username}`);
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to fetch user');
  },

  getUserPosts: async (username: string, page = 1, limit = 20): Promise<PaginatedResponse<Post>> => {
    const response = await api.get(`/api/users/${username}/posts?page=${page}&limit=${limit}`);
    if (response.data.success) {
      return {
        data: response.data.data.posts || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0
        }
      };
    }
    throw new Error(response.data.message || 'Failed to fetch user posts');
  },

  getSavedPosts: async (page = 1, limit = 20): Promise<PaginatedResponse<Post>> => {
    const response = await api.get(`/api/me/saved?page=${page}&limit=${limit}`);
    if (response.data.success) {
      return {
        data: response.data.data.posts || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0
        }
      };
    }
    throw new Error(response.data.message || 'Failed to fetch saved posts');
  },

  getLikedPosts: async (page = 1, limit = 20): Promise<PaginatedResponse<Post>> => {
    const response = await api.get(`/api/me/likes?page=${page}&limit=${limit}`);
    if (response.data.success) {
      return {
        data: response.data.data.posts || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0
        }
      };
    }
    throw new Error(response.data.message || 'Failed to fetch liked posts');
  },

  getUserLikedPosts: async (username: string, page = 1, limit = 20): Promise<PaginatedResponse<Post>> => {
    const response = await api.get(`/api/users/${username}/likes?page=${page}&limit=${limit}`);
    if (response.data.success) {
      return {
        data: response.data.data.posts || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0
        }
      };
    }
    throw new Error(response.data.message || 'Failed to fetch user liked posts');
  },

  follow: async (username: string): Promise<any> => {
    const response = await api.post(`/api/follow/${username}`);
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to follow user');
  },

  unfollow: async (username: string): Promise<any> => {
    const response = await api.delete(`/api/follow/${username}`);
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to unfollow user');
  },

  getFollowers: async (username: string, page = 1, limit = 20): Promise<PaginatedResponse<User>> => {
    const response = await api.get(`/api/users/${username}/followers?page=${page}&limit=${limit}`);
    if (response.data.success) {
      return {
        data: response.data.data.users || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0
        }
      };
    }
    throw new Error(response.data.message || 'Failed to fetch followers');
  },

  getFollowing: async (username: string, page = 1, limit = 20): Promise<PaginatedResponse<User>> => {
    const response = await api.get(`/api/users/${username}/following?page=${page}&limit=${limit}`);
    if (response.data.success) {
      return {
        data: response.data.data.users || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0
        }
      };
    }
    throw new Error(response.data.message || 'Failed to fetch following');
  },

  getMyFollowers: async (page = 1, limit = 20): Promise<PaginatedResponse<User>> => {
    const response = await api.get(`/api/me/followers?page=${page}&limit=${limit}`);
    if (response.data.success) {
      return {
        data: response.data.data.users || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0
        }
      };
    }
    throw new Error(response.data.message || 'Failed to fetch my followers');
  },

  getMyFollowing: async (page = 1, limit = 20): Promise<PaginatedResponse<User>> => {
    const response = await api.get(`/api/me/following?page=${page}&limit=${limit}`);
    if (response.data.success) {
      return {
        data: response.data.data.users || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0
        }
      };
    }
    throw new Error(response.data.message || 'Failed to fetch my following');
  },
};
