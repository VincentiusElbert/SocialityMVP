import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { seedUsers, seedComments, seedFollows, seedTimeline } from '@/lib/seed';
import axios from 'axios';
import { API_BASE_URL } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

const DevSeed = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [userCount, setUserCount] = useState(10);
  const [postId, setPostId] = useState('');
  const [commentCount, setCommentCount] = useState(50);
  const [targetUsername, setTargetUsername] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const client = axios.create({ baseURL: API_BASE_URL });
  const [seedUsersCount, setSeedUsersCount] = useState(20);
  const [seedPostsPerUser, setSeedPostsPerUser] = useState(3);
  const [seedLikesPerPost, setSeedLikesPerPost] = useState(10);

  const runUsers = async () => {
    setIsRunning(true);
    try {
      const created = await seedUsers(userCount, { followUsername: targetUsername });
      toast({ title: `Created ${created.length} users` });
    } finally {
      setIsRunning(false);
    }
  };

  const runComments = async () => {
    setIsRunning(true);
    try {
      if (!postId) {
        toast({ variant: "destructive", title: "Post ID is required" });
        return;
      }
      const created = await seedUsers(commentCount, { createPost: false });
      for (const c of created) {
        await seedComments(postId, 1, c.token);
      }
      toast({ title: "Seeded comments" });
    } finally {
      setIsRunning(false);
    }
  };

  const runFollows = async () => {
    setIsRunning(true);
    try {
      const created = await seedUsers(5);
      await seedFollows(targetUsername, created.map((c) => c.token));
      toast({ title: 'Seeded followers' });
    } finally {
      setIsRunning(false);
    }
  };

  const seedMyPosts = async () => {
    setIsRunning(true);
    try {
      const token = localStorage.getItem('authToken') || '';
      const samples = [
        'Creating unforgettable moments with my favorite person! 📸✨',
        'Sunset vibes hitting different today 🌅',
      ];
      for (const caption of samples) {
        const form = new FormData();
        form.append('caption', caption);
        const blob: Blob = new Blob([new Uint8Array([0])], { type: 'image/png' });
        form.append('image', blob, 'img.png');
        await client.post('/api/posts', form, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } }).catch(() => {});
      }
      toast({ title: 'Seeded posts for current user' });
    } finally {
      setIsRunning(false);
    }
  };

  const runTimeline = async () => {
    setIsRunning(true);
    try {
      await seedTimeline({ users: seedUsersCount, postsPerUser: seedPostsPerUser, likesPerPost: seedLikesPerPost });
      toast({ title: 'Seeded timeline dataset' });
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-semibold">Developer Seeder</h1>
      <div className="space-y-3 border p-4 rounded-lg">
        <h2 className="font-semibold">Users</h2>
        <div className="grid grid-cols-2 gap-3">
          <Input type="number" value={userCount} onChange={(e) => setUserCount(parseInt(e.target.value || '0'))} placeholder="Count" />
          <Input value={targetUsername} onChange={(e) => setTargetUsername(e.target.value)} placeholder="Follow username (optional)" />
        </div>
        <Button onClick={runUsers} disabled={isRunning}>Create Users</Button>
      </div>

      <div className="space-y-3 border p-4 rounded-lg">
        <h2 className="font-semibold">Comments</h2>
        <div className="grid grid-cols-2 gap-3">
          <Input value={postId} onChange={(e) => setPostId(e.target.value)} placeholder="Post ID" />
          <Input type="number" value={commentCount} onChange={(e) => setCommentCount(parseInt(e.target.value || '0'))} placeholder="Count" />
        </div>
        <Button onClick={runComments} disabled={isRunning}>Seed Comments</Button>
      </div>

      <div className="space-y-3 border p-4 rounded-lg">
        <h2 className="font-semibold">Followers</h2>
        <Input value={targetUsername} onChange={(e) => setTargetUsername(e.target.value)} placeholder="Target username" />
        <Button onClick={runFollows} disabled={isRunning}>Seed Followers</Button>
      </div>

      <div className="space-y-3 border p-4 rounded-lg">
        <h2 className="font-semibold">My Posts</h2>
        <Button onClick={seedMyPosts} disabled={isRunning}>Seed Sample Posts</Button>
      </div>

      <div className="space-y-3 border p-4 rounded-lg">
        <h2 className="font-semibold">Timeline Dataset</h2>
        <div className="grid grid-cols-3 gap-3">
          <Input type="number" value={seedUsersCount} onChange={(e) => setSeedUsersCount(parseInt(e.target.value || '0'))} placeholder="Users" />
          <Input type="number" value={seedPostsPerUser} onChange={(e) => setSeedPostsPerUser(parseInt(e.target.value || '0'))} placeholder="Posts/User" />
          <Input type="number" value={seedLikesPerPost} onChange={(e) => setSeedLikesPerPost(parseInt(e.target.value || '0'))} placeholder="Likes/Post" />
        </div>
        <Button onClick={runTimeline} disabled={isRunning}>Seed Timeline</Button>
      </div>
    </div>
  );
};

export default DevSeed;


