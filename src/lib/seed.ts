import axios from 'axios';
import { API_BASE_URL } from '@/lib/api';

const client = axios.create({ baseURL: API_BASE_URL });

type SeedUser = {
  name: string;
  username: string;
  phone: string;
  password: string;
};

function randomString(len = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export async function seedUsers(count: number, options?: { followUsername?: string; createPost?: boolean }) {
  const created: { token: string; username: string }[] = [];
  for (let i = 0; i < count; i++) {
    const base = randomString(10);
    const user: SeedUser = {
      name: `User ${base}`,
      username: `user_${base}`,
      phone: `081${Math.floor(Math.random() * 1e9).toString().padStart(9, '0')}`,
      password: 'Password123!'
    };
    // register
    await client.post('/api/auth/register', {
      name: user.name,
      username: user.username,
      phone: user.phone,
      password: user.password,
      confirm_password: user.password,
    });
    // login
    const loginRes = await client.post('/api/auth/login', {
      email: `${user.username}@mail.local`, // API expects email? try username as email alias
      password: user.password,
    }).catch(async () => {
      // fallback: some API uses username for email during register; try username
      const res = await client.post('/api/auth/login', {
        email: user.username,
        password: user.password,
      });
      return res;
    });
    const token = loginRes.data?.token as string;
    created.push({ token, username: user.username });

    // Optional: follow target
    if (options?.followUsername) {
      await client.post(`/api/users/${options.followUsername}/follow`, {}, { headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    }
    // Optional: create one simple post
    if (options?.createPost) {
      const form = new FormData();
      form.append('caption', `Hello from ${user.username}`);
      // placeholder image blob (1-byte PNG)
      const blob: Blob = new Blob([new Uint8Array([0])], { type: 'image/png' });
      form.append('image', blob, 'img.png');
      await client.post('/api/posts', form, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      }).catch(() => {});
    }
  }
  return created;
}

export async function seedComments(postId: string, count: number, token: string) {
  const samples = [
    'This is the kind of love everyone dreams about ✨',
    'Really Good Photo 🥰',
    'Amazing shot! 🔥',
    'So wholesome 😊',
    'Beautiful colors! 🌈',
  ];
  for (let i = 0; i < count; i++) {
    const content = samples[Math.floor(Math.random() * samples.length)];
    await client.post(
      `/api/posts/${postId}/comments`,
      { content },
      { headers: { Authorization: `Bearer ${token}` } },
    ).catch(() => {});
  }
}

export async function seedFollows(targetUsername: string, followerTokens: string[]) {
  for (const t of followerTokens) {
    await client.post(`/api/users/${targetUsername}/follow`, {}, { headers: { Authorization: `Bearer ${t}` } }).catch(() => {});
  }
}

export async function seedTimeline({ users = 20, postsPerUser = 3, likesPerPost = 10 }: { users?: number; postsPerUser?: number; likesPerPost?: number }) {
  const created = await seedUsers(users, { createPost: false });
  for (const c of created) {
    for (let i = 0; i < postsPerUser; i++) {
      const form = new FormData();
      form.append('caption', `Hello from ${c.username} #${i + 1}`);
      const blob: Blob = new Blob([new Uint8Array([0])], { type: 'image/png' });
      form.append('image', blob, 'img.png');
      const res = await client.post('/api/posts', form, {
        headers: { Authorization: `Bearer ${c.token}`, 'Content-Type': 'multipart/form-data' },
      }).catch(() => null);
      const postId = (res as any)?.data?.id as string | undefined;
      if (!postId) continue;
      // make others like the post
      const likers = created.filter((l) => l.username !== c.username);
      for (let j = 0; j < Math.min(likesPerPost, likers.length); j++) {
        const liker = likers[j];
        await client.post(`/api/posts/${postId}/like`, {}, { headers: { Authorization: `Bearer ${liker.token}` } }).catch(() => {});
      }
    }
  }

  // create followers
  for (const c of created) {
    const follows = created.filter((f) => f.username !== c.username);
    const numFollows = Math.floor(Math.random() * follows.length);
    for (let i = 0; i < numFollows; i++) {
      const followee = follows[i];
      await client.post(`/api/users/${followee.username}/follow`, {}, { headers: { Authorization: `Bearer ${c.token}` } }).catch(() => {});
    }
  }
}


