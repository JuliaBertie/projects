// Application constants

export const APP_CONFIG = {
  name: 'Blockchain Launchpad',
  version: '1.0.0',
  description: 'A decentralized Launchpad platform for blockchain token launches',
  url: 'https://launchpad.com',
  supportEmail: 'support@launchpad.com',
  twitter: 'https://twitter.com/launchpad',
  discord: 'https://discord.gg/launchpad',
  telegram: 'https://t.me/launchpad',
} as const;

export const CHAIN_CONFIG = {
  mainnet: {
    chainId: 1,
    name: 'Ethereum Mainnet',
    rpcUrl: 'https://mainnet.infura.io/v3/',
    blockExplorer: 'https://etherscan.io',
    nativeCurrency: {
      name: 'Ether',
      symbol: 'ETH',
      decimals: 18,
    },
  },
  goerli: {
    chainId: 5,
    name: 'Goerli Testnet',
    rpcUrl: 'https://goerli.infura.io/v3/',
    blockExplorer: 'https://goerli.etherscan.io',
    nativeCurrency: {
      name: 'Goerli Ether',
      symbol: 'ETH',
      decimals: 18,
    },
  },
  polygon: {
    chainId: 137,
    name: 'Polygon Mainnet',
    rpcUrl: 'https://polygon-rpc.com',
    blockExplorer: 'https://polygonscan.com',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18,
    },
  },
} as const;

export const CONTRACT_ADDRESSES = {
  mainnet: {
    launchpad: process.env.NEXT_PUBLIC_LAUNCHPAD_CONTRACT_ADDRESS || '',
    platformToken: process.env.NEXT_PUBLIC_PLATFORM_TOKEN_ADDRESS || '',
    governance: process.env.NEXT_PUBLIC_GOVERNANCE_CONTRACT_ADDRESS || '',
  },
  goerli: {
    launchpad: process.env.NEXT_PUBLIC_LAUNCHPAD_CONTRACT_ADDRESS_GOERLI || '',
    platformToken: process.env.NEXT_PUBLIC_PLATFORM_TOKEN_ADDRESS_GOERLI || '',
    governance: process.env.NEXT_PUBLIC_GOVERNANCE_CONTRACT_ADDRESS_GOERLI || '',
  },
} as const;

export const API_ENDPOINTS = {
  base: process.env.NEXT_PUBLIC_API_URL || '/api',
  projects: '/projects',
  staking: '/staking',
  governance: '/governance',
  health: '/health',
} as const;

export const STAKING_CONFIG = {
  minStakeAmount: '1000', // 1000 LPT tokens
  maxStakeAmount: '1000000', // 1M LPT tokens
  minStakingPeriod: 30, // 30 days
  maxStakingPeriod: 365, // 365 days
  rewardRate: 1000, // 10% APY (1000 basis points)
  penaltyRate: 500, // 5% penalty (500 basis points)
} as const;

export const LAUNCHPAD_CONFIG = {
  platformFee: 500, // 5% (500 basis points)
  minContribution: '0.01', // 0.01 ETH
  maxContribution: '100', // 100 ETH
  minSoftCap: '10000', // 10K ETH
  maxHardCap: '10000000', // 10M ETH
  maxParticipants: 10000,
  votingDelay: 3600, // 1 hour
  votingPeriod: 259200, // 3 days
  quorumPercentage: 1000, // 10%
  minProposalThreshold: '10000', // 10K LPT tokens
} as const;

export const UI_CONFIG = {
  itemsPerPage: 12,
  maxSearchResults: 100,
  debounceDelay: 300,
  animationDuration: 200,
  toastDuration: 4000,
  modalZIndex: 1000,
  tooltipZIndex: 999,
} as const;

