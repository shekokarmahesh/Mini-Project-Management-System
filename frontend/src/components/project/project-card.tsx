import { Calendar, Users, CheckCircle2, MoreVertical, Edit, Trash2, Eye } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { AvatarGroup } from "@/components/ui/avatar-group";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Project } from "@/types";
import { cn } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
  onView?: (project: Project) => void;
  className?: string;
}

export function ProjectCard({ project, onClick, onEdit, onDelete, onView, className }: ProjectCardProps) {
  const dueDate = project.dueDate ? new Date(project.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date() && project.status !== 'COMPLETED';
  const formattedDate = dueDate ? dueDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }) : 'No due date';

  return (
    <Card
      className={cn(
        "card-elevated p-6 space-y-4 cursor-pointer hover:scale-[1.02] transition-transform duration-200 relative",
        onClick && "card-interactive",
        className
      )}
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="space-y-1 flex-1 min-w-0">
          <h3 className="font-semibold text-lg text-foreground truncate">
            {project.name}
          </h3>
          <p className="text-muted-foreground text-sm line-clamp-2">
            {project.description}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={project.status} size="sm" />
          
          {/* Menu */}
          {(onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {onView && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onView(project);
                    }}
                    className="cursor-pointer"
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View Tasks
                  </DropdownMenuItem>
                )}
                {onEdit && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(project);
                    }}
                    className="cursor-pointer"
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Project
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(project);
                    }}
                    className="cursor-pointer text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Project
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* Progress - placeholder since we don't have task counts in the model */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Status</span>
          <span className="font-medium text-foreground">
            {project.status}
          </span>
        </div>
        <ProgressBar 
          value={project.status === 'COMPLETED' ? 100 : project.status === 'ACTIVE' ? 50 : 0} 
          size="md"
          className="w-full"
        />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-border/50">
        <div className="flex items-center space-x-4">
          {/* Due Date */}
          {dueDate && (
            <div className="flex items-center space-x-1.5 text-sm">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className={cn(
                "text-muted-foreground",
                isOverdue && "text-destructive font-medium"
              )}>
                {formattedDate}
              </span>
            </div>
          )}

          {/* Assignees - placeholder for now since we don't have assignees in the model */}
          {/* {project.assignees && project.assignees.length > 0 && (
            <div className="flex items-center space-x-1.5">
              <Users className="w-4 h-4 text-muted-foreground" />
              <AvatarGroup users={project.assignees} max={3} size="sm" />
            </div>
          )} */}
        </div>

        {/* Completion indicator */}
        {project.status === 'COMPLETED' && (
          <CheckCircle2 className="w-5 h-5 text-success" />
        )}
      </div>
    </Card>
  );
}