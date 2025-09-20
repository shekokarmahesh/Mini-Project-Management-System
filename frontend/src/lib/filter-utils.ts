import { FilterCriteria } from '@/components/ui/advanced-filter';

export interface GraphQLFilterVariables {
  search?: string;
  status?: string[];
  assigneeEmail?: string[];
  priority?: string[];
  dueDateFrom?: string;
  dueDateTo?: string;
  createdDateFrom?: string;
  createdDateTo?: string;
  tags?: string[];
}

export function convertFiltersToGraphQLVariables(filters: FilterCriteria): GraphQLFilterVariables {
  const variables: GraphQLFilterVariables = {};

  // Search
  if (filters.search?.trim()) {
    variables.search = filters.search.trim();
  }

  // Status
  if (filters.status && filters.status.length > 0) {
    variables.status = filters.status;
  }

  // Assignee
  if (filters.assignee && filters.assignee.length > 0) {
    variables.assigneeEmail = filters.assignee;
  }

  // Priority
  if (filters.priority && filters.priority.length > 0) {
    variables.priority = filters.priority;
  }

  // Due date range
  if (filters.dueDateRange.from) {
    variables.dueDateFrom = filters.dueDateRange.from.toISOString();
  }
  if (filters.dueDateRange.to) {
    variables.dueDateTo = filters.dueDateRange.to.toISOString();
  }

  // Created date range
  if (filters.createdDateRange.from) {
    variables.createdDateFrom = filters.createdDateRange.from.toISOString();
  }
  if (filters.createdDateRange.to) {
    variables.createdDateTo = filters.createdDateRange.to.toISOString();
  }

  // Tags
  if (filters.tags && filters.tags.length > 0) {
    variables.tags = filters.tags;
  }

  return variables;
}

export function hasActiveFilters(filters: FilterCriteria): boolean {
  return !!(
    filters.search?.trim() ||
    filters.status?.length ||
    filters.assignee?.length ||
    filters.priority?.length ||
    filters.dueDateRange.from ||
    filters.dueDateRange.to ||
    filters.createdDateRange.from ||
    filters.createdDateRange.to ||
    filters.tags?.length
  );
}

export function getFilterSummary(filters: FilterCriteria): string[] {
  const summary: string[] = [];

  if (filters.search?.trim()) {
    summary.push(`Search: "${filters.search.trim()}"`);
  }

  if (filters.status?.length) {
    summary.push(`Status: ${filters.status.join(', ')}`);
  }

  if (filters.assignee?.length) {
    summary.push(`Assignee: ${filters.assignee.join(', ')}`);
  }

  if (filters.priority?.length) {
    summary.push(`Priority: ${filters.priority.join(', ')}`);
  }

  if (filters.dueDateRange.from || filters.dueDateRange.to) {
    const from = filters.dueDateRange.from?.toLocaleDateString() || '...';
    const to = filters.dueDateRange.to?.toLocaleDateString() || '...';
    summary.push(`Due Date: ${from} - ${to}`);
  }

  if (filters.createdDateRange.from || filters.createdDateRange.to) {
    const from = filters.createdDateRange.from?.toLocaleDateString() || '...';
    const to = filters.createdDateRange.to?.toLocaleDateString() || '...';
    summary.push(`Created: ${from} - ${to}`);
  }

  if (filters.tags?.length) {
    summary.push(`Tags: ${filters.tags.join(', ')}`);
  }

  return summary;
}
