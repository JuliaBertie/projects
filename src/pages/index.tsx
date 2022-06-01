import React from 'react';
import styled from 'styled-components';
import Head from 'next/head';
import Header from '@/components/Header';
import ProjectCard from '@/components/ProjectCard';
import { useProjects } from '@/hooks/useProjects';
import { Project } from '@/types';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
`;

const Main = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const Hero = styled.section`
  text-align: center;
  padding: 4rem 0;
  margin-bottom: 3rem;
`;

const HeroTitle = styled.h1`
  font-size: 3rem;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const HeroSubtitle = styled.p`
  font-size: 1.25rem;
  color: #6b7280;
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
  line-height: 1.6;
`;

const CTAButton = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1rem 2rem;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
  }
`;

const StatsSection = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 4rem;
`;

const StatCard = styled.div`
  background: white;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const StatNumber = styled.div`
  font-size: 2.5rem;
  font-weight: 800;
  color: #1f2937;
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 1rem;
  color: #6b7280;
  font-weight: 500;
`;

const ProjectsSection = styled.section`
  margin-bottom: 4rem;
`;

const SectionTitle = styled.h2`
  font-size: 2rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 2rem;
  text-align: center;
`;

const ProjectsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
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
  margin: 2rem 0;
`;

const HomePage: React.FC = () => {
  const { projects, loading, error } = useProjects({ limit: 6 });

  const handleParticipate = (projectId: string) => {
    // Navigate to project participation page
    window.location.href = `/projects/${projectId}`;
  };

  const handleViewDetails = (projectId: string) => {
    // Navigate to project details page
    window.location.href = `/projects/${projectId}`;
  };

  // Mock stats data
  const stats = [
    { number: '50+', label: 'Projects Launched' },
    { number: '$2.5M+', label: 'Total Raised' },
    { number: '10K+', label: 'Active Users' },
    { number: '95%', label: 'Success Rate' },
  ];

  return (
    <Container>
      <Head>
        <title>Blockchain Launchpad - Decentralized Token Launch Platform</title>
        <meta name="description" content="A decentralized Launchpad platform for blockchain token launches. Fair, transparent, and community-driven." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <Header />

      <Main>
        <Hero>
          <HeroTitle>Launch Your Dreams</HeroTitle>
          <HeroSubtitle>
            A decentralized platform for fair and transparent token launches. 
            Connect with innovative blockchain projects and participate in the future of Web3.
          </HeroSubtitle>
          <CTAButton onClick={() => window.location.href = '/projects'}>
            Explore Projects
          </CTAButton>
        </Hero>

        <StatsSection>
          {stats.map((stat, index) => (
            <StatCard key={index}>
              <StatNumber>{stat.number}</StatNumber>
              <StatLabel>{stat.label}</StatLabel>
            </StatCard>
          ))}
        </StatsSection>

        <ProjectsSection>
          <SectionTitle>Featured Projects</SectionTitle>
          
          {loading && (
            <LoadingSpinner>Loading projects...</LoadingSpinner>
          )}
          
          {error && (
            <ErrorMessage>
              Failed to load projects: {error}
            </ErrorMessage>
          )}
          
          {!loading && !error && (
            <ProjectsGrid>
              {projects.map((project: Project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onParticipate={handleParticipate}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </ProjectsGrid>
          )}
        </ProjectsSection>
      </Main>
    </Container>
  );
};

export default HomePage;
