import { useState } from "react";
import { useQuery } from "@apollo/client";
import { Calendar, User, AlertCircle, MessageCircle, Loader2, Edit, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TaskCommentsList } from "@/components/task/task-comments-list";
import { TaskCommentForm } from "@/components/forms/task-comment-form";
import { GET_TASK_DETAILS } from "@/lib/graphql/queries";
import { Task } from "@/types";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface TaskDetailsDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

const priorityConfig = {
  low: { label: "Low", className: "bg-muted text-muted-foreground" },
  medium: { label: "Med", className: "bg-warning/10 text-warning border-warning/20" },
  high: { label: "High", className: "bg-destructive/10 text-destructive border-destructive/20" },
  urgent: { label: "Urgent", className: "bg-destructive text-destructive-foreground" },
};

export function TaskDetailsDialog({ task, open, onOpenChange, onEdit, onDelete }: TaskDetailsDialogProps) {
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
  const isOverdue = taskData?.dueDate && new Date(taskData.dueDate) < new Date();
  const formattedDate = taskData?.dueDate 
    ? new Date(taskData.dueDate).toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      })
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Task Details</span>
            <div className="flex items-center gap-2 mr-8">
              {onEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(task)}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDelete(task)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-6 scrollbar-hide">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-muted-foreground">Loading task details...</span>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-destructive">Error loading task details</p>
              <p className="text-sm text-muted-foreground">{error.message}</p>
            </div>
          ) : taskData ? (
            <>
              {/* Task Information */}
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground mb-2">
                    {taskData.title}
                  </h2>
                  {taskData.description && (
                    <p className="text-muted-foreground whitespace-pre-wrap">
                      {taskData.description}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">Status:</span>
                      <Badge variant="outline" className="text-xs">
                        {taskData.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">Priority:</span>
                      <Badge 
                        variant="outline"
                        className={cn("text-xs", priorityConfig[taskData.priority || 'medium'].className)}
                      >
                        {priorityConfig[taskData.priority || 'medium'].label}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {formattedDate && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span className={cn(
                          "text-sm text-muted-foreground",
                          isOverdue && "text-destructive font-medium"
                        )}>
                          Due: {formattedDate}
                        </span>
                        {isOverdue && (
                          <AlertCircle className="w-4 h-4 text-destructive" />
                        )}
                      </div>
                    )}

                    {taskData.assigneeEmail && (
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {taskData.assigneeEmail}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="text-sm text-muted-foreground">
                  Created {formatDistanceToNow(new Date(taskData.createdAt), { addSuffix: true })}
                </div>
              </div>

              {/* Comments Section */}
              <div className="border-t pt-6">
                <TaskCommentsList comments={comments} className="mb-6" />
                
                <div className="border-t pt-6">
                  <h4 className="font-semibold text-foreground mb-4">Add a comment</h4>
                  <TaskCommentForm
                    taskId={task.id}
                    onCommentAdded={handleCommentAdded}
                  />
                </div>
              </div>
            </>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
