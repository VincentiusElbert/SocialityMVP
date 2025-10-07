import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Upload, Loader2 } from 'lucide-react'; // Menghapus 'X' karena tidak terpakai
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast'; // Hanya impor 'toast' karena 'useToast' diimpor di tempat lain
import { postService } from '@/services/postService';
// import { Post } from '@/lib/types'; // Tidak digunakan
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDropzone } from 'react-dropzone';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAppSelector } from '@/store';

const formSchema = z.object({
  caption: z.string().min(1, "Caption is required"),
  image: z.instanceof(File).optional(),
});

const EditPost = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAppSelector((state) => state.auth);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Perbaikan: Hapus 'useToast' di sini jika sudah ada 'toast' yang diimpor
  // const { toast } = useToast(); 

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      caption: "",
    },
  });


  useEffect(() => {
    const loadPost = async () => {
      if (!id) return;
      try {
        const post = await postService.getPostById(id);
        form.setValue("caption", post.caption);
        setImagePreview(post.imageUrl);
      } catch (error) {
        // Perbaikan: Gunakan 'toast' yang diimpor, jangan impor 'useToast' di dalam useEffect
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load post",
        });
      }
    };
    loadPost();
  }, [id, form]);

  const onDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      form.setValue("image", file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/png": [".png"], "image/jpeg": [".jpg", ".jpeg"] },
    maxSize: 5 * 1024 * 1024,
  });

  const handleRemoveImage = () => {
    form.setValue("image", undefined);
    setImagePreview(null);
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!id) return;
    try {
      setIsLoading(true);
      const formData = new FormData();
      if (values.image) {
        formData.append("image", values.image);
      }
      formData.append("caption", values.caption);

      await postService.updatePost(id, formData);
      toast({
        variant: "default",
        title: "Success",
        description: "Post updated successfully!",
      });
      navigate(`/post/${id}`);
    } catch (error) {
      // Perbaikan: Gunakan 'toast' yang diimpor.
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error &&
          typeof (error as { response?: { data?: { message?: unknown } } }).response?.data?.message === "string"
            ? (error as { response?: { data?: { message?: string } } }).response!.data!.message!
            : "Failed to update post",
      });
      setIsLoading(false);
    }
  }; // <--- INI PERBAIKAN UTAMA: Tutup fungsi onSubmit di sini.

  return ( // <--- Sekarang 'return' ini adalah milik komponen EditPost.
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Edit Post</h1>
          <Avatar>
            <AvatarImage src={user?.avatarUrl} />
            <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
          </Avatar>
        </div>
      </header>

      <main className="container max-w-2xl mx-auto px-4 py-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="image"
              render={() => (
                <FormItem>
                  <FormLabel>Photo</FormLabel>
                  <FormControl>
                    <div
                      {...getRootProps()}
                      className={`mt-2 flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-smooth ${
                        isDragActive ? "border-primary" : ""
                      }`}
                    >
                      <input {...getInputProps()} />
                      {imagePreview ? (
                        <div className="relative w-full h-full">
                          <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                            <Button type="button" size="sm" variant="secondary" onClick={handleRemoveImage}>
                              Delete Image
                            </Button>
                            <Button type="button" size="sm">
                              Change Image
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="h-12 w-12 text-muted-foreground mb-4" />
                          <p className="text-primary">Click to upload or drag and drop</p>
                          <p className="text-muted-foreground text-sm">PNG or JPG (max. 5mb)</p>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="caption"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Caption</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Create your caption" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Share"}
            </Button>
          </form>
        </Form>
      </main>
    </div>
  );
}

export default EditPost;