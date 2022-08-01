import React, { useState } from 'react';
import { useRouter } from 'next/router';
import styled from 'styled-components';
import Head from 'next/head';
import Header from '@/components/Header';
import { useProject } from '@/hooks/useProjects';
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

const ProjectHeader = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  display: flex;
  gap: 2rem;
  align-items: flex-start;
`;

const ProjectLogo = styled.div`
  width: 120px;
  height: 120px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
  color: white;
  flex-shrink: 0;
`;

const ProjectInfo = styled.div`
  flex: 1;
`;

const ProjectTitle = styled.h1`
  font-size: 2.5rem;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 0.5rem;
`;

const ProjectSymbol = styled.div`
  font-size: 1.2rem;
  color: #6b7280;
  font-weight: 600;
  margin-bottom: 1rem;
`;

const ProjectDescription = styled.p`
  font-size: 1.1rem;
  color: #4b5563;
  line-height: 1.6;
  margin-bottom: 1.5rem;
`;

const StatusBadge = styled.div<{ status: string }>`
  display: inline-block;
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  text-transform: uppercase;
  background: ${props => {
    switch (props.status) {
      case 'live': return '#10b981';
      case 'upcoming': return '#f59e0b';
      case 'completed': return '#6b7280';
      case 'failed': return '#ef4444';
      default: return '#6b7280';
    }
  }};
  color: white;
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled.div`
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 1.8rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 0.9rem;
  color: #6b7280;
  font-weight: 500;
`;

const ProgressSection = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const ProgressTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1rem;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 12px;
  background: #e5e7eb;
  border-radius: 6px;
  overflow: hidden;
  margin-bottom: 1rem;
`;

const ProgressFill = styled.div<{ percentage: number }>`
  height: 100%;
  background: linear-gradient(90deg, #10b981, #059669);
  width: ${props => Math.min(props.percentage, 100)}%;
  transition: width 0.3s ease;
`;

const ProgressText = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  color: #6b7280;
`;

const ParticipationSection = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const ParticipationTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1.5rem;
`;

const InputGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary'; disabled?: boolean }>`
  padding: 0.75rem 2rem;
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

const ConnectWalletMessage = styled.div`
  text-align: center;
  padding: 2rem;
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

const ErrorMessage = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
  margin: 1rem 0;
`;

const ProjectDetailsPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const { project, loading, error } = useProject(id as string);
  const { isConnected, connect } = useWeb3();
  const [contributionAmount, setContributionAmount] = useState('');

  const handleParticipate = async () => {
    if (!isConnected) {
      await connect();
      return;
    }

    if (!contributionAmount || parseFloat(contributionAmount) <= 0) {
      toast.error('Please enter a valid contribution amount');
      return;
    }

    // Here you would implement the actual participation logic
    toast.success('Participation successful!');
  };

  const formatNumber = (num: string) => {
    const value = parseFloat(num);
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toFixed(2);
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'live': return 'Live';
      case 'upcoming': return 'Upcoming';
      case 'completed': return 'Completed';
      case 'failed': return 'Failed';
      default: return 'Draft';
    }
  };

  if (loading) {
    return (
      <Container>
        <Header />
        <Main>
          <LoadingSpinner>Loading project details...</LoadingSpinner>
        </Main>
      </Container>
    );
  }

  if (error || !project) {
    return (
      <Container>
        <Header />
        <Main>
          <ErrorMessage>
            {error || 'Project not found'}
          </ErrorMessage>
        </Main>
      </Container>
    );
  }

  const progressPercentage = project.hardCap 
    ? (parseFloat(project.raisedAmount) / parseFloat(project.hardCap)) * 100 
    : 0;

  return (
    <Container>
      <Head>
        <title>{project.name} - Blockchain Launchpad</title>
        <meta name="description" content={project.description} />
      </Head>

      <Header />

      <Main>
        <ProjectHeader>
          <ProjectLogo>
            {project.symbol.charAt(0).toUpperCase()}
          </ProjectLogo>
          <ProjectInfo>
            <ProjectTitle>{project.name}</ProjectTitle>
            <ProjectSymbol>${project.symbol}</ProjectSymbol>
            <ProjectDescription>{project.description}</ProjectDescription>
            <StatusBadge status={project.status}>
              {getStatusText(project.status)}
            </StatusBadge>
          </ProjectInfo>
        </ProjectHeader>

        <StatsGrid>
          <StatCard>
            <StatValue>${formatNumber(project.raisedAmount)}</StatValue>
            <StatLabel>Raised</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>${formatNumber(project.hardCap)}</StatValue>
            <StatLabel>Goal</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>${parseFloat(project.pricePerToken).toFixed(4)}</StatValue>
            <StatLabel>Price per Token</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>{project.participants}</StatValue>
            <StatLabel>Participants</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>${formatNumber(project.minContribution)}</StatValue>
            <StatLabel>Min Contribution</StatLabel>
          </StatCard>
          <StatCard>
            <StatValue>${formatNumber(project.maxContribution)}</StatValue>
            <StatLabel>Max Contribution</StatLabel>
          </StatCard>
        </StatsGrid>

        <ProgressSection>
          <ProgressTitle>Funding Progress</ProgressTitle>
          <ProgressBar>
            <ProgressFill percentage={progressPercentage} />
          </ProgressBar>
          <ProgressText>
            <span>{progressPercentage.toFixed(1)}% Complete</span>
            <span>{project.participants} participants</span>
          </ProgressText>
        </ProgressSection>

        <ParticipationSection>
          <ParticipationTitle>Participate in this Project</ParticipationTitle>
          
          {!isConnected ? (
            <ConnectWalletMessage>
              <p>Please connect your wallet to participate in this project.</p>
              <Button variant="primary" onClick={connect}>
                Connect Wallet
              </Button>
            </ConnectWalletMessage>
          ) : (
            <>
              <InputGroup>
                <Label htmlFor="contribution">Contribution Amount (ETH)</Label>
                <Input
                  id="contribution"
                  type="number"
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(e.target.value)}
                  placeholder="Enter amount in ETH"
                  min={project.minContribution}
                  max={project.maxContribution}
                />
              </InputGroup>
              
              <Button 
                variant="primary" 
                onClick={handleParticipate}
                disabled={project.status !== 'live'}
              >
                {project.status === 'live' ? 'Participate Now' : 'Project Not Live'}
              </Button>
            </>
          )}
        </ParticipationSection>
      </Main>
    </Container>
  );
};

export default ProjectDetailsPage;
