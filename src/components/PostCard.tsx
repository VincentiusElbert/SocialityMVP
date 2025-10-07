import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Bookmark, Trash2, MoreVertical, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Post } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAppSelector } from '@/store';
import { postService } from '@/services/postService';
import { useToast } from '@/hooks/use-toast';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/services/userService';
import { useInView } from 'react-intersection-observer';

dayjs.extend(relativeTime);

interface PostCardProps {
  post: Post;
  onUpdate?: () => void;
}

const PostCard = ({ post, onUpdate }: PostCardProps) => {
  const { toast } = useToast();
  const currentUser = useAppSelector((state) => state.auth.user);
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [isSaved, setIsSaved] = useState(post.isSaved || false);
  const [likesCount, setLikesCount] = useState(post.counts?.likes || 0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showLikes, setShowLikes] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const { ref, inView } = useInView();
  const queryClient = useQueryClient();

  const {
    data: likesData,
    fetchNextPage: fetchMoreLikes,
    hasNextPage: hasMoreLikes,
    isFetchingNextPage: fetchingLikes,
  } = useInfiniteQuery({
    queryKey: ['likes', post.id],
    queryFn: ({ pageParam = 1 }) => postService.getPostLikes(post.id, pageParam, 20),
    initialPageParam: 1,
    enabled: showLikes,
    getNextPageParam: (lastPage: any) => {
      const page = lastPage?.pagination?.page;
      const totalPages = lastPage?.pagination?.totalPages;
      if (!page || !totalPages) return undefined;
      return page < totalPages ? page + 1 : undefined;
    },
  });

  useEffect(() => {
    if (inView && hasMoreLikes) {
      fetchMoreLikes();
    }
  }, [inView, hasMoreLikes, fetchMoreLikes]);

  const likes = likesData?.pages.flatMap((p: any) => p.data) || [];

  const followMutation = useMutation({
    mutationFn: (username: string) => userService.follow(username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["likes", post.id] });
    },
  });

  const unfollowMutation = useMutation({
    mutationFn: (username: string) => userService.unfollow(username),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["likes", post.id] });
    },
  });

  const handleLike = async () => {
    try {
      if (isLiked) {
        await postService.unlikePost(post.id);
        setLikesCount((prev) => prev - 1);
      } else {
        await postService.likePost(post.id);
        setLikesCount((prev) => prev + 1);
      }
      setIsLiked(!isLiked);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update like',
      });
    }
  };

  const handleSave = async () => {
    try {
      if (isSaved) {
        await postService.unsavePost(post.id);
      } else {
        await postService.savePost(post.id);
      }
      setIsSaved(!isSaved);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to save post',
      });
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    
    try {
      setIsDeleting(true);
      await postService.deletePost(post.id);
      toast({
        title: 'Post deleted',
        description: 'Your post has been deleted successfully',
      });
      onUpdate?.();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete post',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const isOwner = currentUser?.id === post.userId;

  return (
    <>
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-card">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <Link to={`/profile/${post.user.username}`} className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={post.user.avatarUrl} alt={post.user.name} />
              <AvatarFallback>{post.user.name[0]}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold">{post.user.name}</p>
              <p className="text-sm text-muted-foreground">@{post.user.username}</p>
            </div>
          </Link>

          {isOwner && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to={`/post/${post.id}/edit`}>Edit</Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {/* Image */}
        <Link to={`/post/${post.id}`}>
          <img
            src={post.imageUrl}
            alt={post.caption}
            className="w-full aspect-square object-cover"
          />
        </Link>

        {/* Actions */}
        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <button
                onClick={handleLike}
                className="transition-smooth hover:scale-110"
              >
                <Heart
                  className={`h-6 w-6 ${
                    isLiked ? 'fill-destructive text-destructive' : ''
                  }`}
                />
              </button>
              <Link to={`/post/${post.id}`}>
                <MessageCircle className="h-6 w-6" />
              </Link>
              <button className="opacity-80 hover:opacity-100">
                <Send className="h-6 w-6" />
              </button>
            </div>
            <button
              onClick={handleSave}
              className="transition-smooth hover:scale-110"
            >
              <Bookmark
                className={`h-6 w-6 ${isSaved ? 'fill-foreground' : ''}`}
              />
            </button>
          </div>

          {/* Likes count */}
          <button onClick={() => setShowLikes(true)} className="font-semibold hover:underline text-left text-sm">
            {likesCount} likes
          </button>

          {/* Caption */}
          <div className="text-sm">
            <span className="font-semibold mr-2">{post.user.username}</span>
            {isExpanded ? (
              <span>{post.caption}</span>
            ) : (
              <span>
                {post.caption.slice(0, 100)}
                {post.caption.length > 100 && (
                  <button onClick={() => setIsExpanded(true)} className="text-muted-foreground hover:underline ml-1">
                    ... more
                  </button>
                )}
              </span>
            )}
          </div>

          {/* Comments count */}
          {(post.counts?.comments || 0) > 0 && (
            <Link to={`/post/${post.id}`} className="text-muted-foreground text-sm hover:underline">
              View all {post.counts?.comments} comments
            </Link>
          )}

          {/* Time */}
          <p className="text-xs text-muted-foreground uppercase">
            {dayjs(post.createdAt).fromNow()}
          </p>
        </div>
      </div>

      {/* Likes Modal */}
      <Dialog open={showLikes} onOpenChange={setShowLikes}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Likes</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
            {likes.map((u: any) => (
              <div key={u.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={u.avatarUrl} alt={u.name} />
                    <AvatarFallback>{u.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">{u.name}</div>
                    <div className="text-xs text-muted-foreground">@{u.username}</div>
                  </div>
                </div>
                {!u.isMe && (
                  u.isFollowing ? (
                    <Button variant="outline" size="sm" onClick={() => unfollowMutation.mutate(u.username)}>
                      Following
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => followMutation.mutate(u.username)}>
                      Follow
                    </Button>
                  )
                )}
              </div>
            ))}
            {hasMoreLikes && (
              <div className="text-center" ref={ref}>
                <Button variant="outline" onClick={() => fetchMoreLikes()} disabled={fetchingLikes}>
                  {fetchingLikes ? "Loading..." : "Load more"}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PostCard;
