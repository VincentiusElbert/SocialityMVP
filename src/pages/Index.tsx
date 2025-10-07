import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from '@/store';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/feed');
    } else {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Sociality</h1>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => navigate('/login')}>Login</Button>
            <Button onClick={() => navigate('/register')}>Register</Button>
          </div>
        </div>
      </header>

      <main className="container max-w-xl mx-auto px-4 py-6 space-y-6">
        <div className="rounded-2xl overflow-hidden border border-border">
          <img src="/public/placeholder.svg" alt="Hero" className="w-full aspect-square object-cover" />
        </div>
        <div className="flex items-center gap-4 text-muted-foreground">
          <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-foreground" />20</span>
          <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-foreground" />20</span>
          <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-foreground" />20</span>
        </div>
        <div className="rounded-2xl p-4 bg-card/60 border border-border">
          <div className="text-sm text-muted-foreground mb-2">Join to like, comment, and save posts</div>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => navigate('/register')}>Create account</Button>
            <Button variant="outline" className="flex-1" onClick={() => navigate('/login')}>Log in</Button>
          </div>
        </div>
        <Button variant="outline" className="w-full" onClick={() => navigate('/search')}>
          <Search className="h-4 w-4 mr-2" /> Explore users
        </Button>
      </main>
    </div>
  );
};

export default Index;
