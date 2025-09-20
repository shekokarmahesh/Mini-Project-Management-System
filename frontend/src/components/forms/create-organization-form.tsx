import { useState } from "react";
import { useMutation } from "@apollo/client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { CREATE_ORGANIZATION, GET_ORGANIZATIONS } from "@/lib/graphql/queries";
import { toast } from "sonner";
import { useOrganization } from "@/contexts/organization-context";

const createOrganizationSchema = z.object({
  name: z.string().min(1, "Organization name is required").max(100, "Name must be less than 100 characters"),
  contactEmail: z.string().email("Please enter a valid email address"),
  slug: z.string()
    .min(1, "Slug is required")
    .max(50, "Slug must be less than 50 characters")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
    .optional()
    .or(z.literal("")),
});

type CreateOrganizationFormData = z.infer<typeof createOrganizationSchema>;

interface CreateOrganizationFormProps {
  trigger?: React.ReactNode;
  onOrganizationCreated?: () => void;
}

export function CreateOrganizationForm({ trigger, onOrganizationCreated }: CreateOrganizationFormProps) {
  const [open, setOpen] = useState(false);
  const { setCurrentOrg } = useOrganization();

  // Debug logging
  console.log("CreateOrganizationForm render - open:", open);

  const form = useForm<CreateOrganizationFormData>({
    resolver: zodResolver(createOrganizationSchema),
    defaultValues: {
      name: "",
      contactEmail: "",
      slug: "",
    },
  });

  const [createOrganization, { loading }] = useMutation(CREATE_ORGANIZATION, {
    refetchQueries: [{ query: GET_ORGANIZATIONS }],
    onCompleted: (data) => {
      if (data.createOrganization.organization) {
        toast.success("Organization created successfully!");
        form.reset();
        setOpen(false);
        
        // Switch to the newly created organization
        setCurrentOrg(data.createOrganization.organization.slug);
        
        if (onOrganizationCreated) {
          onOrganizationCreated();
        }
      } else {
        toast.error("Failed to create organization");
      }
    },
    onError: (error) => {
      console.error("Create organization error:", error);
      toast.error("Failed to create organization");
    },
  });

  const onSubmit = async (data: CreateOrganizationFormData) => {
    try {
      await createOrganization({
        variables: {
          name: data.name,
          contactEmail: data.contactEmail,
          slug: data.slug || undefined, // Send undefined if empty string
        },
      });
    } catch (error) {
      console.error("Error creating organization:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && (
        <DialogTrigger asChild>
          <div onClick={() => {
            console.log("Create organization trigger clicked");
            setOpen(true);
          }}>
            {trigger}
          </div>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Organization</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter organization name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Organization Slug (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter custom slug (e.g., my-org)"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                  <p className="text-xs text-muted-foreground">
                    Leave empty to auto-generate from name. Only lowercase letters, numbers, and hyphens allowed.
                  </p>
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="contactEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Enter contact email"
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
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Organization
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
