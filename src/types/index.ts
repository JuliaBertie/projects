// Core Types for Blockchain Launchpad Platform

export interface Project {
  id: string;
  name: string;
  symbol: string;
  description: string;
  website: string;
  whitepaper: string;
  logo: string;
  team: TeamMember[];
  tokenomics: Tokenomics;
  status: ProjectStatus;
  launchDate: Date;
  endDate: Date;
  totalSupply: string;
  pricePerToken: string;
  minContribution: string;
  maxContribution: string;
  softCap: string;
  hardCap: string;
  raisedAmount: string;
  participants: number;
  contractAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  avatar: string;
  socialLinks: {
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
}

export interface Tokenomics {
  totalSupply: string;
  publicSale: number;
  team: number;
  advisors: number;
  marketing: number;
  liquidity: number;
  treasury: number;
  vestingSchedule: VestingSchedule;
}

export interface VestingSchedule {
  team: VestingPeriod[];
  advisors: VestingPeriod[];
  marketing: VestingPeriod[];
  treasury: VestingPeriod[];
}

export interface VestingPeriod {
  percentage: number;
  releaseDate: Date;
  cliffPeriod: number;
}

export enum ProjectStatus {
  DRAFT = 'draft',
  PENDING_REVIEW = 'pending_review',
  APPROVED = 'approved',
  LIVE = 'live',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  FAILED = 'failed'
}

export interface LaunchpadConfig {
  platformTokenAddress: string;
  feePercentage: number;
  minStakeAmount: string;
  maxParticipants: number;
  whitelistRequired: boolean;
  kycRequired: boolean;
}

export interface User {
  address: string;
  isWhitelisted: boolean;
  isKycVerified: boolean;
  stakedAmount: string;
  participationHistory: Participation[];
  totalInvested: string;
  totalEarnings: string;
}

export interface Participation {
  projectId: string;
  amount: string;
  tokensReceived: string;
  participationDate: Date;
  status: ParticipationStatus;
}

export enum ParticipationStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  REFUNDED = 'refunded',
  CLAIMED = 'claimed'
}

export interface LaunchpadStats {
  totalProjects: number;
  totalRaised: string;
  totalParticipants: number;
  successRate: number;
  averageROI: number;
}

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  gasUsed: string;
  gasPrice: string;
  status: TransactionStatus;
  timestamp: Date;
}

export enum TransactionStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILED = 'failed'
}

// Smart Contract Types
export interface LaunchpadContract {
  address: string;
  abi: any[];
  deployedAt: Date;
  version: string;
}

export interface PlatformTokenContract {
  address: string;
  abi: any[];
  symbol: string;
  name: string;
  decimals: number;
  totalSupply: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Web3 Hook Types
export interface Web3ContextType {
  account: string | null;
  chainId: number | null;
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  switchChain: (chainId: number) => Promise<void>;
  provider: any;
  signer: any;
}

// Component Props Types
export interface ProjectCardProps {
  project: Project;
  onParticipate: (projectId: string) => void;
  onViewDetails: (projectId: string) => void;
}

export interface ParticipationModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
  onParticipate: (amount: string) => Promise<void>;
}

export interface StakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStake: (amount: string) => Promise<void>;
  currentStake: string;
  minStake: string;
}
