import { createMocks } from 'node-mocks-http';
import stakingInfoHandler from '@/pages/api/staking/[address]';
import stakeHandler from '@/pages/api/staking/stake';
import unstakeHandler from '@/pages/api/staking/unstake';
import claimHandler from '@/pages/api/staking/claim';

describe('/api/staking', () => {
  describe('GET /api/staking/[address]', () => {
    it('should return staking info for valid address', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: { address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6' },
      });

      await stakingInfoHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data.stakedAmount).toBe('5000.0');
      expect(data.data.stakingRewards).toBe('125.5');
      expect(data.data.stakingPeriod).toBe(90);
    });

    it('should return 400 for missing address', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        query: {},
      });

      await stakingInfoHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Address is required');
    });

    it('should handle invalid method', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        query: { address: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6' },
      });

      await stakingInfoHandler(req, res);

      expect(res._getStatusCode()).toBe(405);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Method not allowed');
    });
  });

  describe('POST /api/staking/stake', () => {
    it('should process valid stake request', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          amount: '1000',
          userAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        },
      });

      await stakeHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data.stakedAmount).toBe('1000');
      expect(data.data.transactionHash).toBeDefined();
    });

    it('should return 400 for missing amount', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          userAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        },
      });

      await stakeHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Amount and user address are required');
    });

    it('should return 400 for invalid amount', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          amount: '-100',
          userAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        },
      });

      await stakeHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Amount must be greater than 0');
    });

    it('should handle invalid method', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        body: {
          amount: '1000',
          userAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        },
      });

      await stakeHandler(req, res);

      expect(res._getStatusCode()).toBe(405);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Method not allowed');
    });
  });

  describe('POST /api/staking/unstake', () => {
    it('should process valid unstake request', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          amount: '500',
          userAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        },
      });

      await unstakeHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data.unstakedAmount).toBe('500');
      expect(data.data.rewards).toBe('25.5');
      expect(data.data.transactionHash).toBeDefined();
    });

    it('should return 400 for missing amount', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          userAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        },
      });

      await unstakeHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Amount and user address are required');
    });

    it('should return 400 for invalid amount', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          amount: '0',
          userAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        },
      });

      await unstakeHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Amount must be greater than 0');
    });
  });

  describe('POST /api/staking/claim', () => {
    it('should process valid claim request', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {
          userAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        },
      });

      await claimHandler(req, res);

      expect(res._getStatusCode()).toBe(200);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(true);
      expect(data.data.claimedAmount).toBe('125.5');
      expect(data.data.transactionHash).toBeDefined();
    });

    it('should return 400 for missing user address', async () => {
      const { req, res } = createMocks({
        method: 'POST',
        body: {},
      });

      await claimHandler(req, res);

      expect(res._getStatusCode()).toBe(400);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('User address is required');
    });

    it('should handle invalid method', async () => {
      const { req, res } = createMocks({
        method: 'GET',
        body: {
          userAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
        },
      });

      await claimHandler(req, res);

      expect(res._getStatusCode()).toBe(405);
      const data = JSON.parse(res._getData());
      expect(data.success).toBe(false);
      expect(data.error).toBe('Method not allowed');
    });
  });
});
