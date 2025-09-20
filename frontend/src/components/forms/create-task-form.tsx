import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CREATE_TASK, GET_TASKS, GET_PROJECTS } from "@/lib/graphql/queries";
import { useOrganization } from "@/contexts/organization-context";
import { toast } from "sonner";

const createTaskSchema = z.object({
  title: z.string().min(1, "Task title is required").max(200, "Title must be less than 200 characters"),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]).default("TODO"),
  assigneeEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
  dueDate: z.string().optional(),
  projectId: z.string().min(1, "Project is required"),
});

type CreateTaskFormData = z.infer<typeof createTaskSchema>;

interface CreateTaskFormProps {
  trigger?: React.ReactNode;
  defaultProjectId?: string;
  defaultStatus?: "TODO" | "IN_PROGRESS" | "DONE";
  onTaskCreated?: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CreateTaskForm({ trigger, defaultProjectId, defaultStatus, onTaskCreated, open: externalOpen, onOpenChange }: CreateTaskFormProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;
  const { currentOrg } = useOrganization();

  // Fetch projects for the select dropdown
  const { data: projectsData } = useQuery(GET_PROJECTS, {
    variables: { organizationSlug: currentOrg?.slug },
    skip: !currentOrg,
  });

  const projects = projectsData?.allProjects || [];

  const [createTask, { loading }] = useMutation(CREATE_TASK, {
    refetchQueries: [
      { query: GET_PROJECTS, variables: { organizationSlug: currentOrg?.slug } },
    ],
    update: (cache, { data }) => {
      if (data?.createTask?.success && data?.createTask?.task) {
        // Update the GET_TASKS cache for the specific project
        const projectId = data.createTask.task.project.id;
        try {
          const existingTasks = cache.readQuery({
            query: GET_TASKS,
            variables: { projectId },
          });
          
          if (existingTasks) {
            cache.writeQuery({
              query: GET_TASKS,
              variables: { projectId },
              data: {
                allTasks: [...existingTasks.allTasks, data.createTask.task],
              },
            });
          }
        } catch (error) {
          // Cache might not exist yet, that's okay
          console.log("Cache update skipped:", error);
        }
      }
    },
    onCompleted: (data) => {
      if (data.createTask.success) {
        toast.success("Task created successfully!");
        setOpen(false);
        form.reset();
        // Call the callback to refresh the task board
        if (onTaskCreated) {
          onTaskCreated();
        }
      } else {
        toast.error("Failed to create task");
        console.error("Create task errors:", data.createTask.errors);
      }
    },
    onError: (error) => {
      toast.error("Failed to create task");
      console.error("Create task error:", error);
    },
  });

  const form = useForm<CreateTaskFormData>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: defaultStatus || "TODO",
      assigneeEmail: "",
      dueDate: "",
      projectId: defaultProjectId || "",
    },
  });

  const onSubmit = async (data: CreateTaskFormData) => {
    try {
      await createTask({
        variables: {
          projectId: data.projectId,
          title: data.title,
          description: data.description || "",
          status: data.status,
          assigneeEmail: data.assigneeEmail || null,
          dueDate: data.dueDate || null,
        },
      });
    } catch (error) {
      console.error("Error creating task:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && (
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Task</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="projectId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Project</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select project" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {projects.map((project: any) => (
                        <SelectItem key={project.id} value={project.id}>
                          {project.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Task Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter task title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Enter task description" 
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="TODO">To Do</SelectItem>
                      <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                      <SelectItem value="DONE">Done</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="assigneeEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assignee Email</FormLabel>
                  <FormControl>
                    <Input 
                      type="email"
                      placeholder="Enter assignee email" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dueDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Due Date</FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Create Task
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
