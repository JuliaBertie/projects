import React from 'react';
import styled from 'styled-components';
import { Project, ProjectCardProps } from '@/types';

const Card = styled.div`
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
  }
`;

const ImageContainer = styled.div`
  position: relative;
  height: 200px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ProjectLogo = styled.div`
  width: 80px;
  height: 80px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
`;

const StatusBadge = styled.div<{ status: string }>`
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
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

const Content = styled.div`
  padding: 1.5rem;
`;

const Title = styled.h3`
  font-size: 1.25rem;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
`;

const Symbol = styled.span`
  color: #6b7280;
  font-weight: 500;
  font-size: 0.9rem;
`;

const Description = styled.p`
  color: #6b7280;
  font-size: 0.9rem;
  line-height: 1.5;
  margin: 1rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Stats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin: 1rem 0;
`;

const Stat = styled.div`
  text-align: center;
`;

const StatLabel = styled.div`
  font-size: 0.8rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
`;

const StatValue = styled.div`
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
`;

const ProgressBar = styled.div`
  width: 100%;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
  margin: 1rem 0;
`;

const ProgressFill = styled.div<{ percentage: number }>`
  height: 100%;
  background: linear-gradient(90deg, #10b981, #059669);
  width: ${props => Math.min(props.percentage, 100)}%;
  transition: width 0.3s ease;
`;

const Actions = styled.div`
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  flex: 1;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  
  ${props => props.variant === 'primary' ? `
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

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onParticipate, onViewDetails }) => {
  const progressPercentage = project.hardCap 
    ? (parseFloat(project.raisedAmount) / parseFloat(project.hardCap)) * 100 
    : 0;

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

  return (
    <Card onClick={() => onViewDetails(project.id)}>
      <ImageContainer>
        <ProjectLogo>
          {project.symbol.charAt(0).toUpperCase()}
        </ProjectLogo>
        <StatusBadge status={project.status}>
          {getStatusText(project.status)}
        </StatusBadge>
      </ImageContainer>
      
      <Content>
        <Title>{project.name}</Title>
        <Symbol>${project.symbol}</Symbol>
        
        <Description>{project.description}</Description>
        
        <Stats>
          <Stat>
            <StatLabel>Raised</StatLabel>
            <StatValue>${formatNumber(project.raisedAmount)}</StatValue>
          </Stat>
          <Stat>
            <StatLabel>Goal</StatLabel>
            <StatValue>${formatNumber(project.hardCap)}</StatValue>
          </Stat>
          <Stat>
            <StatLabel>Price</StatLabel>
            <StatValue>${parseFloat(project.pricePerToken).toFixed(4)}</StatValue>
          </Stat>
          <Stat>
            <StatLabel>Participants</StatLabel>
            <StatValue>{project.participants}</StatValue>
          </Stat>
        </Stats>
        
        <ProgressBar>
          <ProgressFill percentage={progressPercentage} />
        </ProgressBar>
        
        <Actions>
          <Button 
            variant="secondary" 
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(project.id);
            }}
          >
            View Details
          </Button>
          {project.status === 'live' && (
            <Button 
              variant="primary"
              onClick={(e) => {
                e.stopPropagation();
                onParticipate(project.id);
              }}
            >
              Participate
            </Button>
          )}
        </Actions>
      </Content>
    </Card>
  );
};

export default ProjectCard;
