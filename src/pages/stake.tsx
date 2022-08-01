import React, { useState } from 'react';
import styled from 'styled-components';
import Head from 'next/head';
import Header from '@/components/Header';
import { useWeb3 } from '@/contexts/Web3Context';
import { useStaking } from '@/hooks/useStaking';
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

const StakingSection = styled.div`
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
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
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

const FormSection = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const FormTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1.5rem;
`;

const FormGroup = styled.div`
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

const Select = styled.select`
  width: 100%;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  cursor: pointer;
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
  width: 100%;
  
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

const ErrorMessage = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 1rem;
  border-radius: 8px;
  text-align: center;
  margin: 1rem 0;
`;

const StakeInfo = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1.5rem;
`;

const InfoText = styled.p`
  font-size: 0.9rem;
  color: #4b5563;
  margin: 0;
`;

const StakePage: React.FC = () => {
  const { isConnected, connect } = useWeb3();
  const { stakingInfo, loading, error, stake, unstake, claimRewards } = useStaking();
  const [stakeAmount, setStakeAmount] = useState('');
  const [lockPeriod, setLockPeriod] = useState('30');
  const [unstakeAmount, setUnstakeAmount] = useState('');

  const handleStake = async () => {
    if (!stakeAmount || parseFloat(stakeAmount) <= 0) {
      toast.error('Please enter a valid stake amount');
      return;
    }

    try {
      await stake(stakeAmount);
      toast.success('Staking successful!');
      setStakeAmount('');
    } catch (error) {
      toast.error('Staking failed');
    }
  };

  const handleUnstake = async () => {
    if (!unstakeAmount || parseFloat(unstakeAmount) <= 0) {
      toast.error('Please enter a valid unstake amount');
      return;
    }

    try {
      await unstake(unstakeAmount);
      toast.success('Unstaking successful!');
      setUnstakeAmount('');
    } catch (error) {
      toast.error('Unstaking failed');
    }
  };

  const handleClaimRewards = async () => {
    try {
      await claimRewards();
      toast.success('Rewards claimed successfully!');
    } catch (error) {
      toast.error('Failed to claim rewards');
    }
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

  if (!isConnected) {
    return (
      <Container>
        <Header />
        <Main>
          <PageHeader>
            <PageTitle>Stake & Earn</PageTitle>
            <PageSubtitle>
              Stake your platform tokens to earn rewards and unlock exclusive features
            </PageSubtitle>
          </PageHeader>

          <ConnectWalletMessage>
            <p>Please connect your wallet to access staking features.</p>
            <Button variant="primary" onClick={connect}>
              Connect Wallet
            </Button>
          </ConnectWalletMessage>
        </Main>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container>
        <Header />
        <Main>
          <LoadingSpinner>Loading staking information...</LoadingSpinner>
        </Main>
      </Container>
    );
  }

  return (
    <Container>
      <Head>
        <title>Stake & Earn - Blockchain Launchpad</title>
        <meta name="description" content="Stake your platform tokens to earn rewards and unlock exclusive features on our launchpad platform." />
      </Head>

      <Header />

      <Main>
        <PageHeader>
          <PageTitle>Stake & Earn</PageTitle>
          <PageSubtitle>
            Stake your platform tokens to earn rewards and unlock exclusive features
          </PageSubtitle>
        </PageHeader>

        {error && (
          <ErrorMessage>
            {error}
          </ErrorMessage>
        )}

        <StakingSection>
          <SectionTitle>Your Staking Overview</SectionTitle>
          
          <StatsGrid>
            <StatCard>
              <StatValue>
                {stakingInfo ? formatNumber(stakingInfo.stakedAmount) : '0'}
              </StatValue>
              <StatLabel>Total Staked (LPT)</StatLabel>
            </StatCard>
            <StatCard>
              <StatValue>
                {stakingInfo ? formatNumber(stakingInfo.stakingRewards) : '0'}
              </StatValue>
              <StatLabel>Pending Rewards (LPT)</StatLabel>
            </StatCard>
            <StatCard>
              <StatValue>
                {stakingInfo ? `${stakingInfo.stakingPeriod} days` : '0'}
              </StatValue>
              <StatLabel>Staking Period</StatLabel>
            </StatCard>
            <StatCard>
              <StatValue>10%</StatValue>
              <StatLabel>APY</StatLabel>
            </StatCard>
          </StatsGrid>
        </StakingSection>

        <FormSection>
          <FormTitle>Stake Tokens</FormTitle>
          
          <StakeInfo>
            <InfoText>
              Stake your platform tokens to earn rewards and unlock exclusive features. 
              Longer lock periods offer higher rewards.
            </InfoText>
          </StakeInfo>

          <FormGroup>
            <Label htmlFor="stakeAmount">Amount to Stake (LPT)</Label>
            <Input
              id="stakeAmount"
              type="number"
              value={stakeAmount}
              onChange={(e) => setStakeAmount(e.target.value)}
              placeholder="Enter amount to stake"
              min="0"
              step="0.01"
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="lockPeriod">Lock Period (Days)</Label>
            <Select
              id="lockPeriod"
              value={lockPeriod}
              onChange={(e) => setLockPeriod(e.target.value)}
            >
              <option value="30">30 days</option>
              <option value="90">90 days</option>
              <option value="180">180 days</option>
              <option value="365">365 days</option>
            </Select>
          </FormGroup>

          <Button variant="primary" onClick={handleStake}>
            Stake Tokens
          </Button>
        </FormSection>

        {stakingInfo && parseFloat(stakingInfo.stakedAmount) > 0 && (
          <FormSection>
            <FormTitle>Manage Your Stake</FormTitle>
            
            <FormGroup>
              <Label htmlFor="unstakeAmount">Amount to Unstake (LPT)</Label>
              <Input
                id="unstakeAmount"
                type="number"
                value={unstakeAmount}
                onChange={(e) => setUnstakeAmount(e.target.value)}
                placeholder="Enter amount to unstake"
                min="0"
                max={stakingInfo.stakedAmount}
                step="0.01"
              />
            </FormGroup>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <Button variant="secondary" onClick={handleUnstake}>
                Unstake Tokens
              </Button>
              <Button 
                variant="primary" 
                onClick={handleClaimRewards}
                disabled={parseFloat(stakingInfo.stakingRewards) <= 0}
              >
                Claim Rewards
              </Button>
            </div>
          </FormSection>
        )}
      </Main>
    </Container>
  );
};

export default StakePage;
