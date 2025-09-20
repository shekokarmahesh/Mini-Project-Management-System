import { useState } from "react";
import { Plus, MoreVertical, Mail, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { AppLayout } from "@/components/layout/app-layout";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const mockTeamMembers = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    role: "admin",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face",
    joinDate: "2023-01-15",
    tasksCount: 12,
    status: "active"
  },
  {
    id: "2",
    name: "Sarah Wilson",
    email: "sarah@example.com",
    role: "manager",
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b9dd7bf3?w=32&h=32&fit=crop&crop=face",
    joinDate: "2023-02-20",
    tasksCount: 8,
    status: "active"
  },
  {
    id: "3",
    name: "Mike Chen",
    email: "mike@example.com",
    role: "member",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face",
    joinDate: "2023-03-10",
    tasksCount: 15,
    status: "active"
  },
  {
    id: "4",
    name: "Emma Davis",
    email: "emma@example.com",
    role: "member",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face",
    joinDate: "2023-04-05",
    tasksCount: 6,
    status: "inactive"
  },
];

export default function TeamMembers() {
  const [members] = useState(mockTeamMembers);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin": return "destructive";
      case "manager": return "default";
      default: return "secondary";
    }
  };

  const actions = (
    <Button className="bg-gradient-primary hover:opacity-90">
      <Plus className="w-4 h-4 mr-2" />
      Invite Member
    </Button>
  );

  return (
    <AppLayout
      title="Team Members"
      subtitle={`${filteredMembers.length} team members`}
      actions={actions}
      onSearch={setSearchQuery}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMembers.map((member) => (
          <Card key={member.id} className="card-elevated p-6">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    <h3 className="font-semibold text-foreground">{member.name}</h3>
                    <div className="flex items-center gap-2">
                      <Badge variant={getRoleBadgeVariant(member.role)}>
                        {member.role}
                      </Badge>
                      <div className={`w-2 h-2 rounded-full ${member.status === 'active' ? 'bg-success' : 'bg-muted-foreground'}`} />
                    </div>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>Edit Member</DropdownMenuItem>
                    <DropdownMenuItem>Change Role</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">Remove Member</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="w-4 h-4" />
                  {member.email}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4" />
                  Joined {new Date(member.joinDate).toLocaleDateString()}
                </div>
              </div>

              <div className="pt-2 border-t border-border">
                <div className="text-sm">
                  <span className="font-medium text-foreground">{member.tasksCount}</span>
                  <span className="text-muted-foreground"> active tasks</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </AppLayout>
  );
}