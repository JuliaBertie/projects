import { NextApiRequest, NextApiResponse } from 'next';
import { ApiResponse } from '@/types';

interface StakingInfo {
  stakedAmount: string;
  stakingRewards: string;
  stakingPeriod: number;
  canUnstake: boolean;
  unstakePenalty: string;
}

export default function handler(req: NextApiRequest, res: NextApiResponse<ApiResponse<StakingInfo>>) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed',
    });
  }

  try {
    const { address } = req.query;
    
    if (!address || typeof address !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Address is required',
      });
    }
    
    // Mock staking data - in a real implementation, this would query the blockchain
    const stakingInfo: StakingInfo = {
      stakedAmount: '5000.0', // 5000 LPT tokens
      stakingRewards: '125.5', // 125.5 LPT rewards
      stakingPeriod: 90, // 90 days
      canUnstake: true,
      unstakePenalty: '0', // No penalty
    };
    
    const response: ApiResponse<StakingInfo> = {
      success: true,
      data: stakingInfo,
    };
    
    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching staking info:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
}
