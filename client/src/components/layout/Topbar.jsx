import { useState } from 'react';
import { Search, Bell, Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function Topbar({ onMenuClick, pageTitle }) {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [showNotifs, setShowNotifs] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifications = [
    { id: 1, title: 'New Member', message: 'Aarav Patel just registered', time: '5m ago', type: 'info' },
    { id: 2, title: 'Payment Received', message: '₹4,999 from Priya Singh', time: '1h ago', type: 'success' },
    { id: 3, title: 'Membership Expiring', message: '3 memberships expire today', time: '2h ago', type: 'warning' },
  ];

  return (
    <header className="glass sticky top-0 z-30 h-16 flex items-center justify-between px-4 md:px-6">
      {/* Left side */}
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors">
          <Menu className="w-5 h-5 text-gray-400" />
        </button>
        <h1 className="font-display font-semibold text-lg md:text-xl text-white">{pageTitle || 'Dashboard'}</h1>
      </div>

      {/* Search */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search members, trainers..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="glass-input w-full pl-10 pr-4 py-2 text-sm"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-white">
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className="relative">
          <button onClick={() => setShowNotifs(!showNotifs)} className="p-2 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-white relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-neon-cyan rounded-full"></span>
          </button>

          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 top-12 w-80 glass-card p-4 z-50"
              >
                <h3 className="text-sm font-semibold text-white mb-3">Notifications</h3>
                <div className="space-y-3">
                  {notifications.map(n => (
                    <div key={n.id} className="flex gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                      <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${n.type === 'success' ? 'bg-neon-green' : n.type === 'warning' ? 'bg-yellow-400' : 'bg-neon-cyan'}`} />
                      <div>
                        <p className="text-sm font-medium text-white">{n.title}</p>
                        <p className="text-xs text-gray-400">{n.message}</p>
                        <p className="text-xs text-gray-600 mt-1">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center text-xs font-bold text-dark-900 ml-2">
          {user?.full_name?.charAt(0) || 'A'}
        </div>
      </div>
    </header>
  );
}
