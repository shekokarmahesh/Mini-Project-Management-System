import { useState } from "react";
import { Plus } from "lucide-react";
import { useMutation } from "@apollo/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TaskCard } from "./task-card";
import { UPDATE_TASK, GET_TASKS } from "@/lib/graphql/queries";
import { Task, TaskStatus } from "@/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface TaskBoardProps {
  tasks: Task[];
  projectId?: string;
  onTaskClick?: (task: Task) => void;
  onCreateTask?: (status: TaskStatus, projectId?: string) => void;
  onEditTask?: (task: Task) => void;
  onDeleteTask?: (task: Task) => void;
  onCommentTask?: (task: Task) => void;
  onTaskDetails?: (task: Task) => void;
  className?: string;
}

const columns: { status: TaskStatus; title: string; color: string }[] = [
  { status: 'TODO', title: 'To Do', color: 'text-muted-foreground' },
  { status: 'IN_PROGRESS', title: 'In Progress', color: 'text-primary' },
  { status: 'DONE', title: 'Done', color: 'text-success' },
];

export function TaskBoard({ tasks, projectId, onTaskClick, onCreateTask, onEditTask, onDeleteTask, onCommentTask, onTaskDetails, className }: TaskBoardProps) {
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);

  const [updateTask] = useMutation(UPDATE_TASK, {
    refetchQueries: [
      { query: GET_TASKS, variables: { projectId } }
    ],
    onCompleted: (data) => {
      if (data.updateTask.success) {
        toast.success("Task moved successfully!");
      } else {
        toast.error("Failed to update task");
        console.error("Update task errors:", data.updateTask.errors);
      }
    },
    onError: (error) => {
      toast.error("Failed to update task");
      console.error("Update task error:", error);
    },
  });

  const getTasksByStatus = (status: TaskStatus) => 
    tasks.filter(task => task.status === status);

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    if (draggedTask && draggedTask.status !== status) {
      console.log("Moving task:", draggedTask.title, "from", draggedTask.status, "to", status);
      try {
        const result = await updateTask({
          variables: {
            id: draggedTask.id,
            status: status,
          },
        });
        console.log("Update result:", result);
      } catch (error) {
        console.error("Error updating task:", error);
      }
    }
    setDraggedTask(null);
  };

  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-3 gap-6", className)}>
      {columns.map((column) => {
        const columnTasks = getTasksByStatus(column.status);
        
        return (
          <div
            key={column.status}
            className="space-y-4"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.status)}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <h3 className={cn("font-semibold text-lg", column.color)}>
                  {column.title}
                </h3>
                <span className="bg-muted text-muted-foreground text-xs px-2 py-1 rounded-full">
                  {columnTasks.length}
                </span>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onCreateTask?.(column.status, projectId)}
                className="text-muted-foreground hover:text-foreground"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {/* Column Content */}
            <Card className={cn(
              "min-h-[400px] p-4 space-y-3 bg-muted/30 border-dashed transition-all duration-200",
              draggedTask && draggedTask.status !== column.status && "border-primary/50 bg-primary/5 scale-[1.02]",
              draggedTask && draggedTask.status === column.status && "border-muted bg-muted/50"
            )}>
              {columnTasks.length === 0 ? (
                <div className={cn(
                  "flex items-center justify-center h-32 text-muted-foreground text-sm transition-colors",
                  draggedTask && draggedTask.status !== column.status && "text-primary font-medium"
                )}>
                  {draggedTask && draggedTask.status !== column.status ? "Drop here" : "No tasks yet"}
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={() => onTaskDetails?.(task)}
                    onDragStart={() => handleDragStart(task)}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                    onComment={onCommentTask}
                    isDragging={draggedTask?.id === task.id}
                  />
                ))
              )}
            </Card>
          </div>
        );
      })}
    </div>
  );
}