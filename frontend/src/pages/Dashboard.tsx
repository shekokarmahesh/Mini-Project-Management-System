import { useState } from "react";
import { Plus, BarChart3, Users, CheckCircle, Loader2, Wifi, WifiOff } from "lucide-react";
import { useQuery } from "@apollo/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AppLayout } from "@/components/layout/app-layout";
import { ProjectCard } from "@/components/project/project-card";
import { CreateProjectForm } from "@/components/forms/create-project-form";
import { EditProjectForm } from "@/components/forms/edit-project-form";
import { DeleteProjectDialog } from "@/components/forms/delete-project-dialog";
import { AdvancedFilter, FilterCriteria } from "@/components/ui/advanced-filter";
import { GET_PROJECTS, GET_ORGANIZATION_STATS } from "@/lib/graphql/queries";
import { useOrganization } from "@/contexts/organization-context";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useAdvancedFilters } from "@/hooks/useAdvancedFilters";
import { Project } from "@/types";

export default function Dashboard() {
  const { currentOrg, isSwitching } = useOrganization();
  const navigate = useNavigate();
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  // Advanced filters for projects
  const { debouncedFilters, updateFilters } = useAdvancedFilters({
    persistKey: `dashboard-filters-${currentOrg?.slug}`,
  });

  // Fetch projects and stats
  const { data: projectsData, loading: projectsLoading, error: projectsError, refetch: refetchProjects } = useQuery(GET_PROJECTS, {
    variables: { organizationSlug: currentOrg?.slug },
    skip: !currentOrg || isSwitching,
    fetchPolicy: 'cache-and-network',
  });

  const { data: statsData, loading: statsLoading, refetch: refetchStats } = useQuery(GET_ORGANIZATION_STATS, {
    variables: { organizationId: currentOrg?.id },
    skip: !currentOrg || isSwitching,
    fetchPolicy: 'cache-and-network',
  });

  // WebSocket for real-time updates
  const { isConnected } = useWebSocket({
    onTaskUpdate: () => {
      // Refetch stats when tasks are updated
      refetchStats();
    },
    onTaskCreated: () => {
      // Refetch stats when tasks are created
      refetchStats();
    },
    onTaskDeleted: () => {
      // Refetch stats when tasks are deleted
      refetchStats();
    },
    onProjectCreated: (projectData) => {
      console.log('Project created via WebSocket:', projectData);
      // Refetch projects to get the latest data
      refetchProjects();
      refetchStats();
    },
    onProjectUpdated: (projectData) => {
      console.log('Project updated via WebSocket:', projectData);
      // Refetch projects to get the latest data
      refetchProjects();
    },
    onProjectDeleted: (projectData) => {
      console.log('Project deleted via WebSocket:', projectData);
      // Refetch projects to get the latest data
      refetchProjects();
      refetchStats();
    },
  });

  const projects = (projectsData?.allProjects || []).filter(project => project != null);
  const stats = statsData?.organizationStatistics;

  const statsCards = [
    {
      title: "Total Projects",
      value: stats?.totalProjects?.toString() || "0",
      change: "+2 from last month",
      icon: BarChart3,
      color: "text-primary",
    },
    {
      title: "Active Tasks",
      value: stats?.totalTasks?.toString() || "0",
      change: "+12 from last week",
      icon: CheckCircle,
      color: "text-success",
    },
    {
      title: "Completed Tasks",
      value: stats?.completedTasks?.toString() || "0",
      change: "+1 new member",
      icon: Users,
      color: "text-warning",
    },
  ];

  const filteredProjects = projects.filter(project => {
    if (!project || !project.name || !project.description) return false;
    
    // Apply search filter
    if (debouncedFilters.search) {
      const searchLower = debouncedFilters.search.toLowerCase();
      const matchesSearch = project.name.toLowerCase().includes(searchLower) ||
                           project.description.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }
    
    // Apply status filter
    if (debouncedFilters.status && debouncedFilters.status.length > 0) {
      if (!debouncedFilters.status.includes(project.status)) return false;
    }
    
    return true;
  });

  const handleProjectClick = (project: Project) => {
    console.log("Navigate to project:", project.id);
    // In a real app, this would navigate to the project detail page
  };

  const handleViewProject = (project: Project) => {
    // Navigate to task board with project pre-selected
    navigate(`/tasks?project=${project.id}`);
  };

  const actions = (
    <div className="flex flex-col gap-3">
      {/* Top row with connection status and create button */}
      <div className="flex items-center gap-3">
        {/* WebSocket Connection Status */}
        <div className="flex items-center gap-2 text-sm">
          {isConnected ? (
            <div className="flex items-center gap-1 text-green-600">
              <Wifi className="w-4 h-4" />
              <span className="hidden sm:inline">Live</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 text-red-600">
              <WifiOff className="w-4 h-4" />
              <span className="hidden sm:inline">Offline</span>
            </div>
          )}
        </div>
        <CreateProjectForm />
      </div>
      
      {/* Advanced Filter Component */}
      <AdvancedFilter
        onFiltersChange={updateFilters}
        initialFilters={debouncedFilters}
        className="w-full"
      />
    </div>
  );

  // Loading state
  if (projectsLoading || statsLoading || isSwitching) {
    return (
      <AppLayout
        title="Dashboard"
        subtitle="Overview of your projects and tasks"
        actions={actions}
      >
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-muted-foreground">
              {isSwitching ? "Switching organization..." : "Loading dashboard..."}
            </span>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Error state
  if (projectsError) {
    return (
      <AppLayout
        title="Dashboard"
        subtitle="Overview of your projects and tasks"
        actions={actions}
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-2">
            <p className="text-destructive">Error loading dashboard data</p>
            <p className="text-sm text-muted-foreground">{projectsError.message}</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Overview of your projects and tasks"
      actions={actions}
    >
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="card-elevated p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-foreground">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {stat.change}
                  </p>
                </div>
                <div className={`p-3 rounded-lg bg-muted/50 ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Projects Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Projects</h2>
            <p className="text-sm text-muted-foreground">
              {filteredProjects.length} of {projects.length} projects
            </p>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <Card className="card-elevated p-12 text-center">
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
                <BarChart3 className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-foreground">No projects found</h3>
                <p className="text-muted-foreground">
                  {debouncedFilters.search ? "Try adjusting your search terms" : "Get started by creating your first project"}
                </p>
              </div>
              {!debouncedFilters.search && (
                <CreateProjectForm />
              )}
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onClick={() => handleViewProject(project)}
                onEdit={(project) => setEditingProject(project)}
                onDelete={(project) => setDeletingProject(project)}
                onView={handleViewProject}
              />
            ))}
          </div>
        )}
      </div>

      {/* Edit Project Dialog */}
      {editingProject && (
        <EditProjectForm
          project={editingProject}
          open={!!editingProject}
          onOpenChange={(open) => !open && setEditingProject(null)}
        />
      )}

      {/* Delete Project Dialog */}
      {deletingProject && (
        <DeleteProjectDialog
          project={deletingProject}
          open={!!deletingProject}
          onOpenChange={(open) => !open && setDeletingProject(null)}
        />
      )}
    </AppLayout>
  );
}