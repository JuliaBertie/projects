import React from 'react';
import styled from 'styled-components';

const FooterContainer = styled.footer`
  background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
  color: white;
  padding: 3rem 2rem 2rem;
  margin-top: 4rem;
`;

const FooterContent = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
`;

const FooterSection = styled.div`
  display: flex;
  flex-direction: column;
`;

const SectionTitle = styled.h3`
  font-size: 1.2rem;
  font-weight: 700;
  margin-bottom: 1rem;
  color: #f9fafb;
`;

const Link = styled.a`
  color: #d1d5db;
  text-decoration: none;
  margin-bottom: 0.5rem;
  transition: color 0.2s;
  
  &:hover {
    color: #60a5fa;
  }
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;

const SocialLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
  color: white;
  text-decoration: none;
  transition: all 0.2s;
  
  &:hover {
    background: rgba(255, 255, 255, 0.2);
    transform: translateY(-2px);
  }
`;

const FooterBottom = styled.div`
  border-top: 1px solid #374151;
  padding-top: 2rem;
  text-align: center;
  color: #9ca3af;
  font-size: 0.9rem;
`;

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
`;

const LogoIcon = styled.div`
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
`;

const Description = styled.p`
  color: #9ca3af;
  line-height: 1.6;
  margin-bottom: 1rem;
`;

const Footer: React.FC = () => {
  return (
    <FooterContainer>
      <FooterContent>
        <FooterSection>
          <Logo>
            <LogoIcon>🚀</LogoIcon>
            Launchpad
          </Logo>
          <Description>
            A decentralized platform for fair and transparent token launches. 
            Connect with innovative blockchain projects and participate in the future of Web3.
          </Description>
          <SocialLinks>
            <SocialLink href="https://twitter.com/launchpad" target="_blank" rel="noopener noreferrer">
              <span>🐦</span>
            </SocialLink>
            <SocialLink href="https://discord.gg/launchpad" target="_blank" rel="noopener noreferrer">
              <span>💬</span>
            </SocialLink>
            <SocialLink href="https://t.me/launchpad" target="_blank" rel="noopener noreferrer">
              <span>📱</span>
            </SocialLink>
            <SocialLink href="https://github.com/launchpad" target="_blank" rel="noopener noreferrer">
              <span>🐙</span>
            </SocialLink>
          </SocialLinks>
        </FooterSection>

        <FooterSection>
          <SectionTitle>Platform</SectionTitle>
          <Link href="/projects">Projects</Link>
          <Link href="/stake">Staking</Link>
          <Link href="/governance">Governance</Link>
          <Link href="/about">About Us</Link>
          <Link href="/docs">Documentation</Link>
        </FooterSection>

        <FooterSection>
          <SectionTitle>Resources</SectionTitle>
          <Link href="/docs/api">API Documentation</Link>
          <Link href="/docs/deployment">Deployment Guide</Link>
          <Link href="/docs/security">Security</Link>
          <Link href="/support">Support</Link>
          <Link href="/blog">Blog</Link>
        </FooterSection>

        <FooterSection>
          <SectionTitle>Legal</SectionTitle>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/cookies">Cookie Policy</Link>
          <Link href="/disclaimer">Disclaimer</Link>
          <Link href="/compliance">Compliance</Link>
        </FooterSection>

        <FooterSection>
          <SectionTitle>Community</SectionTitle>
          <Link href="/discord">Discord</Link>
          <Link href="/telegram">Telegram</Link>
          <Link href="/twitter">Twitter</Link>
          <Link href="/reddit">Reddit</Link>
          <Link href="/youtube">YouTube</Link>
        </FooterSection>
      </FooterContent>

      <FooterBottom>
        <p>&copy; 2023 Blockchain Launchpad Platform. All rights reserved.</p>
        <p>Built with ❤️ by the Web3 community</p>
      </FooterBottom>
    </FooterContainer>
  );
};

export default Footer;
