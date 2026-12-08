/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import type { AppView } from './components/Header';
import { AuthProvider } from './contexts/AuthContext';
import { AccountPage } from './pages/AccountPage';
import { ChatbotPage } from './pages/ChatbotPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignUpPage } from './pages/SignUpPage';

function parseViewFromHash(): AppView {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (
    hash === 'chatbot' ||
    hash === 'login' ||
    hash === 'signup' ||
    hash === 'account' ||
    hash === 'landing'
  ) {
    return hash;
  }
  return 'landing';
}

function AppShell() {
  const [currentView, setCurrentView] = useState<AppView>(() => parseViewFromHash());

  useEffect(() => {
    const onHashChange = () => {
      setCurrentView(parseViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (view: AppView) => {
    setCurrentView(view);
    const nextHash = view === 'landing' ? '#/' : `#/${view}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header currentView={currentView} onNavigate={navigate} />

      {currentView === 'landing' && <LandingPage onNavigate={navigate} />}
      {currentView === 'chatbot' && <ChatbotPage />}
      {currentView === 'login' && <LoginPage onNavigate={navigate} />}
      {currentView === 'signup' && <SignUpPage onNavigate={navigate} />}
      {currentView === 'account' && <AccountPage onNavigate={navigate} />}

      {currentView === 'landing' && <Footer onNavigate={navigate} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
