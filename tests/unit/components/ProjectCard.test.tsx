import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProjectCard from '@/components/ProjectCard';
import { Project } from '@/types';

// Mock project data
const mockProject: Project = {
  id: '1',
  name: 'Test Project',
  symbol: 'TEST',
  description: 'A test project for unit testing purposes.',
  website: 'https://testproject.com',
  whitepaper: 'https://testproject.com/whitepaper.pdf',
  logo: '/images/test-logo.png',
  team: [
    {
      name: 'Test User',
      role: 'CEO',
      bio: 'Test bio',
      avatar: '/images/test-avatar.jpg',
      socialLinks: {
        twitter: 'https://twitter.com/testuser',
      },
    },
  ],
  tokenomics: {
    totalSupply: '1000000',
    publicSale: 50,
    team: 20,
    advisors: 10,
    marketing: 10,
    liquidity: 5,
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
  status: 'live',
  launchDate: new Date('2023-01-01'),
  endDate: new Date('2023-01-08'),
  totalSupply: '1000000',
  pricePerToken: '0.1',
  minContribution: '0.1',
  maxContribution: '10',
  softCap: '50000',
  hardCap: '200000',
  raisedAmount: '100000',
  participants: 100,
  contractAddress: '0x1234567890123456789012345678901234567890',
  createdAt: new Date('2022-12-01'),
  updatedAt: new Date('2023-01-01'),
};

describe('ProjectCard', () => {
  const mockOnParticipate = jest.fn();
  const mockOnViewDetails = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders project information correctly', () => {
    render(
      <ProjectCard
        project={mockProject}
        onParticipate={mockOnParticipate}
        onViewDetails={mockOnViewDetails}
      />
    );

    expect(screen.getByText('Test Project')).toBeInTheDocument();
    expect(screen.getByText('$TEST')).toBeInTheDocument();
    expect(screen.getByText('A test project for unit testing purposes.')).toBeInTheDocument();
    expect(screen.getByText('Live')).toBeInTheDocument();
  });

  it('displays correct funding progress', () => {
    render(
      <ProjectCard
        project={mockProject}
        onParticipate={mockOnParticipate}
        onViewDetails={mockOnViewDetails}
      />
    );

    expect(screen.getByText('$100.0K')).toBeInTheDocument(); // raisedAmount
    expect(screen.getByText('$200.0K')).toBeInTheDocument(); // hardCap
    expect(screen.getByText('50.0% Complete')).toBeInTheDocument(); // progress
  });

  it('calls onViewDetails when view details button is clicked', () => {
    render(
      <ProjectCard
        project={mockProject}
        onParticipate={mockOnParticipate}
        onViewDetails={mockOnViewDetails}
      />
    );

    const viewDetailsButton = screen.getByText('View Details');
    fireEvent.click(viewDetailsButton);

    expect(mockOnViewDetails).toHaveBeenCalledWith('1');
  });

  it('calls onParticipate when participate button is clicked for live project', () => {
    render(
      <ProjectCard
        project={mockProject}
        onParticipate={mockOnParticipate}
        onViewDetails={mockOnViewDetails}
      />
    );

    const participateButton = screen.getByText('Participate');
    fireEvent.click(participateButton);

    expect(mockOnParticipate).toHaveBeenCalledWith('1');
  });

  it('does not show participate button for non-live projects', () => {
    const upcomingProject = { ...mockProject, status: 'upcoming' as const };
    
    render(
      <ProjectCard
        project={upcomingProject}
        onParticipate={mockOnParticipate}
        onViewDetails={mockOnViewDetails}
      />
    );

    expect(screen.queryByText('Participate')).not.toBeInTheDocument();
  });

  it('calls onViewDetails when card is clicked', () => {
    render(
      <ProjectCard
        project={mockProject}
        onParticipate={mockOnParticipate}
        onViewDetails={mockOnViewDetails}
      />
    );

    const card = screen.getByText('Test Project').closest('div');
    fireEvent.click(card!);

    expect(mockOnViewDetails).toHaveBeenCalledWith('1');
  });

  it('prevents event propagation when buttons are clicked', () => {
    render(
      <ProjectCard
        project={mockProject}
        onParticipate={mockOnParticipate}
        onViewDetails={mockOnViewDetails}
      />
    );

    const viewDetailsButton = screen.getByText('View Details');
    fireEvent.click(viewDetailsButton);

    // onViewDetails should be called, but not from card click
    expect(mockOnViewDetails).toHaveBeenCalledTimes(1);
  });

  it('formats numbers correctly', () => {
    const projectWithLargeNumbers = {
      ...mockProject,
      raisedAmount: '1500000',
      hardCap: '5000000',
      participants: 1500,
    };

    render(
      <ProjectCard
        project={projectWithLargeNumbers}
        onParticipate={mockOnParticipate}
        onViewDetails={mockOnViewDetails}
      />
    );

    expect(screen.getByText('$1.5M')).toBeInTheDocument();
    expect(screen.getByText('$5.0M')).toBeInTheDocument();
    expect(screen.getByText('1,500')).toBeInTheDocument();
  });

  it('displays correct status badge', () => {
    const statuses = ['live', 'upcoming', 'completed', 'failed'] as const;
    
    statuses.forEach(status => {
      const project = { ...mockProject, status };
      const { rerender } = render(
        <ProjectCard
          project={project}
          onParticipate={mockOnParticipate}
          onViewDetails={mockOnViewDetails}
        />
      );

      const statusText = status.charAt(0).toUpperCase() + status.slice(1);
      expect(screen.getByText(statusText)).toBeInTheDocument();
      
      rerender(<div />); // Clean up for next iteration
    });
  });
});
