import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppProvider } from '@/store/AppContext';
import { TmsProvider } from '@/store/TmsContext';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProvider>
        <TmsProvider>
          <App />
          <Toaster richColors position="top-right" closeButton />
        </TmsProvider>
      </AppProvider>
    </BrowserRouter>
  </StrictMode>
);
