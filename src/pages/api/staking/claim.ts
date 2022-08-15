import { NextApiRequest, NextApiResponse } from 'next';
import { ApiResponse } from '@/types';

export default function handler(req: NextApiRequest, res: NextApiResponse<ApiResponse<any>>) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed',
    });
  }

  try {
    const { userAddress } = req.body;
    
    if (!userAddress) {
      return res.status(400).json({
        success: false,
        error: 'User address is required',
      });
    }
    
    // Mock claim rewards logic - in a real implementation, this would interact with smart contracts
    console.log(`Claiming rewards for user ${userAddress}`);
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const response: ApiResponse<any> = {
      success: true,
      data: {
        transactionHash: '0x' + Math.random().toString(16).substr(2, 64),
        claimedAmount: '125.5', // Mock claimed amount
        timestamp: new Date().toISOString(),
      },
      message: 'Rewards claimed successfully',
    };
    
    res.status(200).json(response);
  } catch (error) {
    console.error('Error processing claim:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
}
