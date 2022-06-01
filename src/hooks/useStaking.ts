import { useState, useEffect, useCallback } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { ethers } from 'ethers';

interface StakingInfo {
  stakedAmount: string;
  stakingRewards: string;
  stakingPeriod: number;
  canUnstake: boolean;
  unstakePenalty: string;
}

interface UseStakingReturn {
  stakingInfo: StakingInfo | null;
  loading: boolean;
  error: string | null;
  stake: (amount: string) => Promise<void>;
  unstake: (amount: string) => Promise<void>;
  claimRewards: () => Promise<void>;
  refetch: () => void;
}

export const useStaking = (): UseStakingReturn => {
  const { account, signer, isConnected } = useWeb3();
  const [stakingInfo, setStakingInfo] = useState<StakingInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Mock contract addresses - these would be replaced with actual contract addresses
  const PLATFORM_TOKEN_ADDRESS = process.env.NEXT_PUBLIC_PLATFORM_TOKEN_ADDRESS || '';
  const STAKING_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_STAKING_CONTRACT_ADDRESS || '';

  const fetchStakingInfo = useCallback(async () => {
    if (!account || !isConnected) {
      setStakingInfo(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // This would be replaced with actual contract calls
      const response = await fetch(`/api/staking/${account}`);
      const data = await response.json();

      if (data.success) {
        setStakingInfo(data.data);
      } else {
        setError(data.error || 'Failed to fetch staking info');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  }, [account, isConnected]);

  const stake = useCallback(async (amount: string) => {
    if (!signer || !isConnected) {
      throw new Error('Please connect your wallet first');
    }

    setLoading(true);
    setError(null);

    try {
      // This would be replaced with actual contract interaction
      const response = await fetch('/api/staking/stake', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          userAddress: account,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Staking failed');
      }

      // Refresh staking info after successful stake
      await fetchStakingInfo();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Staking failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [signer, isConnected, account, fetchStakingInfo]);

  const unstake = useCallback(async (amount: string) => {
    if (!signer || !isConnected) {
      throw new Error('Please connect your wallet first');
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/staking/unstake', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          userAddress: account,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Unstaking failed');
      }

      // Refresh staking info after successful unstake
      await fetchStakingInfo();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unstaking failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [signer, isConnected, account, fetchStakingInfo]);

  const claimRewards = useCallback(async () => {
    if (!signer || !isConnected) {
      throw new Error('Please connect your wallet first');
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/staking/claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userAddress: account,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Claim rewards failed');
      }

      // Refresh staking info after successful claim
      await fetchStakingInfo();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Claim rewards failed';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [signer, isConnected, account, fetchStakingInfo]);

  useEffect(() => {
    fetchStakingInfo();
  }, [fetchStakingInfo]);

  return {
    stakingInfo,
    loading,
    error,
    stake,
    unstake,
    claimRewards,
    refetch: fetchStakingInfo,
  };
};
