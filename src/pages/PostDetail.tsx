import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { ArrowLeft, Smile, Trash2, MoreHorizontal, Heart, MessageCircle, Send, Bookmark } from 'lucide-react';
import { postService } from '@/services/postService';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAppSelector } from '@/store';
import { useToast } from '@/hooks/use-toast';
import { Post, Comment } from '@/lib/types';
import { useInView } from 'react-intersection-observer';
import EmojiPicker from 'emoji-picker-react';

dayjs.extend(relativeTime);

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAppSelector((s) => s.auth);
  const [content, setContent] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const queryClient = useQueryClient();
  const { ref, inView } = useInView();

  const { data: postData } = useQuery<Post>({
    queryKey: ['post', id],
    queryFn: () => postService.getPostById(id || ''),
    enabled: !!id,
  });

  const {
    data: commentsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: refetchComments,
  } = useInfiniteQuery({
    queryKey: ['comments', id],
    queryFn: ({ pageParam }: { pageParam: number }) => postService.getComments(id || '', pageParam, 10),
    initialPageParam: 1,
    getNextPageParam: (lastPage: any) => {
      const page = lastPage?.pagination?.page;
      const totalPages = lastPage?.pagination?.totalPages;
      if (!page || !totalPages) return undefined;
      return page < totalPages ? page + 1 : undefined;
    },
    enabled: !!id,
  });

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

  const comments = useMemo<Comment[]>(
    () => commentsData?.pages.flatMap((p) => p.data) || [],
    [commentsData],
  );

  const addMutation = useMutation({
    mutationFn: async () => {
      if (!id) return;
      return postService.addComment(id, content.trim());
    },
    onSuccess: () => {
      setContent('');
      setShowEmoji(false);
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Failed to add comment' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (commentId: string) => postService.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
    },
  });

  const handleSeed = async () => {
    if (!id) return;
    const samples = [
      'This is the kind of love everyone dreams about ✨',
      'Really Good Photo 🥰',
      'Amazing shot! 🔥',
    ];
    for (const s of samples) {
      await postService.addComment(id, s);
    }
    await refetchComments();
  };

  const post = postData;

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border md:hidden">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={post?.user?.avatarUrl} alt={post?.user?.name} />
              <AvatarFallback>{post?.user?.name?.[0]}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-semibold text-sm">{post?.user?.name}</div>
              <div className="text-xs text-muted-foreground">{dayjs(post?.createdAt).fromNow()}</div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Post Image */}
      <div className="md:hidden bg-muted aspect-square">
        {post?.imageUrl && (
          <img src={post.imageUrl} alt="Post" className="w-full h-full object-cover" />
        )}
      </div>

      {/* Mobile Actions & Caption */}
      <div className="md:hidden px-4 py-3 space-y-3 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1">
              <Heart className="h-6 w-6" />
              <span className="text-sm">{post?.counts?.likes || 0}</span>
            </button>
            <button className="flex items-center gap-1">
              <MessageCircle className="h-6 w-6" />
              <span className="text-sm">{post?.counts?.comments || 0}</span>
            </button>
            <button className="flex items-center gap-1">
              <Send className="h-6 w-6" />
              <span className="text-sm">{post?.counts?.comments || 0}</span>
            </button>
          </div>
          <button>
            <Bookmark className="h-6 w-6" />
          </button>
        </div>
        {post?.caption && (
          <p className="text-sm">{post.caption}</p>
        )}
      </div>

      <main className="container max-w-6xl mx-auto md:px-4 md:py-6">
        <div className="md:grid md:grid-cols-[1fr,400px] md:gap-0 md:border md:border-border md:rounded-xl md:overflow-hidden">
          {/* Desktop Post Image */}
          <div className="hidden md:block bg-muted">
            {post?.imageUrl && (
              <img src={post.imageUrl} alt="Post" className="w-full h-full object-cover" />
            )}
          </div>

          {/* Comments Section */}
          <div className="bg-card md:flex md:flex-col">
            {/* Desktop Header */}
            <div className="hidden md:flex p-4 border-b border-border items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={post?.user?.avatarUrl} alt={post?.user?.name} />
                  <AvatarFallback>{post?.user?.name?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold text-sm">{post?.user?.name}</div>
                  <div className="text-xs text-muted-foreground">{dayjs(post?.createdAt).fromNow()}</div>
                </div>
              </div>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-5 w-5" />
              </Button>
            </div>

            {/* Desktop Caption */}
            {post?.caption && (
              <div className="hidden md:block p-4 text-sm border-b border-border">
                <p>{post.caption}</p>
              </div>
            )}

            {/* Comments Header */}
            <div className="p-4 border-b border-border md:border-b-0">
              <h3 className="font-semibold text-lg">Comments</h3>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 md:max-h-[calc(100vh-400px)]">
              {comments.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <h3 className="text-lg font-semibold mb-1">No Comments yet</h3>
                  <p className="text-sm">Start the conversation</p>
                </div>
              ) : (
                <>
                  {comments.map((c) => (
                    <div key={c.id} className="flex items-start gap-3">
                      <Avatar className="h-9 w-9">
                        <AvatarImage src={c.user?.avatarUrl} alt={c.user?.name} />
                        <AvatarFallback>{c.user?.name?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-semibold text-sm">{c.user?.name}</div>
                            <div className="text-xs text-muted-foreground">{dayjs(c.createdAt).fromNow()}</div>
                          </div>
                          {user?.id === c.userId && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 flex-shrink-0" 
                              onClick={() => deleteMutation.mutate(String(c.id))}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        <p className="text-sm mt-1">{c.text}</p>
                      </div>
                    </div>
                  ))}
                  {hasNextPage && (
                    <div className="text-center pt-2" ref={ref}>
                      <Button 
                        onClick={() => fetchNextPage()} 
                        disabled={isFetchingNextPage} 
                        variant="ghost"
                        size="sm"
                      >
                        {isFetchingNextPage ? "Loading..." : "Load More"}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center justify-between px-4 py-3 border-t border-border">
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-1">
                  <Heart className="h-6 w-6" />
                  <span className="text-sm">{post?.counts?.likes || 0}</span>
                </button>
                <button className="flex items-center gap-1">
                  <MessageCircle className="h-6 w-6" />
                  <span className="text-sm">{post?.counts?.comments || 0}</span>
                </button>
                <button className="flex items-center gap-1">
                  <Send className="h-6 w-6" />
                  <span className="text-sm">{post?.counts?.comments || 0}</span>
                </button>
              </div>
              <button>
                <Bookmark className="h-6 w-6" />
              </button>
            </div>

            {/* Comment Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!content.trim()) return;
                addMutation.mutate();
              }}
              className="p-4 border-t border-border"
            >
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => setShowEmoji((v) => !v)}
                    className="flex-shrink-0"
                  >
                    <Smile className="h-5 w-5" />
                  </Button>
                  {showEmoji && (
                    <div className="absolute bottom-full left-0 mb-2 z-50">
                      <EmojiPicker
                        onEmojiClick={(emojiData) => {
                          setContent((v) => v + emojiData.emoji);
                        }}
                        width={300}
                        height={400}
                      />
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Add Comment"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-muted-foreground"
                />
                <Button 
                  type="submit" 
                  disabled={addMutation.isPending || !content.trim()} 
                  variant="ghost"
                  className="text-primary font-semibold flex-shrink-0"
                >
                  {addMutation.isPending ? "Posting..." : "Post"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Close Button for Mobile */}
      <button
        onClick={() => navigate(-1)}
        className="md:hidden fixed top-4 right-4 z-50 bg-background/80 backdrop-blur-sm rounded-full p-2 border border-border"
      >
        <ArrowLeft className="h-5 w-5 rotate-180" />
      </button>
    </div>
  );
};

export default PostDetail;


