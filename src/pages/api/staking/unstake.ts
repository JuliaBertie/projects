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
    const { amount, userAddress } = req.body;
    
    if (!amount || !userAddress) {
      return res.status(400).json({
        success: false,
        error: 'Amount and user address are required',
      });
    }
    
    if (parseFloat(amount) <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Amount must be greater than 0',
      });
    }
    
    // Mock unstaking logic - in a real implementation, this would interact with smart contracts
    console.log(`Unstaking ${amount} tokens for user ${userAddress}`);
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const response: ApiResponse<any> = {
      success: true,
      data: {
        transactionHash: '0x' + Math.random().toString(16).substr(2, 64),
        unstakedAmount: amount,
        rewards: '25.5', // Mock rewards
        timestamp: new Date().toISOString(),
      },
      message: 'Unstaking successful',
    };
    
    res.status(200).json(response);
  } catch (error) {
    console.error('Error processing unstake:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
}
