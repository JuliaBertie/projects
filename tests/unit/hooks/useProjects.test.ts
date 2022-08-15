import { renderHook, waitFor } from '@testing-library/react';
import { useProjects } from '@/hooks/useProjects';
import { Project } from '@/types';

// Mock fetch
global.fetch = jest.fn();

// Mock project data
const mockProjects: Project[] = [
  {
    id: '1',
    name: 'Test Project 1',
    symbol: 'TEST1',
    description: 'First test project',
    website: 'https://test1.com',
    whitepaper: 'https://test1.com/whitepaper.pdf',
    logo: '/images/test1.png',
    team: [],
    tokenomics: {
      totalSupply: '1000000',
      publicSale: 50,
      team: 20,
      advisors: 10,
      marketing: 10,
      liquidity: 5,
      treasury: 5,
      vestingSchedule: {
        team: [],
        advisors: [],
        marketing: [],
        treasury: [],
      },
    },
    status: 'live',
    launchDate: new Date('2023-01-01'),
    endDate: new Date('2023-01-08'),
    totalSupply: '1000000',
    pricePerToken: '0.1',
    minContribution: '0.1',
    maxContribution: '10',
    softCap: '50000',
    hardCap: '200000',
    raisedAmount: '100000',
    participants: 100,
    contractAddress: '0x1234567890123456789012345678901234567890',
    createdAt: new Date('2022-12-01'),
    updatedAt: new Date('2023-01-01'),
  },
  {
    id: '2',
    name: 'Test Project 2',
    symbol: 'TEST2',
    description: 'Second test project',
    website: 'https://test2.com',
    whitepaper: 'https://test2.com/whitepaper.pdf',
    logo: '/images/test2.png',
    team: [],
    tokenomics: {
      totalSupply: '2000000',
      publicSale: 40,
      team: 25,
      advisors: 10,
      marketing: 15,
      liquidity: 5,
      treasury: 5,
      vestingSchedule: {
        team: [],
        advisors: [],
        marketing: [],
        treasury: [],
      },
    },
    status: 'upcoming',
    launchDate: new Date('2023-02-01'),
    endDate: new Date('2023-02-08'),
    totalSupply: '2000000',
    pricePerToken: '0.05',
    minContribution: '0.05',
    maxContribution: '5',
    softCap: '100000',
    hardCap: '500000',
    raisedAmount: '0',
    participants: 0,
    contractAddress: '0x2345678901234567890123456789012345678901',
    createdAt: new Date('2022-12-15'),
    updatedAt: new Date('2022-12-15'),
  },
];

const mockApiResponse = {
  success: true,
  data: {
    data: mockProjects,
    pagination: {
      page: 1,
      limit: 10,
      total: 2,
      totalPages: 1,
    },
  },
};

describe('useProjects', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  it('should fetch projects successfully', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      json: async () => mockApiResponse,
    });

    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.projects).toEqual(mockProjects);
    expect(result.current.error).toBeNull();
    expect(result.current.totalPages).toBe(1);
    expect(result.current.currentPage).toBe(1);
    expect(result.current.hasMore).toBe(false);
  });

  it('should handle API errors', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      json: async () => ({
        success: false,
        error: 'API Error',
      }),
    });

    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.projects).toEqual([]);
    expect(result.current.error).toBe('API Error');
  });

  it('should handle network errors', async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network Error'));

    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.projects).toEqual([]);
    expect(result.current.error).toBe('Network Error');
  });

  it('should apply status filter', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      json: async () => ({
        ...mockApiResponse,
        data: {
          ...mockApiResponse.data,
          data: mockProjects.filter(p => p.status === 'live'),
        },
      }),
    });

    const { result } = renderHook(() => useProjects({ status: 'live' }));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(fetch).toHaveBeenCalledWith('/api/projects?page=1&limit=10&status=live');
    expect(result.current.projects).toHaveLength(1);
    expect(result.current.projects[0].status).toBe('live');
  });

  it('should apply search filter', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      json: async () => ({
        ...mockApiResponse,
        data: {
          ...mockApiResponse.data,
          data: mockProjects.filter(p => p.name.includes('Test Project 1')),
        },
      }),
    });

    const { result } = renderHook(() => useProjects({ search: 'Test Project 1' }));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(fetch).toHaveBeenCalledWith('/api/projects?page=1&limit=10&search=Test Project 1');
    expect(result.current.projects).toHaveLength(1);
    expect(result.current.projects[0].name).toBe('Test Project 1');
  });

  it('should load more projects', async () => {
    const firstPageResponse = {
      ...mockApiResponse,
      data: {
        ...mockApiResponse.data,
        data: [mockProjects[0]],
        pagination: {
          page: 1,
          limit: 1,
          total: 2,
          totalPages: 2,
        },
      },
    };

    const secondPageResponse = {
      ...mockApiResponse,
      data: {
        ...mockApiResponse.data,
        data: [mockProjects[1]],
        pagination: {
          page: 2,
          limit: 1,
          total: 2,
          totalPages: 2,
        },
      },
    };

    (fetch as jest.Mock)
      .mockResolvedValueOnce({ json: async () => firstPageResponse })
      .mockResolvedValueOnce({ json: async () => secondPageResponse });

    const { result } = renderHook(() => useProjects({ limit: 1 }));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.projects).toHaveLength(1);
    expect(result.current.hasMore).toBe(true);

    result.current.loadMore();

    await waitFor(() => {
      expect(result.current.projects).toHaveLength(2);
    });

    expect(result.current.hasMore).toBe(false);
  });

  it('should refetch projects', async () => {
    (fetch as jest.Mock).mockResolvedValue({
      json: async () => mockApiResponse,
    });

    const { result } = renderHook(() => useProjects());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(fetch).toHaveBeenCalledTimes(1);

    result.current.refetch();

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(2);
    });
  });
});
