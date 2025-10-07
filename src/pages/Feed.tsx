import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Home, Search, PlusSquare, User } from 'lucide-react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useAppSelector, useAppDispatch } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { postService } from '@/services/postService';
import PostCard from '@/components/PostCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useInView } from 'react-intersection-observer';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const Feed = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { ref, inView } = useInView();
  const [showSuccessBanner, setShowSuccessBanner] = useState(false);

  useEffect(() => {
    const success = localStorage.getItem('post-success');
    if (success) {
      setShowSuccessBanner(true);
      localStorage.removeItem('post-success');
      setTimeout(() => {
        setShowSuccessBanner(false);
      }, 5000);
    }
  }, []);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    refetch,
    error, // Add this
  } = useInfiniteQuery({
    queryKey: ['feed'],
    queryFn: async ({ pageParam = 1 }) => {
      try {
        const response = await postService.getFeed(pageParam, 10);
        console.log('Feed API response:', response); // Debug log
        return response;
      } catch (err) {
        console.error('Feed API error:', err); // Debug log
        throw err;
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const page = lastPage?.pagination?.page;
      const totalPages = lastPage?.pagination?.totalPages;
      if (!page || !totalPages) return undefined;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: isAuthenticated,
  });

  // Add error display
  if (error) {
    return (
      <div className='container max-w-2xl mx-auto px-4 py-6'>
        <Alert variant='destructive'>
          <AlertTitle>Error loading feed</AlertTitle>
          <AlertDescription>{(error as Error).message}</AlertDescription>
        </Alert>
      </div>
    );
  }

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const posts = data?.pages.flatMap((page) => page.data).filter(Boolean) || [];

  return (
    <div className='min-h-screen pb-20'>
      {/* Header */}
      <header className='sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border'>
        <div className='container max-w-4xl mx-auto px-4 py-4 flex items-center justify-between'>
          <h1 className='text-2xl font-bold'>Sociality</h1>

          <div className='flex items-center gap-4'>
            <button
              onClick={() => navigate('/search')}
              className='flex items-center gap-2 px-4 py-2 bg-background/50 rounded-full text-muted-foreground hover:bg-background/70 transition-colors'
            >
              <Search className='h-4 w-4' />
              <span className='text-sm hidden md:inline'>Search</span>
            </button>

            {isAuthenticated ? (
              <Avatar
                className='h-10 w-10 cursor-pointer'
                onClick={() => navigate('/profile')}
              >
                <AvatarImage src={user?.avatarUrl} alt={user?.name} />
                <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
            ) : (
              <div className='flex items-center gap-2'>
                <Button variant='ghost' onClick={() => navigate('/login')}>
                  Login
                </Button>
                <Button onClick={() => navigate('/register')}>Register</Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Feed Content */}
      <main className='container max-w-2xl mx-auto px-4 py-6 space-y-6'>
        {showSuccessBanner && (
          <Alert className='relative border-green-500 bg-green-50 dark:bg-green-950'>
            <AlertTitle>Success Post</AlertTitle>
            <AlertDescription>
              Your post has been successfully created.
            </AlertDescription>
            <button
              onClick={() => setShowSuccessBanner(false)}
              className='absolute top-2 right-2'
            >
              <X className='h-4 w-4' />
            </button>
          </Alert>
        )}
        {isLoading ? (
          <>
            {[1, 2, 3].map((i) => (
              <div key={i} className='bg-card rounded-2xl p-4 space-y-4'>
                <div className='flex items-center gap-3'>
                  <Skeleton className='h-10 w-10 rounded-full' />
                  <div className='space-y-2'>
                    <Skeleton className='h-4 w-32' />
                    <Skeleton className='h-3 w-24' />
                  </div>
                </div>
                <Skeleton className='w-full aspect-square' />
              </div>
            ))}
          </>
        ) : posts.length === 0 ? (
          <div className='text-center py-12'>
            <p className='text-muted-foreground mb-4'>
              No posts yet. Follow some users to see their posts!
            </p>
            <Button onClick={() => navigate('/search')}>Find Users</Button>
          </div>
        ) : (
          <>
            {posts.filter(Boolean).map((post) => (
              <PostCard key={post?.id} post={post} onUpdate={refetch} />
            ))}

            {hasNextPage && (
              <div className='text-center py-4' ref={ref}>
                <Button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  variant='outline'
                >
                  {isFetchingNextPage ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className='fixed bottom-4 left-1/2 -translate-x-1/2 bg-card/80 backdrop-blur-lg border border-border p-2 rounded-full shadow-lg'>
        <div className='flex items-center justify-around gap-4'>
          <Button
            variant='ghost'
            size='icon'
            className='rounded-full'
            onClick={() => navigate('/feed')}
          >
            <Home className='h-6 w-6' />
          </Button>
          <Button
            size='icon'
            className='gradient-primary hover:opacity-90 rounded-full'
            onClick={() => navigate('/create')}
          >
            <PlusSquare className='h-6 w-6' />
          </Button>
          <Button
            variant='ghost'
            size='icon'
            className='rounded-full'
            onClick={() => navigate('/profile')}
          >
            <User className='h-6 w-6' />
          </Button>
        </div>
      </nav>
    </div>
  );
};

export default Feed;
