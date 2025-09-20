import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ProjectStatus, TaskStatus } from "@/types";

interface StatusBadgeProps {
  status: ProjectStatus | TaskStatus;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const statusConfig = {
  // Project statuses (Django uppercase)
  ACTIVE: {
    label: "Active",
    className: "status-active",
  },
  COMPLETED: {
    label: "Completed",
    className: "status-completed",
  },
  ON_HOLD: {
    label: "On Hold",
    className: "status-on-hold",
  },
  // Task statuses (Django uppercase)
  TODO: {
    label: "To Do",
    className: "status-todo",
  },
  IN_PROGRESS: {
    label: "In Progress",
    className: "status-in-progress",
  },
  DONE: {
    label: "Done",
    className: "status-done",
  },
  // Legacy lowercase support
  active: {
    label: "Active",
    className: "status-active",
  },
  completed: {
    label: "Completed",
    className: "status-completed",
  },
  "on-hold": {
    label: "On Hold",
    className: "status-on-hold",
  },
  todo: {
    label: "To Do",
    className: "status-todo",
  },
  "in-progress": {
    label: "In Progress",
    className: "status-in-progress",
  },
  done: {
    label: "Done",
    className: "status-done",
  },
};

const sizeVariants = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-2.5 py-1 text-sm",
  lg: "px-3 py-1.5 text-base",
};

export function StatusBadge({ status, size = "md", className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  if (!config) {
    return null;
  }

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium border-2 rounded-full",
        sizeVariants[size],
        config.className,
        className
      )}
    >
      {config.label}
    </Badge>
  );
}