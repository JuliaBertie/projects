import { createMocks } from 'node-mocks-http';
import handler from '@/pages/api/projects/index';
import projectHandler from '@/pages/api/projects/[id]';

describe('/api/projects', () => {
  describe('GET /api/projects', () => {
    it('should return projects list', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: {},
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data.data).toHaveLength(3);
      expect(data.data.pagination.total).toBe(3);
    });

    it('should filter by status', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: { status: 'live' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data.data).toHaveLength(1);
      expect(data.data.data[0].status).toBe('live');
    });

    it('should filter by search query', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: { search: 'DeFi' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data.data).toHaveLength(1);
      expect(data.data.data[0].name).toContain('DeFi');
    });

    it('should handle pagination', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: { page: '1', limit: '2' },
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data.data).toHaveLength(2);
      expect(data.data.pagination.page).toBe(1);
      expect(data.data.pagination.limit).toBe(2);
      expect(data.data.pagination.totalPages).toBe(2);
    });

    it('should handle invalid method', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        query: {},
      });

      await handler(req, res);

      expect(res._getStatusCode()).toBe(405);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Method not allowed');
    });
  });

  describe('GET /api/projects/[id]', () => {
    it('should return specific project', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: { id: '1' },
      });

      await projectHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data.id).toBe('1');
      expect(data.data.name).toBe('DeFi Protocol');
    });

    it('should return 404 for non-existent project', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: { id: '999' },
      });

      await projectHandler(req, res);

      expect(res._getStatusCode()).toBe(404);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Project not found');
    });

    it('should return 400 for missing project ID', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: {},
      });

      await projectHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Project ID is required');
    });

    it('should handle invalid method', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        query: { id: '1' },
      });

      await projectHandler(req, res);

      expect(res._getStatusCode()).toBe(405);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Method not allowed');
    });
  });
});
