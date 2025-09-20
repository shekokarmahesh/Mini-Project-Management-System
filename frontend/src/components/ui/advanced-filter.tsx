import { useState } from "react";
import { Search, Filter, X, Calendar, User, Tag, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export interface FilterCriteria {
  search?: string;
  status?: string[];
  assignee?: string[];
  priority?: string[];
  dueDateFrom?: Date;
  dueDateTo?: Date;
  createdDateFrom?: Date;
  createdDateTo?: Date;
  tags?: string[];
}

interface AdvancedFilterProps {
  onFiltersChange: (filters: FilterCriteria) => void;
  initialFilters?: FilterCriteria;
  className?: string;
}

const STATUS_OPTIONS = [
  { value: "TODO", label: "To Do", color: "bg-gray-100 text-gray-800" },
  { value: "IN_PROGRESS", label: "In Progress", color: "bg-blue-100 text-blue-800" },
  { value: "DONE", label: "Done", color: "bg-green-100 text-green-800" },
];

const PRIORITY_OPTIONS = [
  { value: "low", label: "Low", color: "bg-gray-100 text-gray-800" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800" },
  { value: "high", label: "High", color: "bg-red-100 text-red-800" },
];

export function AdvancedFilter({ onFiltersChange, initialFilters, className }: AdvancedFilterProps) {
  const [filters, setFilters] = useState<FilterCriteria>(
    initialFilters || {
      search: "",
      status: [],
      assignee: [],
      priority: [],
      dueDateFrom: undefined,
      dueDateTo: undefined,
      createdDateFrom: undefined,
      createdDateTo: undefined,
      tags: [],
    }
  );

  const [isOpen, setIsOpen] = useState(false);

  const updateFilters = (newFilters: Partial<FilterCriteria>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    onFiltersChange(updatedFilters);
  };

  const clearFilters = () => {
    const clearedFilters: FilterCriteria = {
      search: "",
      status: [],
      assignee: [],
      priority: [],
      dueDateFrom: undefined,
      dueDateTo: undefined,
      createdDateFrom: undefined,
      createdDateTo: undefined,
      tags: [],
    };
    setFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const toggleArrayFilter = (field: keyof FilterCriteria, value: string) => {
    const currentArray = filters[field] as string[];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    updateFilters({ [field]: newArray });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.search) count++;
    if (filters.status && filters.status.length > 0) count++;
    if (filters.assignee && filters.assignee.length > 0) count++;
    if (filters.priority && filters.priority.length > 0) count++;
    if (filters.dueDateFrom || filters.dueDateTo) count++;
    if (filters.createdDateFrom || filters.createdDateTo) count++;
    if (filters.tags && filters.tags.length > 0) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search tasks..."
          value={filters.search}
          onChange={(e) => updateFilters({ search: e.target.value })}
          className="pl-10 w-64"
        />
      </div>

      {/* Advanced Filter Popover */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="relative">
            <Filter className="w-4 h-4 mr-2" />
            Filters
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 text-xs">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4" align="start">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Advanced Filters</h4>
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear All
              </Button>
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Status</Label>
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((option) => (
                  <Badge
                    key={option.value}
                    variant={filters.status?.includes(option.value) ? "default" : "outline"}
                    className={cn(
                      "cursor-pointer transition-colors",
                      filters.status?.includes(option.value) && option.color
                    )}
                    onClick={() => toggleArrayFilter("status", option.value)}
                  >
                    {option.label}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Priority Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Priority</Label>
              <div className="flex flex-wrap gap-2">
                {PRIORITY_OPTIONS.map((option) => (
                  <Badge
                    key={option.value}
                    variant={filters.priority?.includes(option.value) ? "default" : "outline"}
                    className={cn(
                      "cursor-pointer transition-colors",
                      filters.priority?.includes(option.value) && option.color
                    )}
                    onClick={() => toggleArrayFilter("priority", option.value)}
                  >
                    {option.label}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Assignee Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Assignee</Label>
              <Input
                placeholder="Enter email addresses..."
                value={filters.assignee?.join(", ") || ""}
                onChange={(e) => {
                  const emails = e.target.value.split(",").map(email => email.trim()).filter(Boolean);
                  updateFilters({ assignee: emails });
                }}
              />
            </div>

            {/* Due Date Range */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Due Date Range</Label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="flex-1 justify-start">
                      <Calendar className="w-4 h-4 mr-2" />
                      {filters.dueDateFrom ? format(filters.dueDateFrom, "MMM dd") : "From"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={filters.dueDateFrom}
                      onSelect={(date) => updateFilters({ 
                        dueDateFrom: date 
                      })}
                    />
                  </PopoverContent>
                </Popover>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="flex-1 justify-start">
                      <Calendar className="w-4 h-4 mr-2" />
                      {filters.dueDateTo ? format(filters.dueDateTo, "MMM dd") : "To"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={filters.dueDateTo}
                      onSelect={(date) => updateFilters({ 
                        dueDateTo: date 
                      })}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Created Date Range */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Created Date Range</Label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="flex-1 justify-start">
                      <Clock className="w-4 h-4 mr-2" />
                      {filters.createdDateFrom ? format(filters.createdDateFrom, "MMM dd") : "From"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={filters.createdDateFrom}
                      onSelect={(date) => updateFilters({ 
                        createdDateFrom: date 
                      })}
                    />
                  </PopoverContent>
                </Popover>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="flex-1 justify-start">
                      <Clock className="w-4 h-4 mr-2" />
                      {filters.createdDateTo ? format(filters.createdDateTo, "MMM dd") : "To"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <CalendarComponent
                      mode="single"
                      selected={filters.createdDateTo}
                      onSelect={(date) => updateFilters({ 
                        createdDateTo: date 
                      })}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Tags Filter */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Tags</Label>
              <Input
                placeholder="Enter tags (comma separated)..."
                value={filters.tags?.join(", ") || ""}
                onChange={(e) => {
                  const tags = e.target.value.split(",").map(tag => tag.trim()).filter(Boolean);
                  updateFilters({ tags });
                }}
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Filter Chips */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-1">
          {filters.status?.map((status) => (
            <Badge key={status} variant="secondary" className="text-xs">
              Status: {STATUS_OPTIONS.find(s => s.value === status)?.label}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => toggleArrayFilter("status", status)}
              />
            </Badge>
          ))}
          {filters.priority?.map((priority) => (
            <Badge key={priority} variant="secondary" className="text-xs">
              Priority: {PRIORITY_OPTIONS.find(p => p.value === priority)?.label}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => toggleArrayFilter("priority", priority)}
              />
            </Badge>
          ))}
          {filters.assignee?.map((email) => (
            <Badge key={email} variant="secondary" className="text-xs">
              Assignee: {email}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => toggleArrayFilter("assignee", email)}
              />
            </Badge>
          ))}
          {(filters.dueDateFrom || filters.dueDateTo) && (
            <Badge variant="secondary" className="text-xs">
              Due: {filters.dueDateFrom ? format(filters.dueDateFrom, "MMM dd") : "..."} - {filters.dueDateTo ? format(filters.dueDateTo, "MMM dd") : "..."}
              <X 
                className="w-3 h-3 ml-1 cursor-pointer" 
                onClick={() => updateFilters({ dueDateFrom: undefined, dueDateTo: undefined })}
              />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
