import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@/types";

interface AvatarGroupProps {
  users: User[];
  max?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeVariants = {
  sm: "w-6 h-6 text-xs",
  md: "w-8 h-8 text-sm",
  lg: "w-10 h-10 text-base",
};

export function AvatarGroup({ users, max = 3, size = "md", className }: AvatarGroupProps) {
  const visibleUsers = users.slice(0, max);
  const remainingCount = Math.max(users.length - max, 0);

  return (
    <div className={cn("flex -space-x-1", className)}>
      {visibleUsers.map((user, index) => (
        <Avatar
          key={user.id}
          className={cn(
            "border-2 border-background ring-1 ring-border",
            sizeVariants[size]
          )}
          style={{ zIndex: visibleUsers.length - index }}
        >
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback className="bg-primary text-primary-foreground">
            {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
          </AvatarFallback>
        </Avatar>
      ))}
      {remainingCount > 0 && (
        <Avatar
          className={cn(
            "border-2 border-background ring-1 ring-border bg-muted",
            sizeVariants[size]
          )}
        >
          <AvatarFallback className="bg-muted text-muted-foreground">
            +{remainingCount}
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}