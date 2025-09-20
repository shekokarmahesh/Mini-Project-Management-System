import { useState } from "react";
import { Plus, Loader2, Wifi, WifiOff } from "lucide-react";
import { useQuery } from "@apollo/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/app-layout";
import { ProjectCard } from "@/components/project/project-card";
import { CreateProjectForm } from "@/components/forms/create-project-form";
import { EditProjectForm } from "@/components/forms/edit-project-form";
import { DeleteProjectDialog } from "@/components/forms/delete-project-dialog";
import { AdvancedFilter, FilterCriteria } from "@/components/ui/advanced-filter";
import { GET_PROJECTS } from "@/lib/graphql/queries";
import { useOrganization } from "@/contexts/organization-context";
import { useAdvancedFilters } from "@/hooks/useAdvancedFilters";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Project } from "@/types";

export default function Projects() {
  const { currentOrg } = useOrganization();
  const navigate = useNavigate();
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  // Advanced filters for projects
  const { debouncedFilters, updateFilters } = useAdvancedFilters({
    persistKey: `projects-filters-${currentOrg?.slug}`,
  });

  // Fetch projects
  const { data: projectsData, loading, error, refetch } = useQuery(GET_PROJECTS, {
    variables: { organizationSlug: currentOrg?.slug },
    skip: !currentOrg,
  });

  // WebSocket for real-time updates
  const { isConnected } = useWebSocket({
    onProjectCreated: (projectData) => {
      console.log('Project created via WebSocket:', projectData);
      // Refetch projects to get the latest data
      refetch();
    },
    onProjectUpdated: (projectData) => {
      console.log('Project updated via WebSocket:', projectData);
      // Refetch projects to get the latest data
      refetch();
    },
    onProjectDeleted: (projectData) => {
      console.log('Project deleted via WebSocket:', projectData);
      // Refetch projects to get the latest data
      refetch();
    },
  });

  const projects = (projectsData?.allProjects || []).filter(project => project != null);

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

  const handleViewProject = (project: Project) => {
    // Navigate to task board with project pre-selected
    navigate(`/tasks?project=${project.id}`);
  };

  const actions = (
    <div className="flex flex-col gap-3">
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
  if (loading) {
    return (
      <AppLayout
        title="Projects"
        subtitle="Loading projects..."
        actions={actions}
      >
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-muted-foreground">Loading projects...</span>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <AppLayout
        title="Projects"
        subtitle="Error loading projects"
        actions={actions}
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-2">
            <p className="text-destructive">Error loading projects</p>
            <p className="text-sm text-muted-foreground">{error.message}</p>
            <Button onClick={() => refetch()} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Projects"
      subtitle={`${filteredProjects.length} active projects`}
      actions={actions}
    >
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