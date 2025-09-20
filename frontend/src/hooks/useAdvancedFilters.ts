import { useState, useEffect, useCallback } from 'react';
import { FilterCriteria } from '@/components/ui/advanced-filter';

interface UseAdvancedFiltersOptions {
  onFiltersChange?: (filters: FilterCriteria) => void;
  debounceMs?: number;
  persistKey?: string;
}

export function useAdvancedFilters({
  onFiltersChange,
  debounceMs = 300,
  persistKey
}: UseAdvancedFiltersOptions = {}) {
  const [filters, setFilters] = useState<FilterCriteria>(() => {
    if (persistKey) {
      const saved = localStorage.getItem(persistKey);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // Invalid JSON, use default
        }
      }
    }
    return {
      search: "",
      status: [],
      assignee: [],
      priority: [],
      dueDateRange: {},
      createdDateRange: {},
      tags: [],
    };
  });

  const [debouncedFilters, setDebouncedFilters] = useState<FilterCriteria>(filters);

  // Debounce search and other filters
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [filters, debounceMs]);

  // Persist filters to localStorage
  useEffect(() => {
    if (persistKey) {
      localStorage.setItem(persistKey, JSON.stringify(filters));
    }
  }, [filters, persistKey]);

  // Call onFiltersChange when debounced filters change
  useEffect(() => {
    onFiltersChange?.(debouncedFilters);
  }, [debouncedFilters, onFiltersChange]);

  const updateFilters = useCallback((newFilters: Partial<FilterCriteria>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const clearFilters = useCallback(() => {
    const clearedFilters: FilterCriteria = {
      search: "",
      status: [],
      assignee: [],
      priority: [],
      dueDateRange: {},
      createdDateRange: {},
      tags: [],
    };
    setFilters(clearedFilters);
  }, []);

  const getActiveFiltersCount = useCallback(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.status.length > 0) count++;
    if (filters.assignee.length > 0) count++;
    if (filters.priority.length > 0) count++;
    if (filters.dueDateRange.from || filters.dueDateRange.to) count++;
    if (filters.createdDateRange.from || filters.createdDateRange.to) count++;
    if (filters.tags.length > 0) count++;
    return count;
  }, [filters]);

  return {
    filters,
    debouncedFilters,
    updateFilters,
    clearFilters,
    activeFiltersCount: getActiveFiltersCount(),
  };
}
