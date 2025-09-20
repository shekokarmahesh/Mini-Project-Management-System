import { useState } from "react";
import { Plus, Filter, Search, Loader2 } from "lucide-react";
import { useQuery } from "@apollo/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppLayout } from "@/components/layout/app-layout";
import { ProjectCard } from "@/components/project/project-card";
import { CreateProjectForm } from "@/components/forms/create-project-form";
import { EditProjectForm } from "@/components/forms/edit-project-form";
import { DeleteProjectDialog } from "@/components/forms/delete-project-dialog";
import { GET_PROJECTS } from "@/lib/graphql/queries";
import { useOrganization } from "@/contexts/organization-context";
import { Project } from "@/types";

export default function Projects() {
  const { currentOrg } = useOrganization();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  // Fetch projects
  const { data: projectsData, loading, error, refetch } = useQuery(GET_PROJECTS, {
    variables: { organizationSlug: currentOrg?.slug },
    skip: !currentOrg,
  });

  const projects = (projectsData?.allProjects || []).filter(project => project != null);

  const filteredProjects = projects.filter(project =>
    project && project.name && project.description &&
    (project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
     project.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleViewProject = (project: Project) => {
    // Navigate to task board with project pre-selected
    navigate(`/tasks?project=${project.id}`);
  };

  const actions = (
    <div className="flex items-center gap-3">
      <Button variant="outline" size="sm">
        <Filter className="w-4 h-4 mr-2" />
        Filter
      </Button>
      <CreateProjectForm />
    </div>
  );

  // Loading state
  if (loading) {
    return (
      <AppLayout
        title="Projects"
        subtitle="Loading projects..."
        actions={actions}
        onSearch={setSearchQuery}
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
        onSearch={setSearchQuery}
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
      onSearch={setSearchQuery}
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