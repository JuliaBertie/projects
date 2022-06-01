import React from 'react';
import type { AppProps } from 'next/app';
import { Web3Provider } from '@/contexts/Web3Context';
import { GlobalStyle } from '@/styles/GlobalStyle';
import { Toaster } from 'react-hot-toast';

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <Web3Provider>
      <GlobalStyle />
      <Component {...pageProps} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </Web3Provider>
  );
}

export default MyApp;
