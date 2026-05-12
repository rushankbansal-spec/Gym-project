import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const pageTitles = {
  '/': 'Dashboard',
  '/members': 'Members',
  '/plans': 'Membership Plans',
  '/trainers': 'Trainers',
  '/meals': 'Meal Plans',
  '/workouts': 'Workouts',
  '/settings': 'Settings',
};

export default function Layout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const pageTitle = pageTitles[location.pathname] || 'GymPro';

  return (
    <div className="min-h-screen relative">
      {/* Ambient glow effects */}
      <div className="ambient-glow w-96 h-96 bg-neon-cyan top-0 -left-48" />
      <div className="ambient-glow w-96 h-96 bg-neon-purple bottom-0 -right-48" />

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar - hidden on mobile unless toggled */}
      <div className={`hidden lg:block`}>
        <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
      </div>
      {mobileOpen && (
        <div className="lg:hidden fixed z-40">
          <Sidebar collapsed={false} setCollapsed={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main content */}
      <main
        className="transition-all duration-300 min-h-screen"
        style={{ marginLeft: typeof window !== 'undefined' && window.innerWidth >= 1024 ? (sidebarCollapsed ? 72 : 260) : 0 }}
      >
        <Topbar onMenuClick={() => setMobileOpen(!mobileOpen)} pageTitle={pageTitle} />
        <div className="p-4 md:p-6 relative z-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
