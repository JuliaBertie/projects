import React, { useState } from 'react';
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

const FiltersSection = styled.div`
  background: white;
  border-radius: 16px;
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
`;

const FiltersTitle = styled.h2`
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 1.5rem;
`;

const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  font-size: 0.9rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const Select = styled.select`
  padding: 0.75rem;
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

const Input = styled.input`
  padding: 0.75rem;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
  
  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const Button = styled.button`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  }
`;

const ProjectsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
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

const LoadMoreButton = styled.button`
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  display: block;
  margin: 0 auto;
  
  &:hover {
    background: #667eea;
    color: white;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
  color: #6b7280;
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
`;

const EmptyTitle = styled.h3`
  font-size: 1.5rem;
  font-weight: 600;
  color: #374151;
  margin-bottom: 0.5rem;
`;

const EmptyDescription = styled.p`
  font-size: 1rem;
  color: #6b7280;
`;

const ProjectsPage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const { 
    projects, 
    loading, 
    error, 
    hasMore, 
    loadMore 
  } = useProjects({
    status: statusFilter || undefined,
    search: searchQuery || undefined,
  });

  const handleParticipate = (projectId: string) => {
    window.location.href = `/projects/${projectId}`;
  };

  const handleViewDetails = (projectId: string) => {
    window.location.href = `/projects/${projectId}`;
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // The search will be triggered automatically by the useProjects hook
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadMore();
    }
  };

  return (
    <Container>
      <Head>
        <title>Projects - Blockchain Launchpad</title>
        <meta name="description" content="Discover and participate in innovative blockchain projects on our decentralized launchpad platform." />
      </Head>

      <Header />

      <Main>
        <PageHeader>
          <PageTitle>Discover Projects</PageTitle>
          <PageSubtitle>
            Explore innovative blockchain projects and participate in their token launches
          </PageSubtitle>
        </PageHeader>

        <FiltersSection>
          <FiltersTitle>Filter Projects</FiltersTitle>
          <form onSubmit={handleSearch}>
            <FiltersGrid>
              <FilterGroup>
                <Label htmlFor="status">Status</Label>
                <Select
                  id="status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="live">Live</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                  <option value="failed">Failed</option>
                </Select>
              </FilterGroup>
              
              <FilterGroup>
                <Label htmlFor="search">Search</Label>
                <Input
                  id="search"
                  type="text"
                  placeholder="Search projects..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </FilterGroup>
            </FiltersGrid>
          </form>
        </FiltersSection>

        {loading && projects.length === 0 && (
          <LoadingSpinner>Loading projects...</LoadingSpinner>
        )}

        {error && (
          <ErrorMessage>
            Failed to load projects: {error}
          </ErrorMessage>
        )}

        {!loading && !error && projects.length === 0 && (
          <EmptyState>
            <EmptyIcon>🔍</EmptyIcon>
            <EmptyTitle>No projects found</EmptyTitle>
            <EmptyDescription>
              Try adjusting your filters or check back later for new projects.
            </EmptyDescription>
          </EmptyState>
        )}

        {!loading && !error && projects.length > 0 && (
          <>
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

            {hasMore && (
              <LoadMoreButton
                onClick={handleLoadMore}
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Load More Projects'}
              </LoadMoreButton>
            )}
          </>
        )}
      </Main>
    </Container>
  );
};

export default ProjectsPage;
