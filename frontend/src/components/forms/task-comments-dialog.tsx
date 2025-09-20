import { useState } from "react";
import { useQuery } from "@apollo/client";
import { MessageCircle, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TaskCommentsList } from "@/components/task/task-comments-list";
import { TaskCommentForm } from "@/components/forms/task-comment-form";
import { GET_TASK_DETAILS } from "@/lib/graphql/queries";
import { Task } from "@/types";

interface TaskCommentsDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TaskCommentsDialog({ task, open, onOpenChange }: TaskCommentsDialogProps) {
  const [refreshing, setRefreshing] = useState(false);

  const { data, loading, error, refetch } = useQuery(GET_TASK_DETAILS, {
    variables: { id: task?.id },
    skip: !task || !open,
  });

  const handleCommentAdded = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  };

  if (!task) return null;

  const taskData = data?.task;
  const comments = taskData?.comments || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Comments for "{task.title}"
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-6">
          {/* Comments List */}
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-muted-foreground">Loading comments...</span>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-destructive">Error loading comments</p>
              <p className="text-sm text-muted-foreground">{error.message}</p>
            </div>
          ) : (
            <TaskCommentsList comments={comments} />
          )}

          {/* Comment Form */}
          <div className="border-t pt-6">
            <h4 className="font-semibold text-foreground mb-4">Add a comment</h4>
            <TaskCommentForm
              taskId={task.id}
              onCommentAdded={handleCommentAdded}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
