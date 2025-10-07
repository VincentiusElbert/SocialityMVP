import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { ArrowLeft, Share2, Grid3x3, Bookmark } from 'lucide-react';
import { useAppSelector } from '@/store';
import { authService } from '@/services/authService';
import { userService } from '@/services/userService';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

const Profile = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState('gallery');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const { data: profileData, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['myProfile'],
    queryFn: authService.getMe,
    enabled: isAuthenticated,
  });

  const {
    data: postsData,
    fetchNextPage: fetchNextPosts,
    hasNextPage: hasNextPosts,
    isFetchingNextPage: isFetchingNextPosts,
  } = useInfiniteQuery({
    queryKey: ['myPosts'],
    queryFn: ({ pageParam = 1 }) =>
      userService.getUserPosts(
        profileData?.data?.username || '',
        pageParam,
        12
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const page = lastPage?.pagination?.page;
      const totalPages = lastPage?.pagination?.totalPages;
      if (!page || !totalPages) return undefined;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: !!profileData?.data?.username,
  });

  const {
    data: savedData,
    fetchNextPage: fetchNextSaved,
    hasNextPage: hasNextSaved,
    isFetchingNextPage: isFetchingNextSaved,
  } = useInfiniteQuery({
    queryKey: ['mySaved'],
    queryFn: ({ pageParam = 1 }) => userService.getSavedPosts(pageParam, 12),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const page = lastPage?.pagination?.page;
      const totalPages = lastPage?.pagination?.totalPages;
      if (!page || !totalPages) return undefined;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: isAuthenticated,
  });

  const user = profileData?.data;
  const myPosts = postsData?.pages.flatMap((page) => page.data) || [];
  const savedPosts = savedData?.pages.flatMap((page) => page.data) || [];

  if (isLoadingProfile) {
    return (
      <div className='min-h-screen bg-background'>
        <header className='sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border'>
          <div className='container max-w-4xl mx-auto px-4 py-4'>
            <Skeleton className='h-8 w-32' />
          </div>
        </header>
        <div className='container max-w-4xl mx-auto px-4 py-6'>
          <div className='flex flex-col items-center gap-4'>
            <Skeleton className='h-20 w-20 rounded-full' />
            <Skeleton className='h-6 w-40' />
            <Skeleton className='h-4 w-60' />
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Post', value: user?.counts?.post || 0 },
    { label: 'Followers', value: user?.counts?.followers || 0 },
    { label: 'Following', value: user?.counts?.following || 0 },
    { label: 'Likes', value: user?.counts?.likes || 0 },
  ];

  return (
    <div className='min-h-screen bg-background pb-20'>
      {/* Header */}
      <header className='sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border'>
        <div className='container max-w-4xl mx-auto px-4 py-4'>
          <div className='flex items-center justify-between'>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => navigate('/feed')}
            >
              <ArrowLeft className='h-5 w-5' />
            </Button>
            <h1 className='text-xl font-semibold'>{user?.name}</h1>
            <Avatar className='h-10 w-10'>
              <AvatarImage src={user?.avatarUrl} alt={user?.name} />
              <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      {/* Profile Content */}
      <main className='container max-w-4xl mx-auto px-4 py-6'>
        {/* Profile Header */}
        <div className='flex flex-col md:flex-row md:items-start gap-6 mb-8'>
          <Avatar className='h-20 w-20 md:h-24 md:w-24'>
            <AvatarImage src={user?.avatarUrl} alt={user?.name} />
            <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
          </Avatar>

          <div className='flex-1'>
            <div className='flex items-center justify-between mb-4'>
              <div>
                <h2 className='text-xl font-bold'>{user?.name}</h2>
                <p className='text-sm text-muted-foreground'>
                  @{user?.username}
                </p>
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => navigate('/edit-profile')}
                >
                  Edit Profile
                </Button>
                <Button variant='ghost' size='icon'>
                  <Share2 className='h-5 w-5' />
                </Button>
              </div>
            </div>

            <p className='text-sm mb-6'>{user?.bio || 'No bio yet'}</p>

            {/* Stats */}
            <div className='grid grid-cols-4 gap-4 text-center'>
              {stats.map((stat) => (
                <button
                  key={stat.label}
                  onClick={() => {
                    if (stat.label === 'Followers') navigate('/followers');
                    if (stat.label === 'Following') navigate('/following');
                  }}
                  className='hover:opacity-80 transition-opacity'
                  disabled={stat.label === 'Post' || stat.label === 'Likes'}
                >
                  <div className='text-xl md:text-2xl font-bold'>
                    {stat.value}
                  </div>
                  <div className='text-xs text-muted-foreground'>
                    {stat.label}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className='w-full'>
          <TabsList className='w-full grid grid-cols-2 mb-6'>
            <TabsTrigger value='gallery' className='gap-2'>
              <Grid3x3 className='h-4 w-4' />
              Gallery
            </TabsTrigger>
            <TabsTrigger value='saved' className='gap-2'>
              <Bookmark className='h-4 w-4' />
              Saved
            </TabsTrigger>
          </TabsList>

          <TabsContent value='gallery' className='mt-0'>
            {myPosts.length === 0 ? (
              <div className='text-center py-16'>
                <h3 className='text-xl font-semibold mb-2'>
                  Your story starts here
                </h3>
                <p className='text-muted-foreground mb-6 max-w-md mx-auto'>
                  Share your first post and let the world see your moments,
                  passions, and memories. Make this space truly yours.
                </p>
                <Button
                  onClick={() => navigate('/create')}
                  className='gradient-primary'
                >
                  Upload My First Post
                </Button>
              </div>
            ) : (
              <>
                <div className='grid grid-cols-3 gap-1 md:gap-2'>
                  {myPosts.map((post) => (
                    <button
                      key={post.id}
                      onClick={() => navigate(`/post/${post.id}`)}
                      className='aspect-square overflow-hidden rounded-lg bg-muted'
                    >
                      <img
                        src={post.imageUrl}
                        alt='Post'
                        className='w-full h-full object-cover hover:scale-105 transition-transform'
                      />
                    </button>
                  ))}
                </div>
                {hasNextPosts && (
                  <div className='text-center py-6'>
                    <Button
                      onClick={() => fetchNextPosts()}
                      disabled={isFetchingNextPosts}
                      variant='outline'
                    >
                      {isFetchingNextPosts ? 'Loading...' : 'Load More'}
                    </Button>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value='saved' className='mt-0'>
            {savedPosts.length === 0 ? (
              <div className='text-center py-16'>
                <p className='text-muted-foreground'>No saved posts yet</p>
              </div>
            ) : (
              <>
                <div className='grid grid-cols-3 gap-1 md:gap-2'>
                  {savedPosts.map((post) => (
                    <button
                      key={post.id}
                      onClick={() => navigate(`/post/${post.id}`)}
                      className='aspect-square overflow-hidden rounded-lg bg-muted'
                    >
                      <img
                        src={post.imageUrl}
                        alt='Post'
                        className='w-full h-full object-cover hover:scale-105 transition-transform'
                      />
                    </button>
                  ))}
                </div>
                {hasNextSaved && (
                  <div className='text-center py-6'>
                    <Button
                      onClick={() => fetchNextSaved()}
                      disabled={isFetchingNextSaved}
                      variant='outline'
                    >
                      {isFetchingNextSaved ? 'Loading...' : 'Load More'}
                    </Button>
                  </div>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Profile;
