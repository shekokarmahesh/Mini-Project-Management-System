import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { useMutation } from "@apollo/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { DELETE_PROJECT, GET_PROJECTS } from "@/lib/graphql/queries";
import { useOrganization } from "@/contexts/organization-context";
import { toast } from "sonner";
import { Project } from "@/types";

interface DeleteProjectDialogProps {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteProjectDialog({ project, open, onOpenChange }: DeleteProjectDialogProps) {
  const { currentOrg } = useOrganization();
  const [isDeleting, setIsDeleting] = useState(false);

  const [deleteProject] = useMutation(DELETE_PROJECT, {
    refetchQueries: [
      { query: GET_PROJECTS, variables: { organizationSlug: currentOrg?.slug } }
    ],
    onCompleted: (data) => {
      setIsDeleting(false);
      if (data.deleteProject.success) {
        toast.success("Project deleted successfully!");
        onOpenChange(false);
      } else {
        toast.error("Failed to delete project");
        console.error("Delete project errors:", data.deleteProject.errors);
      }
    },
    onError: (error) => {
      setIsDeleting(false);
      toast.error("Failed to delete project");
      console.error("Delete project error:", error);
    },
  });

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteProject({
        variables: {
          id: project.id,
        },
      });
    } catch (error) {
      setIsDeleting(false);
      console.error("Error deleting project:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="h-5 w-5 text-destructive" />
            Delete Project
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete <strong>"{project.name}"</strong>? 
            This action cannot be undone and will also delete all associated tasks.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <h4 className="font-medium text-destructive mb-2">Warning</h4>
            <p className="text-sm text-destructive/80">
              Deleting this project will permanently remove:
            </p>
            <ul className="text-sm text-destructive/80 mt-2 ml-4 list-disc">
              <li>All tasks associated with this project</li>
              <li>All comments on those tasks</li>
              <li>All project data and settings</li>
            </ul>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4 mr-2" />
            )}
            {isDeleting ? "Deleting..." : "Delete Project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
