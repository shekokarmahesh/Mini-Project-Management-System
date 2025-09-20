import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@apollo/client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { UPDATE_TASK, GET_PROJECTS, GET_TASKS } from "@/lib/graphql/queries";
import { useOrganization } from "@/contexts/organization-context";
import { Task } from "@/types";
import { toast } from "sonner";

const editTaskSchema = z.object({
  title: z.string().min(1, "Task title is required").max(200, "Title must be less than 200 characters"),
  description: z.string().optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
  assigneeEmail: z.string().email("Invalid email address").optional().or(z.literal("")),
  dueDate: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
});

type EditTaskFormData = z.infer<typeof editTaskSchema>;

interface EditTaskFormProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskUpdated?: () => void;
}

export function EditTaskForm({ task, open, onOpenChange, onTaskUpdated }: EditTaskFormProps) {
  const { currentOrg } = useOrganization();

  // Fetch projects for the select dropdown
  const { data: projectsData } = useQuery(GET_PROJECTS, {
    variables: { organizationSlug: currentOrg?.slug },
    skip: !currentOrg,
  });

  const projects = projectsData?.allProjects || [];

  const [updateTask, { loading }] = useMutation(UPDATE_TASK, {
    refetchQueries: [
      { query: GET_PROJECTS, variables: { organizationSlug: currentOrg?.slug } },
    ],
    update: (cache, { data }) => {
      if (data?.updateTask?.success && data?.updateTask?.task) {
        // Update the GET_TASKS cache for the specific project
        const projectId = data.updateTask.task.project.id;
        try {
          const existingTasks = cache.readQuery({
            query: GET_TASKS,
            variables: { projectId },
          });
          
          if (existingTasks) {
            const updatedTasks = existingTasks.allTasks.map((t: Task) => 
              t.id === data.updateTask.task.id ? data.updateTask.task : t
            );
            cache.writeQuery({
              query: GET_TASKS,
              variables: { projectId },
              data: {
                allTasks: updatedTasks,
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
      if (data.updateTask.success) {
        toast.success("Task updated successfully!");
        onOpenChange(false);
        form.reset();
        if (onTaskUpdated) {
          onTaskUpdated();
        }
      } else {
        toast.error("Failed to update task");
        console.error("Update task errors:", data.updateTask.errors);
      }
    },
    onError: (error) => {
      toast.error("Failed to update task");
      console.error("Update task error:", error);
    },
  });

  const form = useForm<EditTaskFormData>({
    resolver: zodResolver(editTaskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "TODO",
      assigneeEmail: "",
      dueDate: "",
      priority: "medium",
    },
  });

  // Update form when task changes
  useEffect(() => {
    if (task) {
      form.reset({
        title: task.title || "",
        description: task.description || "",
        status: task.status as "TODO" | "IN_PROGRESS" | "DONE",
        assigneeEmail: task.assigneeEmail || "",
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : "",
        priority: (task.priority as "low" | "medium" | "high" | "urgent") || "medium",
      });
    }
  }, [task, form]);

  const onSubmit = async (data: EditTaskFormData) => {
    if (!task) return;
    
    try {
      await updateTask({
        variables: {
          id: task.id,
          title: data.title,
          description: data.description || "",
          status: data.status,
          assigneeEmail: data.assigneeEmail || null,
          dueDate: data.dueDate || null,
        },
      });
    } catch (error) {
      console.error("Error updating task:", error);
    }
  };

  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                  <Select onValueChange={field.onChange} value={field.value}>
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

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Update Task
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
