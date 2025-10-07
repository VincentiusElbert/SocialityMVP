import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft, Camera } from 'lucide-react';
import { useAppSelector, useAppDispatch } from '@/store';
import { authService } from '@/services/authService';
import { updateUser } from '@/store/slices/authSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';

const EditProfile = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const { data } = useQuery({
    queryKey: ['me-for-edit'],
    queryFn: authService.getMe,
    enabled: isAuthenticated,
  });

  const me = data?.data;

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  useEffect(() => {
    if (me) {
      setName(me.name || '');
      setUsername(me.username || '');
      setEmail(me.email || '');
      setPhone(me.phone || '');
      setBio(me.bio || '');
    }
  }, [me]);

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async () => {
      const form = new FormData();
      form.append('name', name);
      form.append('username', username);
      form.append('email', email);
      form.append('phone', phone);
      form.append('bio', bio);
      if (avatarFile) form.append('avatar', avatarFile);
      return authService.updateProfile(form);
    },
    onSuccess: (res) => {
      dispatch(updateUser(res.data));
      toast({ title: 'Profile Success Update' });
      navigate('/profile');
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.message || 'Failed to update profile';
      toast({ title: 'Update failed', description: msg });
    },
  });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await mutateAsync();
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/profile')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold">Edit Profile</h1>
        </div>
      </header>

      <main className="container max-w-4xl mx-auto px-4 py-6">
        <form onSubmit={onSubmit} className="space-y-6 max-w-2xl">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-20 w-20">
                <AvatarImage src={me?.avatar} alt={me?.name} />
                <AvatarFallback>{me?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <label className="absolute -bottom-2 -right-2 bg-primary text-white p-2 rounded-full cursor-pointer">
                <Camera className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <Button type="button" variant="outline" onClick={() => document.querySelector<HTMLInputElement>('input[type=file]')?.click()}>
              Change Photo
            </Button>
          </div>

        <div className="grid gap-4">
          <div>
            <label className="text-sm text-muted-foreground">Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Username</label>
            <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="johndoe" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Number Phone</label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="081234567890" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground">Bio</label>
            <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Create your bio" />
          </div>
        </div>

          <Button type="submit" className="w-full md:w-auto" disabled={isPending}>
            {isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </form>
      </main>
    </div>
  );
};

export default EditProfile;


