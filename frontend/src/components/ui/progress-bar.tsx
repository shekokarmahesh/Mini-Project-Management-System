import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "success" | "warning" | "primary";
  showLabel?: boolean;
  className?: string;
}

const sizeVariants = {
  sm: "h-1.5",
  md: "h-2",
  lg: "h-3",
};

const variantClasses = {
  default: "progress-primary",
  success: "progress-success",
  warning: "progress-warning", 
  primary: "progress-primary",
};

export function ProgressBar({
  value,
  max = 100,
  size = "md",
  variant = "default",
  showLabel = false,
  className,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  
  // Auto-select variant based on progress
  const autoVariant = percentage >= 90 ? "success" : percentage >= 60 ? "primary" : "warning";
  const finalVariant = variant === "default" ? autoVariant : variant;

  return (
    <div className={cn("w-full", className)}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-foreground">Progress</span>
          <span className="text-sm text-muted-foreground">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={cn("bg-muted rounded-full overflow-hidden", sizeVariants[size])}>
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500 ease-out",
            variantClasses[finalVariant]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}