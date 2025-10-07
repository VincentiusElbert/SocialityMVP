import api from '@/lib/api';
import { Post, Comment, PaginatedResponse, User } from '@/lib/types';

export const postService = {
  getFeed: async (page = 1, limit = 10): Promise<PaginatedResponse<Post>> => {
    try {
      console.log('Fetching feed:', { page, limit }); // Debug log
      const response = await api.get(`/api/feed?page=${page}&limit=${limit}`);
      console.log('Feed API raw response:', response); // Debug log

      if (response.data.success) {
        const result = {
          data: response.data.data.posts || [],
          pagination: response.data.data.pagination || {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 0,
          },
        };
        console.log('Processed feed data:', result); // Debug log
        return result;
      }
      throw new Error(response.data.message || 'Failed to fetch feed');
    } catch (err) {
      console.error('Feed service error:', err); // Debug log
      throw err;
    }
  },

  getPostById: async (id: string | number): Promise<Post> => {
    const response = await api.get(`/api/posts/${id}`);
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to fetch post');
  },

  createPost: async (formData: FormData): Promise<Post> => {
    const response = await api.post('/api/posts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to create post');
  },

  updatePost: async (
    id: string | number,
    formData: FormData
  ): Promise<Post> => {
    const response = await api.patch(`/api/posts/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to update post');
  },

  deletePost: async (id: string | number): Promise<void> => {
    const response = await api.delete(`/api/posts/${id}`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to delete post');
    }
  },

  likePost: async (id: string | number): Promise<void> => {
    const response = await api.post(`/api/posts/${id}/like`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to like post');
    }
  },

  unlikePost: async (id: string | number): Promise<void> => {
    const response = await api.delete(`/api/posts/${id}/like`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to unlike post');
    }
  },

  savePost: async (id: string | number): Promise<void> => {
    const response = await api.post(`/api/posts/${id}/save`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to save post');
    }
  },

  unsavePost: async (id: string | number): Promise<void> => {
    const response = await api.delete(`/api/posts/${id}/save`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to unsave post');
    }
  },

  getComments: async (postId: string | number, page = 1, limit = 10) => {
    const response = await api.get(
      `/api/posts/${postId}/comments?page=${page}&limit=${limit}`
    );
    if (response.data.success) {
      return {
        data: response.data.data.comments || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
        },
      };
    }
    throw new Error(response.data.message || 'Failed to fetch comments');
  },

  addComment: async (postId: string | number, content: string) => {
    const response = await api.post(`/api/posts/${postId}/comments`, {
      text: content,
    });
    if (response.data.success) {
      return response.data.data;
    }
    throw new Error(response.data.message || 'Failed to add comment');
  },

  deleteComment: async (commentId: string | number) => {
    const response = await api.delete(`/api/comments/${commentId}`);
    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to delete comment');
    }
  },

  getPostLikes: async (postId: string | number, page = 1, limit = 20) => {
    const response = await api.get(
      `/api/posts/${postId}/likes?page=${page}&limit=${limit}`
    );
    if (response.data.success) {
      return {
        data: response.data.data.users || [],
        pagination: response.data.data.pagination || {
          page: 1,
          limit: 20,
          total: 0,
          totalPages: 0,
        },
      };
    }
    throw new Error(response.data.message || 'Failed to fetch likes');
  },
};
