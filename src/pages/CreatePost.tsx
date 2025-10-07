import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Loader2, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { postService } from '@/services/postService';
import { useDropzone } from 'react-dropzone';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAppSelector } from "@/store";
import { toast } from "sonner";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

const formSchema = z.object({
  caption: z.string().min(1, "Caption is required"),
  image: z.instanceof(File).refine((file) => file.size < 5 * 1024 * 1024, "Image must be less than 5mb"),
});

const CreatePost = () => {
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      caption: "",
    },
  });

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
    form.setValue("image", undefined as any);
    setImagePreview(null);
  };

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setIsLoading(true);
      const formData = new FormData();
      formData.append("image", values.image);
      formData.append("caption", values.caption);

      await postService.createPost(formData);
      localStorage.setItem("post-success", "true");
      navigate("/feed");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create post");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
        <div className="container max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/feed")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold">Add Post</h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/search')}
              className="flex items-center gap-2 px-4 py-2 bg-background/50 rounded-full text-muted-foreground hover:bg-background/70 transition-colors"
            >
              <Search className="h-4 w-4" />
              <span className="text-sm hidden md:inline">Search</span>
            </button>
            <Avatar className="h-10 w-10">
              <AvatarImage src={user?.avatarUrl} />
              <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="container max-w-3xl mx-auto px-4 py-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold">Photo</FormLabel>
                  <FormControl>
                    {imagePreview ? (
                      <div className="relative w-full max-w-md mx-auto">
                        <div className="aspect-square rounded-xl overflow-hidden bg-muted">
                          <img 
                            src={imagePreview} 
                            alt="Preview" 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        <div className="mt-4 flex justify-center gap-3">
                          <Button 
                            type="button" 
                            variant="outline"
                            className="gap-2"
                            onClick={(e) => {
                              e.stopPropagation();
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/png,image/jpeg';
                              input.onchange = (e: any) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  onDrop([file]);
                                }
                              };
                              input.click();
                            }}
                          >
                            <Upload className="h-4 w-4" />
                            Change Image
                          </Button>
                          <Button 
                            type="button" 
                            variant="outline"
                            className="gap-2 text-destructive hover:text-destructive"
                            onClick={handleRemoveImage}
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete Image
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div
                        {...getRootProps()}
                        className={`mt-2 flex flex-col items-center justify-center w-full max-w-md mx-auto aspect-square border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                          isDragActive 
                            ? "border-primary bg-primary/5" 
                            : "border-border hover:border-primary/50"
                        }`}
                      >
                        <input {...getInputProps()} />
                        <div className="text-center p-8">
                          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                            <Upload className="h-8 w-8 text-primary" />
                          </div>
                          <p className="text-base font-medium mb-1">
                            {isDragActive ? "Drop your image here" : "Click to upload or drag and drop"}
                          </p>
                          <p className="text-sm text-muted-foreground">PNG or JPG (max. 5MB)</p>
                        </div>
                      </div>
                    )}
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
                  <FormLabel className="text-base font-semibold">Caption</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Write a caption..." 
                      className="min-h-[120px] resize-none"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full gradient-primary" 
              size="lg" 
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Posting...
                </>
              ) : (
                "Share"
              )}
            </Button>
          </form>
        </Form>
      </main>
    </div>
  );
};

export default CreatePost;
