import { useState, useEffect } from "react";
import { Plus, Filter, Users, Loader2, ArrowLeft, BarChart3, Wifi, WifiOff } from "lucide-react";
import { useQuery } from "@apollo/client";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AppLayout } from "@/components/layout/app-layout";
import { TaskBoard as TaskBoardComponent } from "@/components/task/task-board";
import { CreateTaskForm } from "@/components/forms/create-task-form";
import { EditTaskForm } from "@/components/forms/edit-task-form";
import { DeleteTaskDialog } from "@/components/forms/delete-task-dialog";
import { TaskCommentsDialog } from "@/components/forms/task-comments-dialog";
import { TaskDetailsDialog } from "@/components/forms/task-details-dialog";
import { AdvancedFilter, FilterCriteria } from "@/components/ui/advanced-filter";
import { GET_TASKS, GET_PROJECTS } from "@/lib/graphql/queries";
import { useOrganization } from "@/contexts/organization-context";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useAdvancedFilters } from "@/hooks/useAdvancedFilters";
import { convertFiltersToGraphQLVariables } from "@/lib/filter-utils";
import { Task, TaskStatus, Project } from "@/types";

export default function TaskBoard() {
  const { currentOrg, isSwitching } = useOrganization();
  const [searchParams] = useSearchParams();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [columnTaskCreation, setColumnTaskCreation] = useState<{
    status: TaskStatus;
    projectId: string;
  } | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [commentingTask, setCommentingTask] = useState<Task | null>(null);
  const [viewingTaskDetails, setViewingTaskDetails] = useState<Task | null>(null);

  // Advanced filters
  const { debouncedFilters, updateFilters, clearFilters, activeFiltersCount } = useAdvancedFilters({
    persistKey: `taskboard-filters-${currentOrg?.slug}`,
  });

  // Fetch projects
  const { data: projectsData, loading: projectsLoading, error: projectsError } = useQuery(GET_PROJECTS, {
    variables: { organizationSlug: currentOrg?.slug },
    skip: !currentOrg || isSwitching,
    fetchPolicy: 'cache-and-network',
  });

  // Fetch tasks for selected project with filters
  const filterVariables = convertFiltersToGraphQLVariables(debouncedFilters);
  const { data: tasksData, loading: tasksLoading, error: tasksError, refetch } = useQuery(GET_TASKS, {
    variables: { 
      projectId: selectedProject?.id,
      ...filterVariables
    },
    skip: !selectedProject || isSwitching,
    fetchPolicy: 'cache-and-network',
  });

  const projects = (projectsData?.allProjects || []).filter(project => project != null);
  const tasks = (tasksData?.allTasks || []).filter(task => task != null);

  // WebSocket for real-time updates
  const { isConnected, connectionError } = useWebSocket({
    onTaskUpdate: (data) => {
      console.log('Task updated via WebSocket:', data);
      // Refetch tasks to get the latest data
      if (selectedProject?.id === data.project.id) {
        refetch();
      }
    },
    onTaskCreated: (data) => {
      console.log('Task created via WebSocket:', data);
      // Refetch tasks to get the latest data
      if (selectedProject?.id === data.project.id) {
        refetch();
      }
    },
    onTaskDeleted: (data) => {
      console.log('Task deleted via WebSocket:', data);
      // Refetch tasks to get the latest data
      if (selectedProject?.id === data.project.id) {
        refetch();
      }
    },
    onTaskMoved: (data) => {
      console.log('Task moved via WebSocket:', data);
      // Refetch tasks to get the latest data
      if (selectedProject?.id === data.project.id) {
        refetch();
      }
    },
  });

  // Handle URL parameter for project selection
  useEffect(() => {
    const projectId = searchParams.get('project');
    if (projectId && projects.length > 0 && !selectedProject) {
      const project = projects.find(p => p.id === projectId);
      if (project) {
        setSelectedProject(project);
      }
    }
  }, [projects, searchParams, selectedProject]);

  // Tasks are already filtered by the GraphQL query with advanced filters
  const filteredTasks = tasks;

  const handleTaskClick = (task: Task) => {
    console.log("Open task details:", task.id);
    // In a real app, this would open a task details modal
  };

  const handleProjectSelect = (project: Project) => {
    setSelectedProject(project);
  };

  const handleBackToProjects = () => {
    setSelectedProject(null);
  };


  const handleColumnTaskCreation = (status: TaskStatus, projectId?: string) => {
    if (projectId && selectedProject) {
      setColumnTaskCreation({ status, projectId });
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
  };

  const handleDeleteTask = (task: Task) => {
    setDeletingTask(task);
  };

  const handleCommentTask = (task: Task) => {
    setCommentingTask(task);
  };

  const handleTaskDetails = (task: Task) => {
    setViewingTaskDetails(task);
  };

  const actions = selectedProject ? (
    <div className="flex flex-col gap-3">
      {/* Top row with filters and main actions */}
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
        
        <Button variant="outline" onClick={handleBackToProjects} className="hidden md:flex">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Projects
        </Button>
        
        <CreateTaskForm 
          defaultStatus="TODO"
          defaultProjectId={selectedProject.id}
          onTaskCreated={refetch}
          trigger={
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0">
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          }
        />
      </div>
      
      {/* Advanced Filter Component */}
      <AdvancedFilter
        onFiltersChange={updateFilters}
        initialFilters={debouncedFilters}
        className="w-full"
      />
    </div>
  ) : (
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
      <div className="text-sm text-muted-foreground">
        Select a project to view its tasks
      </div>
    </div>
  );

  // Loading state for projects
  if (projectsLoading || isSwitching) {
    return (
      <AppLayout
        title="Task Board"
        subtitle="Select a project to view its tasks"
        actions={actions}
      >
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-muted-foreground">
              {isSwitching ? "Switching organization..." : "Loading projects..."}
            </span>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Error state for projects
  if (projectsError) {
    return (
      <AppLayout
        title="Task Board"
        subtitle="Error loading projects"
        actions={actions}
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-2">
            <p className="text-destructive">Error loading projects</p>
            <p className="text-sm text-muted-foreground">{projectsError.message}</p>
            <Button onClick={() => window.location.reload()} variant="outline">
              Reload Page
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Loading state for tasks
  if (selectedProject && tasksLoading) {
    return (
      <AppLayout
        title={`Task Board - ${selectedProject.name}`}
        subtitle="Manage and track your team's tasks"
        actions={actions}
      >
        <div className="flex items-center justify-center h-64">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-muted-foreground">Loading tasks...</span>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Error state for tasks
  if (selectedProject && tasksError) {
    return (
      <AppLayout
        title={`Task Board - ${selectedProject.name}`}
        subtitle="Error loading tasks"
        actions={actions}
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-2">
            <p className="text-destructive">Error loading tasks</p>
            <p className="text-sm text-muted-foreground">{tasksError.message}</p>
            <Button onClick={() => refetch()} variant="outline">
              Try Again
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Show project selection if no project is selected
  if (!selectedProject) {
    // If no organization is loaded, show a message
    if (!currentOrg) {
      return (
        <AppLayout
          title="Task Board"
          subtitle="Loading organization..."
          actions={<div className="text-sm text-muted-foreground">Loading...</div>}
        >
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center space-x-2">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-muted-foreground">Loading organization...</span>
            </div>
          </div>
        </AppLayout>
      );
    }
    return (
      <AppLayout
        title="Task Board"
        subtitle="Select a project to view its tasks"
        actions={actions}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-foreground">Available Projects</h2>
              <p className="text-sm text-muted-foreground">
                Choose a project to view and manage its tasks
              </p>
            </div>
          </div>

          {/* Projects Grid */}
          {projects.length === 0 ? (
            <Card className="card-elevated p-12 text-center">
              <div className="space-y-4">
                <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
                  <BarChart3 className="w-8 h-8 text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground">No projects found</h3>
                  <p className="text-muted-foreground">
                    Create a project first to manage tasks
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <Card
                  key={project.id}
                  className="bg-white border border-gray-200 rounded-lg p-6 space-y-4 cursor-pointer hover:shadow-md hover:border-gray-300 transition-all duration-200"
                  onClick={() => handleProjectSelect(project)}
                >
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg text-gray-800 truncate">
                      {project.name}
                    </h3>
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {project.description || "No description available"}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="text-sm text-gray-600">
                      Status: <span className="font-semibold text-gray-800">{project.status}</span>
                    </div>
                    <span className="text-blue-600 text-sm font-medium hover:text-blue-700 cursor-pointer">
                      View Tasks →
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </AppLayout>
    );
  }

  // Show task board for selected project
  return (
    <AppLayout
      title={`Task Board - ${selectedProject.name}`}
      subtitle="Manage and track your team's tasks"
      actions={actions}
    >
      <div className="space-y-6">
        {/* Task Board */}
        <TaskBoardComponent
          tasks={filteredTasks}
          projectId={selectedProject.id}
          onTaskClick={handleTaskClick}
          onCreateTask={handleColumnTaskCreation}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
          onCommentTask={handleCommentTask}
          onTaskDetails={handleTaskDetails}
        />

        {/* Column-specific Task Creation Dialog */}
        <CreateTaskForm
          defaultProjectId={columnTaskCreation?.projectId}
          defaultStatus={columnTaskCreation?.status}
          open={!!columnTaskCreation}
          onOpenChange={(open) => {
            if (!open) {
              setColumnTaskCreation(null);
            }
          }}
          onTaskCreated={() => {
            refetch();
            setColumnTaskCreation(null);
          }}
        />

        {/* Edit Task Dialog */}
        <EditTaskForm
          task={editingTask}
          open={!!editingTask}
          onOpenChange={(open) => {
            if (!open) {
              setEditingTask(null);
            }
          }}
          onTaskUpdated={() => {
            refetch();
            setEditingTask(null);
          }}
        />

        {/* Delete Task Dialog */}
        <DeleteTaskDialog
          task={deletingTask}
          open={!!deletingTask}
          onOpenChange={(open) => {
            if (!open) {
              setDeletingTask(null);
            }
          }}
          onTaskDeleted={() => {
            refetch();
            setDeletingTask(null);
          }}
        />

        {/* Task Comments Dialog */}
        <TaskCommentsDialog
          task={commentingTask}
          open={!!commentingTask}
          onOpenChange={(open) => {
            if (!open) {
              setCommentingTask(null);
            }
          }}
        />

        {/* Task Details Dialog */}
        <TaskDetailsDialog
          task={viewingTaskDetails}
          open={!!viewingTaskDetails}
          onOpenChange={(open) => {
            if (!open) {
              setViewingTaskDetails(null);
            }
          }}
          onEdit={handleEditTask}
          onDelete={handleDeleteTask}
        />
      </div>
    </AppLayout>
  );
}