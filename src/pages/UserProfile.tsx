import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Grid3x3, Heart, Send, Check } from "lucide-react";
import { userService } from "@/services/userService";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { formatCount } from "@/lib/utils";
import { useInView } from "react-intersection-observer";
import { Post } from "@/lib/types";
import { useAppSelector } from '@/store';

const UserProfile = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { ref: galleryRef, inView: galleryInView } = useInView();
  const { ref: likedRef, inView: likedInView } = useInView();
  const { user: currentUser } = useAppSelector((state) => state.auth);

  const { data: userData, refetch } = useQuery({
    queryKey: ["user-by-username", username],
    queryFn: () => userService.getUserByUsername(username || ""),
    enabled: !!username,
  });

  const user = userData;

  const {
    data: postsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['user-posts', username],
    queryFn: ({ pageParam = 1 }) => userService.getUserPosts(username || '', pageParam, 12),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const page = lastPage?.pagination?.page;
      const totalPages = lastPage?.pagination?.totalPages;
      if (!page || !totalPages) return undefined;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: !!username,
  });

  const posts = postsData?.pages.flatMap((p) => p.data) || [];

  const {
    data: likedData,
    fetchNextPage: fetchNextLiked,
    hasNextPage: hasNextLiked,
    isFetchingNextPage: isFetchingNextLiked,
  } = useInfiniteQuery({
    queryKey: ['user-liked', username],
    queryFn: ({ pageParam = 1 }) => userService.getUserLikedPosts(username || '', pageParam, 12),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const page = lastPage?.pagination?.page;
      const totalPages = lastPage?.pagination?.totalPages;
      if (!page || !totalPages) return undefined;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: !!username,
  });

  const likedPosts = likedData?.pages.flatMap((p) => p.data) || [];

  useEffect(() => {
    if (galleryInView && hasNextPage) {
      fetchNextPage();
    }
  }, [galleryInView, hasNextPage, fetchNextPage]);

  useEffect(() => {
    if (likedInView && hasNextLiked) {
      fetchNextLiked();
    }
  }, [likedInView, hasNextLiked, fetchNextLiked]);

  const followMutation = useMutation({
    mutationFn: async () => {
      if (!username) return;
      if (user?.isFollowing) return userService.unfollow(username);
      return userService.follow(username);
    },
    onSuccess: () => {
      toast({ title: user?.isFollowing ? "Unfollowed" : "Following" });
      queryClient.invalidateQueries({ queryKey: ["user-by-username", username] });
    },
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-semibold">{user?.name || username}</h1>
          </div>
          <Avatar className="h-10 w-10">
            <AvatarImage src={currentUser?.avatarUrl} alt={currentUser?.name} />
            <AvatarFallback>{currentUser?.name?.charAt(0)}</AvatarFallback>
          </Avatar>
        </div>
      </header>

      <main className="container max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-start gap-4 mb-6">
          <Avatar className="h-20 w-20 md:h-24 md:w-24">
            <AvatarImage src={user?.avatarUrl} alt={user?.name} />
            <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-3">
            <div>
              <h2 className="text-xl font-bold">{user?.name}</h2>
              <div className="text-sm text-muted-foreground">@{user?.username}</div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                onClick={() => followMutation.mutate()} 
                variant={user?.isFollowing ? "outline" : "default"}
                className={user?.isFollowing ? "min-w-[140px] border-border" : "min-w-[140px] bg-primary hover:bg-primary/90"}
              >
                {user?.isFollowing ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Following
                  </>
                ) : (
                  "Follow"
                )}
              </Button>
              <Button variant="ghost" size="icon">
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
        <p className="text-sm mb-6">{user?.bio}</p>

        <div className="grid grid-cols-4 gap-4 text-center border-y border-border py-4 mb-6">
          <div>
            <div className="font-bold text-lg">{formatCount(user?.counts?.post || 0)}</div>
            <div className="text-sm text-muted-foreground">Post</div>
          </div>
          <div>
            <div className="font-bold text-lg">{formatCount(user?.counts?.followers || 0)}</div>
            <div className="text-sm text-muted-foreground">Followers</div>
          </div>
          <div>
            <div className="font-bold text-lg">{formatCount(user?.counts?.following || 0)}</div>
            <div className="text-sm text-muted-foreground">Following</div>
          </div>
          <div>
            <div className="font-bold text-lg">{formatCount(user?.counts?.likes || 0)}</div>
            <div className="text-sm text-muted-foreground">Likes</div>
          </div>
        </div>

        <Tabs defaultValue="gallery">
          <TabsList className="w-full grid grid-cols-2 mb-6">
            <TabsTrigger value="gallery" className="gap-2">
              <Grid3x3 className="h-4 w-4" />
              Gallery
            </TabsTrigger>
            <TabsTrigger value="liked" className="gap-2">
              <Heart className="h-4 w-4" />
              Liked
            </TabsTrigger>
          </TabsList>

          <TabsContent value="gallery" className="mt-0">
            {posts.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">No posts yet</div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-1 md:gap-2">
                  {posts.map((post: Post) => (
                    <div 
                      key={post.id} 
                      className="aspect-square overflow-hidden rounded-lg bg-muted cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => navigate(`/post/${post.id}`)}
                    >
                      <img src={post.imageUrl} alt="Post" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
                {hasNextPage && (
                  <div className="text-center py-6" ref={galleryRef}>
                    {isFetchingNextPage ? "Loading..." : ""}
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="liked" className="mt-0">
            {likedPosts.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">No liked posts</div>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-1 md:gap-2">
                  {likedPosts.map((post: Post) => (
                    <div 
                      key={post.id} 
                      className="aspect-square overflow-hidden rounded-lg bg-muted cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => navigate(`/post/${post.id}`)}
                    >
                      <img src={post.imageUrl} alt="Post" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
                {hasNextLiked && (
                  <div className="text-center py-6" ref={likedRef}>
                    {isFetchingNextLiked ? "Loading..." : ""}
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

export default UserProfile;


