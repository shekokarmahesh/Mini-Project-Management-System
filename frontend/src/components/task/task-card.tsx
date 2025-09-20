import { Calendar, AlertCircle, User, MoreVertical, Edit, Trash2, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Task } from "@/types";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  onDragStart?: () => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onComment?: (task: Task) => void;
  isDragging?: boolean;
  className?: string;
}

const priorityConfig = {
  low: { label: "Low", className: "bg-muted text-muted-foreground" },
  medium: { label: "Med", className: "bg-warning/10 text-warning border-warning/20" },
  high: { label: "High", className: "bg-destructive/10 text-destructive border-destructive/20" },
  urgent: { label: "Urgent", className: "bg-destructive text-destructive-foreground" },
};

export function TaskCard({ 
  task, 
  onClick, 
  onDragStart, 
  onEdit,
  onDelete,
  onComment,
  isDragging = false, 
  className 
}: TaskCardProps) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date();
  const formattedDate = task.dueDate 
    ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null;

  return (
    <Card
      className={cn(
        "card-elevated p-4 space-y-3 cursor-pointer select-none transition-all duration-200 relative",
        "hover:shadow-md active:scale-[0.98]",
        isDragging && "opacity-50 rotate-2 scale-105",
        className
      )}
      draggable
      onClick={onClick}
      onDragStart={onDragStart}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <h4 className="font-medium text-foreground line-clamp-2 flex-1">
          {task.title}
        </h4>
        <div className="flex items-center gap-2">
          <Badge 
            variant="outline"
            className={cn("text-xs", priorityConfig[task.priority || 'medium'].className)}
          >
            {priorityConfig[task.priority || 'medium'].label}
          </Badge>
          
          {/* 3-dot menu */}
          {(onEdit || onDelete || onComment) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                {onComment && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onComment(task);
                    }}
                    className="cursor-pointer"
                  >
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Comments
                  </DropdownMenuItem>
                )}
                {onEdit && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(task);
                    }}
                    className="cursor-pointer"
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Task
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(task);
                    }}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Task
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-sm text-muted-foreground line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.slice(0, 3).map((tag) => (
            <Badge 
              key={tag} 
              variant="secondary" 
              className="text-xs px-2 py-0.5"
            >
              {tag}
            </Badge>
          ))}
          {task.tags.length > 3 && (
            <Badge variant="secondary" className="text-xs px-2 py-0.5">
              +{task.tags.length - 3}
            </Badge>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-border/50">
        {/* Due Date and Comments */}
        <div className="flex items-center space-x-4">
          {formattedDate && (
            <div className="flex items-center space-x-1 text-sm">
              <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
              <span className={cn(
                "text-muted-foreground",
                isOverdue && "text-destructive font-medium"
              )}>
                {formattedDate}
              </span>
              {isOverdue && (
                <AlertCircle className="w-3.5 h-3.5 text-destructive" />
              )}
            </div>
          )}
          
          {/* Comment Indicator */}
          {task.comments && task.comments.length > 0 && (
            <div className="flex items-center space-x-1 text-sm">
              <MessageCircle className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">
                {task.comments.length}
              </span>
            </div>
          )}
        </div>

        {/* Assignee */}
        {task.assigneeEmail ? (
          <Avatar className="w-6 h-6">
            <AvatarFallback className="text-xs bg-primary text-primary-foreground">
              {task.assigneeEmail.split('@')[0].substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ) : (
          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
            <User className="w-3 h-3 text-muted-foreground" />
          </div>
        )}
      </div>
    </Card>
  );
}