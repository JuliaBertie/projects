import React, { useState } from 'react';
import styled from 'styled-components';
import Head from 'next/head';
import Header from '@/components/Header';
import { useWeb3 } from '@/contexts/Web3Context';
import toast from 'react-hot-toast';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
`;

const Main = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const PageHeader = styled.div`
  text-align: center;
  margin-bottom: 3rem;
`;

const PageTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const PageSubtitle = styled.p`
  font-size: 1.2rem;
  color: #6b7280;
  max-width: 600px;
  margin: 0 auto 2rem;
`;

const StatsSection = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1.5rem;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 2rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  opacity: 0.9;
  font-weight: 500;
`;

const ProposalsSection = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const ProposalsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

const ProposalsTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary'; disabled?: boolean }>`
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-size: 1rem;
  
  ${props => props.disabled ? `
    background: #e5e7eb;
    color: #9ca3af;
    cursor: not-allowed;
  ` : props.variant === 'primary' ? `
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    
    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
    }
  ` : `
    background: #f3f4f6;
    color: #374151;
    border: 1px solid #d1d5db;
    
    &:hover {
      background: #e5e7eb;
    }
  `}
`;

const ProposalCard = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1rem;
  transition: all 0.2s;
  
  &:hover {
    border-color: #667eea;
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.1);
  }
`;

const ProposalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const ProposalTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
`;

const StatusBadge = styled.div<{ status: string }>`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
  background: ${props => {
    switch (props.status) {
      case 'active': return '#10b981';
      case 'pending': return '#f59e0b';
      case 'executed': return '#6b7280';
      case 'canceled': return '#ef4444';
      default: return '#6b7280';
    }
  }};
  color: white;
`;

const ProposalDescription = styled.p`
  color: #6b7280;
  line-height: 1.6;
  margin-bottom: 1rem;
`;

const ProposalStats = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
`;

const Stat = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 1.1rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.25rem;
`;

const StatLabel = styled.div`
  font-size: 0.8rem;
  color: #6b7280;
`;

const ProposalActions = styled.div`
  display: flex;
  gap: 0.75rem;
`;

const VoteButton = styled.button<{ voted?: boolean }>`
  padding: 0.5rem 1rem;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  font-size: 0.9rem;
  
  ${props => props.voted ? `
    background: #10b981;
    color: white;
  ` : `
    background: #f3f4f6;
    color: #374151;
    border: 1px solid #d1d5db;
    
    &:hover {
      background: #e5e7eb;
    }
  `}
`;

const ConnectWalletMessage = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
  font-size: 1.1rem;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  font-size: 1.1rem;
  color: #6b7280;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: #6b7280;
`;

const EmptyIcon = styled.div`
  font-size: 3rem;
  margin-bottom: 1rem;
`;

const EmptyTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const EmptyDescription = styled.p`
  font-size: 1rem;
  color: #6b7280;
`;

// Mock data for proposals
const mockProposals = [
  {
    id: 1,
    title: "Increase Platform Fee to 7%",
    description: "This proposal suggests increasing the platform fee from 5% to 7% to fund additional development and marketing efforts.",
    status: "active",
    forVotes: 1500000,
    againstVotes: 500000,
    startTime: new Date(Date.now() - 86400000), // 1 day ago
    endTime: new Date(Date.now() + 172800000), // 2 days from now
    proposer: "0x1234...5678",
    hasVoted: false,
  },
  {
    id: 2,
    title: "Add Support for Polygon Network",
    description: "This proposal aims to expand the platform to support projects launching on the Polygon network.",
    status: "pending",
    forVotes: 0,
    againstVotes: 0,
    startTime: new Date(Date.now() + 3600000), // 1 hour from now
    endTime: new Date(Date.now() + 259200000), // 3 days from now
    proposer: "0x8765...4321",
    hasVoted: false,
  },
  {
    id: 3,
    title: "Implement Tiered Staking Rewards",
    description: "This proposal suggests implementing a tiered staking system with different reward rates based on stake amount and duration.",
    status: "executed",
    forVotes: 2000000,
    againstVotes: 300000,
    startTime: new Date(Date.now() - 259200000), // 3 days ago
    endTime: new Date(Date.now() - 86400000), // 1 day ago
    proposer: "0xabcd...efgh",
    hasVoted: true,
  },
];

