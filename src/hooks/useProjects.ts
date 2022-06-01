import { useState, useEffect, useCallback } from 'react';
import { Project, ApiResponse, PaginatedResponse } from '@/types';

interface UseProjectsOptions {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

interface UseProjectsReturn {
  projects: Project[];
  loading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
  refetch: () => void;
  loadMore: () => void;
  hasMore: boolean;
}

export const useProjects = (options: UseProjectsOptions = {}): UseProjectsReturn => {
  const { page = 1, limit = 10, status, search } = options;
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(page);
  const [hasMore, setHasMore] = useState(true);

  const fetchProjects = useCallback(async (pageNum: number, reset = false) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        limit: limit.toString(),
        ...(status && { status }),
        ...(search && { search }),
      });

      const response = await fetch(`/api/projects?${params}`);
      const data: ApiResponse<PaginatedResponse<Project>> = await response.json();

      if (data.success && data.data) {
        if (reset) {
          setProjects(data.data.data);
        } else {
          setProjects(prev => [...prev, ...data.data!.data]);
        }
        setTotalPages(data.data.pagination.totalPages);
        setCurrentPage(data.data.pagination.page);
        setHasMore(data.data.pagination.page < data.data.pagination.totalPages);
      } else {
        setError(data.error || 'Failed to fetch projects');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [limit, status, search]);

  const refetch = useCallback(() => {
    setCurrentPage(1);
    fetchProjects(1, true);
  }, [fetchProjects]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      fetchProjects(currentPage + 1, false);
    }
  }, [loading, hasMore, currentPage, fetchProjects]);

  useEffect(() => {
    fetchProjects(1, true);
  }, [fetchProjects]);

  return {
    projects,
    loading,
    error,
    totalPages,
    currentPage,
    refetch,
    loadMore,
    hasMore,
  };
};

export const useProject = (projectId: string) => {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProject = useCallback(async () => {
    if (!projectId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/projects/${projectId}`);
      const data: ApiResponse<Project> = await response.json();

      if (data.success && data.data) {
        setProject(data.data);
      } else {
        setError(data.error || 'Failed to fetch project');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  return {
    project,
    loading,
    error,
    refetch: fetchProject,
  };
};
