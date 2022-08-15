import { NextApiRequest, NextApiResponse } from 'next';
import { Project, ApiResponse, PaginatedResponse } from '@/types';

// Mock data for projects
const mockProjects: Project[] = [
  {
    id: '1',
    name: 'DeFi Protocol',
    symbol: 'DEFI',
    description: 'A revolutionary decentralized finance protocol that enables automated yield farming and liquidity provision.',
    website: 'https://defiprotocol.com',
    whitepaper: 'https://defiprotocol.com/whitepaper.pdf',
    logo: '/images/defi-logo.png',
    team: [
      {
        name: 'John Smith',
        role: 'CEO & Founder',
        bio: 'Former Goldman Sachs executive with 10+ years in traditional finance.',
        avatar: '/images/john-smith.jpg',
        socialLinks: {
          twitter: 'https://twitter.com/johnsmith',
          linkedin: 'https://linkedin.com/in/johnsmith',
        },
      },
      {
        name: 'Sarah Johnson',
        role: 'CTO',
        bio: 'Blockchain developer with expertise in smart contract security.',
        avatar: '/images/sarah-johnson.jpg',
        socialLinks: {
          github: 'https://github.com/sarahjohnson',
        },
      },
    ],
    tokenomics: {
      totalSupply: '1000000000',
      publicSale: 40,
      team: 20,
      advisors: 5,
      marketing: 10,
      liquidity: 15,
      treasury: 10,
      vestingSchedule: {
        team: [
          { percentage: 25, releaseDate: new Date('2023-06-01'), cliffPeriod: 12 },
          { percentage: 25, releaseDate: new Date('2023-12-01'), cliffPeriod: 12 },
          { percentage: 25, releaseDate: new Date('2024-06-01'), cliffPeriod: 12 },
          { percentage: 25, releaseDate: new Date('2024-12-01'), cliffPeriod: 12 },
        ],
        advisors: [
          { percentage: 50, releaseDate: new Date('2023-06-01'), cliffPeriod: 6 },
          { percentage: 50, releaseDate: new Date('2023-12-01'), cliffPeriod: 6 },
        ],
        marketing: [
          { percentage: 100, releaseDate: new Date('2023-01-01'), cliffPeriod: 0 },
        ],
        treasury: [
          { percentage: 100, releaseDate: new Date('2023-01-01'), cliffPeriod: 0 },
        ],
      },
    },
    status: 'live',
    launchDate: new Date('2023-01-15'),
    endDate: new Date('2023-01-22'),
    totalSupply: '1000000000',
    pricePerToken: '0.05',
    minContribution: '0.1',
    maxContribution: '10',
    softCap: '500000',
    hardCap: '2000000',
    raisedAmount: '1250000',
    participants: 1250,
    contractAddress: '0x1234567890123456789012345678901234567890',
    createdAt: new Date('2022-12-01'),
    updatedAt: new Date('2023-01-15'),
  },
  {
    id: '2',
    name: 'NFT Marketplace',
    symbol: 'NFTM',
    description: 'A next-generation NFT marketplace with advanced trading features and cross-chain compatibility.',
    website: 'https://nftmarketplace.com',
    whitepaper: 'https://nftmarketplace.com/whitepaper.pdf',
    logo: '/images/nft-logo.png',
    team: [
      {
        name: 'Mike Chen',
        role: 'CEO',
        bio: 'Serial entrepreneur with successful exits in the tech space.',
        avatar: '/images/mike-chen.jpg',
        socialLinks: {
          twitter: 'https://twitter.com/mikechen',
        },
      },
    ],
    tokenomics: {
      totalSupply: '500000000',
      publicSale: 50,
      team: 15,
      advisors: 5,
      marketing: 15,
      liquidity: 10,
      treasury: 5,
      vestingSchedule: {
        team: [
          { percentage: 50, releaseDate: new Date('2023-06-01'), cliffPeriod: 6 },
          { percentage: 50, releaseDate: new Date('2024-06-01'), cliffPeriod: 6 },
        ],
        advisors: [
          { percentage: 100, releaseDate: new Date('2023-03-01'), cliffPeriod: 3 },
        ],
        marketing: [
          { percentage: 100, releaseDate: new Date('2023-01-01'), cliffPeriod: 0 },
        ],
        treasury: [
          { percentage: 100, releaseDate: new Date('2023-01-01'), cliffPeriod: 0 },
        ],
      },
    },
    status: 'upcoming',
    launchDate: new Date('2023-02-01'),
    endDate: new Date('2023-02-08'),
    totalSupply: '500000000',
    pricePerToken: '0.02',
    minContribution: '0.05',
    maxContribution: '5',
    softCap: '200000',
    hardCap: '1000000',
    raisedAmount: '0',
    participants: 0,
    createdAt: new Date('2022-12-15'),
    updatedAt: new Date('2022-12-15'),
  },
  {
    id: '3',
    name: 'Gaming Platform',
    symbol: 'GAME',
    description: 'A blockchain-based gaming platform with play-to-earn mechanics and NFT integration.',
    website: 'https://gamingplatform.com',
    whitepaper: 'https://gamingplatform.com/whitepaper.pdf',
    logo: '/images/game-logo.png',
    team: [
      {
        name: 'Alex Rodriguez',
        role: 'CEO',
        bio: 'Former game developer at EA with 15+ years experience.',
        avatar: '/images/alex-rodriguez.jpg',
        socialLinks: {
          twitter: 'https://twitter.com/alexrodriguez',
          linkedin: 'https://linkedin.com/in/alexrodriguez',
        },
      },
    ],
    tokenomics: {
      totalSupply: '2000000000',
      publicSale: 30,
      team: 25,
      advisors: 10,
      marketing: 20,
      liquidity: 10,
      treasury: 5,
      vestingSchedule: {
        team: [
          { percentage: 25, releaseDate: new Date('2023-06-01'), cliffPeriod: 12 },
          { percentage: 25, releaseDate: new Date('2023-12-01'), cliffPeriod: 12 },
          { percentage: 25, releaseDate: new Date('2024-06-01'), cliffPeriod: 12 },
          { percentage: 25, releaseDate: new Date('2024-12-01'), cliffPeriod: 12 },
        ],
        advisors: [
          { percentage: 50, releaseDate: new Date('2023-06-01'), cliffPeriod: 6 },
          { percentage: 50, releaseDate: new Date('2023-12-01'), cliffPeriod: 6 },
        ],
        marketing: [
          { percentage: 100, releaseDate: new Date('2023-01-01'), cliffPeriod: 0 },
        ],
        treasury: [
          { percentage: 100, releaseDate: new Date('2023-01-01'), cliffPeriod: 0 },
        ],
      },
    },
    status: 'completed',
    launchDate: new Date('2022-11-01'),
    endDate: new Date('2022-11-08'),
    totalSupply: '2000000000',
    pricePerToken: '0.01',
    minContribution: '0.1',
    maxContribution: '20',
    softCap: '1000000',
    hardCap: '5000000',
    raisedAmount: '5000000',
    participants: 2500,
    contractAddress: '0x2345678901234567890123456789012345678901',
    createdAt: new Date('2022-10-01'),
    updatedAt: new Date('2022-11-08'),
  },
];

export default function handler(req: NextApiRequest, res: NextApiResponse<ApiResponse<PaginatedResponse<Project>>>) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed',
    });
  }

  try {
    const { page = '1', limit = '10', status, search } = req.query;
    
    let filteredProjects = [...mockProjects];
    
    // Filter by status
    if (status && typeof status === 'string') {
      filteredProjects = filteredProjects.filter(project => project.status === status);
    }
    
    // Filter by search query
    if (search && typeof search === 'string') {
      const searchLower = search.toLowerCase();
      filteredProjects = filteredProjects.filter(project =>
        project.name.toLowerCase().includes(searchLower) ||
        project.symbol.toLowerCase().includes(searchLower) ||
        project.description.toLowerCase().includes(searchLower)
      );
    }
    
    // Pagination
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    
    const paginatedProjects = filteredProjects.slice(startIndex, endIndex);
    const totalPages = Math.ceil(filteredProjects.length / limitNum);
    
    const response: ApiResponse<PaginatedResponse<Project>> = {
      success: true,
      data: {
        data: paginatedProjects,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: filteredProjects.length,
          totalPages,
        },
      },
    };
    
    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    });
  }
}