const GovernancePage: React.FC = () => {
  const { isConnected, connect, account } = useWeb3();
  const [proposals, setProposals] = useState(mockProposals);
  const [loading, setLoading] = useState(false);

  const handleVote = async (proposalId: number, support: boolean) => {
    if (!isConnected) {
      await connect();
      return;
    }

    setLoading(true);
    try {
      // Here you would implement the actual voting logic
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      
      setProposals(prev => prev.map(proposal => 
        proposal.id === proposalId 
          ? { 
              ...proposal, 
              hasVoted: true,
              forVotes: support ? proposal.forVotes + 100000 : proposal.forVotes,
              againstVotes: support ? proposal.againstVotes : proposal.againstVotes + 100000
            }
          : proposal
      ));
      
      toast.success(`Vote ${support ? 'for' : 'against'} proposal submitted successfully!`);
    } catch (error) {
      toast.error('Failed to submit vote');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProposal = () => {
    if (!isConnected) {
      connect();
      return;
    }
    toast.success('Proposal creation form would open here');
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Active';
      case 'pending': return 'Pending';
      case 'executed': return 'Executed';
      case 'canceled': return 'Canceled';
      default: return 'Unknown';
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!isConnected) {
    return (
      <Container>
        <Header />
        <Main>
          <PageHeader>
            <PageTitle>Governance</PageTitle>
            <PageSubtitle>
              Participate in platform governance and vote on important decisions
            </PageSubtitle>
          </PageHeader>

          <ConnectWalletMessage>
            <p>Please connect your wallet to participate in governance.</p>
            <Button variant="primary" onClick={connect}>
              Connect Wallet
            </Button>
          </ConnectWalletMessage>
        </Main>
      </Container>
    );
  }

  return (
    <Container>
      <Head>
        <title>Governance - Blockchain Launchpad</title>
        <meta name="description" content="Participate in platform governance and vote on important decisions that shape the future of our launchpad platform." />
      </Head>

      <Header />

      <Main>
        <PageHeader>
          <PageTitle>Governance</PageTitle>
          <PageSubtitle>
            Participate in platform governance and vote on important decisions
          </PageSubtitle>
        </PageHeader>

        <StatsSection>
          <SectionTitle>Governance Overview</SectionTitle>
          
          <StatsGrid>
            <StatCard>
              <StatValue>12</StatValue>
              <StatLabel>Total Proposals</StatLabel>
            </StatCard>
            <StatCard>
              <StatValue>8</StatValue>
              <StatLabel>Active Proposals</StatLabel>
            </StatCard>
            <StatCard>
              <StatValue>75%</StatValue>
              <StatLabel>Participation Rate</StatLabel>
            </StatCard>
            <StatCard>
              <StatValue>2.5M</StatValue>
              <StatLabel>Total Voting Power</StatLabel>
            </StatCard>
          </StatsGrid>
        </StatsSection>

        <ProposalsSection>
          <ProposalsHeader>
            <ProposalsTitle>Proposals</ProposalsTitle>
            <Button variant="primary" onClick={handleCreateProposal}>
              Create Proposal
            </Button>
          </ProposalsHeader>

          {proposals.length === 0 ? (
            <EmptyState>
              <EmptyIcon>📋</EmptyIcon>
              <EmptyTitle>No proposals found</EmptyTitle>
              <EmptyDescription>
                There are currently no governance proposals. Check back later or create a new proposal.
              </EmptyDescription>
            </EmptyState>
          ) : (
            proposals.map((proposal) => (
              <ProposalCard key={proposal.id}>
                <ProposalHeader>
                  <ProposalTitle>{proposal.title}</ProposalTitle>
                  <StatusBadge status={proposal.status}>
                    {getStatusText(proposal.status)}
                  </StatusBadge>
                </ProposalHeader>
                
                <ProposalDescription>{proposal.description}</ProposalDescription>
                
                <ProposalStats>
                  <Stat>
                    <StatValue>{formatNumber(proposal.forVotes)}</StatValue>
                    <StatLabel>For Votes</StatLabel>
                  </Stat>
                  <Stat>
                    <StatValue>{formatNumber(proposal.againstVotes)}</StatValue>
                    <StatLabel>Against Votes</StatLabel>
                  </Stat>
                  <Stat>
                    <StatValue>{formatAddress(proposal.proposer)}</StatValue>
                    <StatLabel>Proposer</StatLabel>
                  </Stat>
                  <Stat>
                    <StatValue>
                      {proposal.status === 'active' 
                        ? `${Math.ceil((proposal.endTime.getTime() - Date.now()) / (1000 * 60 * 60))}h`
                        : 'Ended'
                      }
                    </StatValue>
                    <StatLabel>Time Left</StatLabel>
                  </Stat>
                </ProposalStats>

                {proposal.status === 'active' && !proposal.hasVoted && (
                  <ProposalActions>
                    <VoteButton 
                      onClick={() => handleVote(proposal.id, true)}
                      disabled={loading}
                    >
                      Vote For
                    </VoteButton>
                    <VoteButton 
                      onClick={() => handleVote(proposal.id, false)}
                      disabled={loading}
                    >
                      Vote Against
                    </VoteButton>
                  </ProposalActions>
                )}

                {proposal.hasVoted && (
                  <div style={{ color: '#10b981', fontWeight: 600, fontSize: '0.9rem' }}>
                    ✓ You have voted on this proposal
                  </div>
                )}
              </ProposalCard>
            ))
          )}
        </ProposalsSection>
      </Main>
    </Container>
  );
};

export default GovernancePage;
