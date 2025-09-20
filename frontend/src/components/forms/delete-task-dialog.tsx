import { useState } from "react";
import { useMutation } from "@apollo/client";
import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DELETE_TASK, GET_PROJECTS, GET_TASKS } from "@/lib/graphql/queries";
import { useOrganization } from "@/contexts/organization-context";
import { Task } from "@/types";
import { toast } from "sonner";

interface DeleteTaskDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskDeleted?: () => void;
}

export function DeleteTaskDialog({ task, open, onOpenChange, onTaskDeleted }: DeleteTaskDialogProps) {
  const { currentOrg } = useOrganization();
  const [isDeleting, setIsDeleting] = useState(false);

  const [deleteTask] = useMutation(DELETE_TASK, {
    refetchQueries: [
      { query: GET_PROJECTS, variables: { organizationSlug: currentOrg?.slug } },
    ],
    update: (cache, { data }) => {
      if (data?.deleteTask?.success && task) {
        // Update the GET_TASKS cache for the specific project
        const projectId = task.project.id;
        try {
          const existingTasks = cache.readQuery({
            query: GET_TASKS,
            variables: { projectId },
          });
          
          if (existingTasks) {
            const updatedTasks = existingTasks.allTasks.filter((t: Task) => t.id !== task.id);
            cache.writeQuery({
              query: GET_TASKS,
              variables: { projectId },
              data: {
                allTasks: updatedTasks,
              },
            });
          }
        } catch (error) {
          // Cache might not exist yet, that's okay
          console.log("Cache update skipped:", error);
        }
      }
    },
    onCompleted: (data) => {
      setIsDeleting(false);
      if (data.deleteTask.success) {
        toast.success("Task deleted successfully!");
        onOpenChange(false);
        if (onTaskDeleted) {
          onTaskDeleted();
        }
      } else {
        toast.error("Failed to delete task");
        console.error("Delete task errors:", data.deleteTask.errors);
      }
    },
    onError: (error) => {
      setIsDeleting(false);
      toast.error("Failed to delete task");
      console.error("Delete task error:", error);
    },
  });

  const handleDelete = async () => {
    if (!task) return;
    
    setIsDeleting(true);
    try {
      await deleteTask({
        variables: {
          id: task.id,
        },
      });
    } catch (error) {
      console.error("Error deleting task:", error);
      setIsDeleting(false);
    }
  };

  if (!task) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Delete Task
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              Are you sure you want to delete the task <strong>"{task.title}"</strong>?
            </p>
            <p className="text-sm text-muted-foreground">
              This action cannot be undone. The task will be permanently removed from the project.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isDeleting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {isDeleting ? "Deleting..." : "Delete Task"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