export const VALIDATION_RULES = {
  projectName: {
    minLength: 3,
    maxLength: 50,
    pattern: /^[a-zA-Z0-9\s\-_]+$/,
  },
  projectSymbol: {
    minLength: 2,
    maxLength: 10,
    pattern: /^[A-Z0-9]+$/,
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  ethereumAddress: {
    pattern: /^0x[a-fA-F0-9]{40}$/,
  },
  url: {
    pattern: /^https?:\/\/.+/,
  },
  password: {
    minLength: 8,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
  },
} as const;

export const ERROR_MESSAGES = {
  network: {
    offline: 'No internet connection. Please check your network and try again.',
    timeout: 'Request timed out. Please try again.',
    serverError: 'Server error. Please try again later.',
    notFound: 'Resource not found.',
    forbidden: 'Access denied. Please check your permissions.',
  },
  wallet: {
    notConnected: 'Please connect your wallet first.',
    wrongNetwork: 'Please switch to the correct network.',
    insufficientFunds: 'Insufficient funds for this transaction.',
    userRejected: 'Transaction was rejected by user.',
    gasError: 'Transaction failed due to gas issues. Please try again.',
  },
  validation: {
    required: 'This field is required.',
    invalidEmail: 'Please enter a valid email address.',
    invalidAddress: 'Please enter a valid Ethereum address.',
    invalidUrl: 'Please enter a valid URL.',
    minLength: 'Minimum length is {min} characters.',
    maxLength: 'Maximum length is {max} characters.',
    minValue: 'Minimum value is {min}.',
    maxValue: 'Maximum value is {max}.',
  },
  staking: {
    insufficientBalance: 'Insufficient token balance.',
    belowMinimum: 'Amount is below minimum stake requirement.',
    aboveMaximum: 'Amount exceeds maximum stake limit.',
    stillLocked: 'Stake is still locked. Please wait for the lock period to end.',
  },
  projects: {
    notFound: 'Project not found.',
    notActive: 'Project is not active.',
    alreadyParticipated: 'You have already participated in this project.',
    belowMinimum: 'Contribution amount is below minimum requirement.',
    aboveMaximum: 'Contribution amount exceeds maximum limit.',
    hardCapReached: 'Project has reached its hard cap.',
  },
} as const;

export const SUCCESS_MESSAGES = {
  wallet: {
    connected: 'Wallet connected successfully.',
    disconnected: 'Wallet disconnected successfully.',
    networkSwitched: 'Network switched successfully.',
  },
  staking: {
    staked: 'Tokens staked successfully.',
    unstaked: 'Tokens unstaked successfully.',
    rewardsClaimed: 'Rewards claimed successfully.',
  },
  projects: {
    participated: 'Participation successful!',
    tokensClaimed: 'Tokens claimed successfully.',
  },
  governance: {
    voteSubmitted: 'Vote submitted successfully.',
    proposalCreated: 'Proposal created successfully.',
  },
} as const;

export const ROUTES = {
  home: '/',
  projects: '/projects',
  project: '/projects/[id]',
  stake: '/stake',
  governance: '/governance',
  profile: '/profile',
  settings: '/settings',
  about: '/about',
  docs: '/docs',
  support: '/support',
} as const;

export const LOCAL_STORAGE_KEYS = {
  theme: 'launchpad_theme',
  language: 'launchpad_language',
  wallet: 'launchpad_wallet',
  userPreferences: 'launchpad_user_preferences',
  lastVisitedProject: 'launchpad_last_visited_project',
} as const;

export const QUERY_KEYS = {
  projects: 'projects',
  project: 'project',
  staking: 'staking',
  governance: 'governance',
  user: 'user',
  stats: 'stats',
} as const;

export const ANALYTICS_EVENTS = {
  pageView: 'page_view',
  projectView: 'project_view',
  projectParticipate: 'project_participate',
  stake: 'stake',
  unstake: 'unstake',
  vote: 'vote',
  walletConnect: 'wallet_connect',
  walletDisconnect: 'wallet_disconnect',
} as const;

export const FEATURE_FLAGS = {
  enableStaking: true,
  enableGovernance: true,
  enableAnalytics: true,
  enableNotifications: true,
  enableDarkMode: true,
  enableMobileApp: false,
  enableAdvancedTrading: false,
} as const;
