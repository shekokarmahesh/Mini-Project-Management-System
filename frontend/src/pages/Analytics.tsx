import { Card } from "@/components/ui/card";
import { AppLayout } from "@/components/layout/app-layout";
import { BarChart3, TrendingUp, Users, Clock, Calendar, PieChart } from "lucide-react";

const analyticsData = [
  {
    title: "Project Completion Rate",
    value: "87%",
    change: "+5% from last month",
    icon: BarChart3,
    color: "text-primary",
  },
  {
    title: "Average Task Time",
    value: "2.4 days",
    change: "-0.3 days from last month",
    icon: Clock,
    color: "text-success",
  },
  {
    title: "Team Productivity",
    value: "94%",
    change: "+8% from last month",
    icon: TrendingUp,
    color: "text-warning",
  },
  {
    title: "Active Contributors",
    value: "24",
    change: "+6 from last month",
    icon: Users,
    color: "text-accent",
  },
];

// Dummy data for Project Timeline
const projectTimelineData = [
  { project: "Mobile App Redesign", startDate: "2024-01-01", endDate: "2024-01-15", progress: 100, status: "completed" },
  { project: "Backend API", startDate: "2024-01-10", endDate: "2024-01-25", progress: 85, status: "in-progress" },
  { project: "Authentication System", startDate: "2024-01-20", endDate: "2024-02-05", progress: 60, status: "in-progress" },
  { project: "Database Migration", startDate: "2024-02-01", endDate: "2024-02-20", progress: 0, status: "planned" },
  { project: "UI Components", startDate: "2024-01-15", endDate: "2024-01-30", progress: 40, status: "in-progress" },
];

// Dummy data for Task Distribution
const taskDistributionData = [
  { status: "TODO", count: 12, percentage: 30, color: "bg-muted" },
  { status: "IN_PROGRESS", count: 18, percentage: 45, color: "bg-primary" },
  { status: "DONE", count: 10, percentage: 25, color: "bg-success" },
];

export default function Analytics() {
  return (
    <AppLayout
      title="Analytics"
      subtitle="Performance insights and team metrics"
    >
      <div className="space-y-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {analyticsData.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card key={index} className="card-elevated p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      {metric.title}
                    </p>
                    <p className="text-3xl font-bold text-foreground">
                      {metric.value}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {metric.change}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg bg-muted/50 ${metric.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Project Timeline */}
          <Card className="card-elevated p-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Project Timeline</h3>
            </div>
            <div className="space-y-4">
              {projectTimelineData.map((project, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{project.project}</span>
                    <span className="text-xs text-muted-foreground">{project.progress}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        project.status === 'completed' ? 'bg-success' :
                        project.status === 'in-progress' ? 'bg-primary' : 'bg-muted'
                      }`}
                      style={{ width: `${project.progress}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{project.startDate}</span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      project.status === 'completed' ? 'bg-success/10 text-success' :
                      project.status === 'in-progress' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    }`}>
                      {project.status.replace('-', ' ')}
                    </span>
                    <span>{project.endDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Task Distribution */}
          <Card className="card-elevated p-6">
            <div className="flex items-center gap-2 mb-4">
              <PieChart className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-foreground">Task Distribution</h3>
            </div>
            <div className="space-y-4">
              {taskDistributionData.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{item.status}</span>
                    <span className="text-sm text-muted-foreground">{item.count} tasks ({item.percentage}%)</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-300 ${item.color}`}
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total Tasks</span>
                  <span className="font-semibold text-foreground">
                    {taskDistributionData.reduce((sum, item) => sum + item.count, 0)}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Activity Feed */}
        <Card className="card-elevated p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {[
              "John completed task 'Update user interface'",
              "Sarah created new project 'Mobile App Redesign'",
              "Mike added 3 new tasks to 'Backend API'",
              "Emma reviewed and approved 'Authentication System'",
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <p className="text-sm text-foreground">{activity}</p>
                <span className="text-xs text-muted-foreground ml-auto">
                  {index + 1}h ago
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}