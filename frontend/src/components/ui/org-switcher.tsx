import { useState } from "react";
import { Check, ChevronsUpDown, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useOrganization } from "@/contexts/organization-context";
import { CreateOrganizationForm } from "@/components/forms/create-organization-form";

export function OrgSwitcher() {
  const [open, setOpen] = useState(false);
  const { currentOrg, organizations, setCurrentOrg, loading } = useOrganization();

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          role="combobox"
          aria-expanded={open}
          aria-label="Select organization"
          className="w-full justify-between px-2 h-10 hover:bg-sidebar-accent/50"
          disabled={loading}
        >
          <div className="flex items-center gap-2 min-w-0">
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin text-sidebar-foreground/60" />
            ) : (
              <Avatar className="w-6 h-6">
                <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                  {currentOrg?.name?.slice(0, 2).toUpperCase() || "PM"}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="flex flex-col text-left min-w-0">
              <span className="text-sm font-medium text-sidebar-foreground truncate">
                {loading ? "Loading..." : currentOrg?.name || "No Organization"}
              </span>
              <span className="text-xs text-sidebar-foreground/60">
                {loading ? "" : "Member"}
              </span>
            </div>
          </div>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Search organizations..." />
          <CommandList>
            <CommandEmpty>
              {loading ? "Loading organizations..." : "No organizations found."}
            </CommandEmpty>
            <CommandGroup heading="Organizations">
              {organizations.map((org) => (
                <CommandItem
                  key={org.id}
                  onSelect={() => {
                    setCurrentOrg(org.slug);
                    setOpen(false);
                  }}
                  className="flex items-center gap-2 px-2 py-2"
                >
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                      {org.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="text-sm font-medium truncate">{org.name}</span>
                    <span className="text-xs text-muted-foreground">Member</span>
                  </div>
                  <Check
                    className={cn(
                      "ml-auto h-4 w-4",
                      currentOrg?.id === org.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup>
              <div className="px-2 py-2">
                <CreateOrganizationForm
                  trigger={
                    <div className="flex items-center gap-2 px-2 py-2 cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-sm">
                      <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center">
                        <Plus className="h-4 w-4" />
                      </div>
                      <span className="text-sm">Create organization</span>
                    </div>
                  }
                  onOrganizationCreated={() => {
                    // Organization will be automatically switched to the new one
                    // and the organizations list will be refetched
                    setOpen(false);
                  }}
                />
              </div>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}