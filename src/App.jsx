import React, { useState } from 'react';
import { SimulationProvider } from './context/SimulationContext';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import LoginPage from './pages/LoginPage';

// Pages
import Overview from './pages/Overview';
import CampusTwin from './pages/CampusTwin';
import SignalHeatmap from './pages/SignalHeatmap';
import UserSimulation from './pages/UserSimulation';
import CongestionMonitor from './pages/CongestionMonitor';
import OptimizationLab from './pages/OptimizationLab';
import Settings from './pages/Settings';

function AppContent() {
  const [activePage, setActivePage] = useState('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('airscape_authenticated') === 'true';
  });

  const handleSignOut = () => {
    localStorage.removeItem('airscape_authenticated');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const renderActivePage = () => {
    switch (activePage) {
      case 'overview':
        return <Overview onNavigate={setActivePage} />;
      case 'campus':
      case 'campus_twin':
        return <CampusTwin />;
      case 'coverage':
      case 'heatmap':
        return <SignalHeatmap />;
      case 'users':
        return <UserSimulation />;
      case 'load':
      case 'congestion':
        return <CongestionMonitor onNavigate={setActivePage} />;
      case 'improve':
      case 'optimization':
        return <OptimizationLab onNavigate={setActivePage} />;
      case 'settings':
        return <Settings />;
      default:
        return <Overview onNavigate={setActivePage} />;
    }
  };

  // Check if current page is full-bleed (needs 100% height without page padding)
  const isFullBleedPage = ['campus', 'campus_twin', 'coverage', 'heatmap', 'users'].includes(activePage);

  return (
    <div className="flex h-screen h-dvh-screen w-full overflow-hidden bg-slate-100 text-slate-800 font-sans select-none">
      {/* Persistent Left Navigation Sidebar (Drawer on mobile/tablet, fixed column on lg+) */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />

      {/* Main Viewport Container */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden bg-slate-50">
        {/* Top Control Header */}
        <Header
          activePage={activePage}
          onNavigate={setActivePage}
          onSignOut={handleSignOut}
          isMobileSidebarOpen={isMobileSidebarOpen}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
        />

        {/* Dynamic Page Content Viewport */}
        <main className={`flex-1 min-h-0 overflow-x-hidden ${isFullBleedPage ? 'overflow-hidden p-0' : 'overflow-y-auto p-3 sm:p-4 md:p-5'}`}>
          {isFullBleedPage ? (
            <div className="h-full w-full">
              {renderActivePage()}
            </div>
          ) : (
            <div className="max-w-7xl mx-auto lg:h-full min-h-0">
              {renderActivePage()}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SimulationProvider>
      <AppContent />
    </SimulationProvider>
  );
}
