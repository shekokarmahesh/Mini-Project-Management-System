import { useState } from "react";
import { useMutation } from "@apollo/client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { ADD_TASK_COMMENT, GET_TASK_DETAILS } from "@/lib/graphql/queries";
import { toast } from "sonner";

const commentSchema = z.object({
  content: z.string().min(1, "Comment cannot be empty").max(1000, "Comment must be less than 1000 characters"),
  authorEmail: z.string().email("Invalid email address"),
});

type CommentFormData = z.infer<typeof commentSchema>;

interface TaskCommentFormProps {
  taskId: string;
  onCommentAdded?: () => void;
  className?: string;
}

export function TaskCommentForm({ taskId, onCommentAdded, className }: TaskCommentFormProps) {
  const [addComment, { loading }] = useMutation(ADD_TASK_COMMENT, {
    refetchQueries: [
      { query: GET_TASK_DETAILS, variables: { id: taskId } },
    ],
    onCompleted: (data) => {
      if (data.addTaskComment.comment) {
        toast.success("Comment added successfully!");
        form.reset();
        if (onCommentAdded) {
          onCommentAdded();
        }
      }
    },
    onError: (error) => {
      toast.error("Failed to add comment");
      console.error("Add comment error:", error);
    },
  });

  const form = useForm<CommentFormData>({
    resolver: zodResolver(commentSchema),
    defaultValues: {
      content: "",
      authorEmail: "",
    },
  });

  const onSubmit = async (data: CommentFormData) => {
    try {
      await addComment({
        variables: {
          taskId,
          content: data.content,
          authorEmail: data.authorEmail,
        },
      });
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={`space-y-4 ${className || ''}`}>
        <FormField
          control={form.control}
          name="authorEmail"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <input
                  type="email"
                  placeholder="Your email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea
                  placeholder="Write a comment..."
                  className="min-h-[80px] resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={loading} size="sm">
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            <Send className="w-4 h-4 mr-2" />
            Add Comment
          </Button>
        </div>
      </form>
    </Form>
  );
}
