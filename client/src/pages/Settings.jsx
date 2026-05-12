import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon, User, Bell, Shield, Database, Download, Palette } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

function ToggleSwitch({ defaultOn = false }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button onClick={() => setOn(!on)} className={`relative w-10 h-5 rounded-full transition-all ${on ? 'bg-neon-cyan' : 'bg-gray-600'}`}>
      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${on ? 'left-5' : 'left-0.5'}`} />
    </button>
  );
}

export default function Settings() {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();

  const sections = [
    {
      title: 'Appearance', icon: Palette,
      items: [
        { label: 'Dark Mode', description: 'Toggle between dark and light theme',
          action: (
            <button onClick={toggleTheme} className={`relative w-12 h-6 rounded-full transition-all ${isDark ? 'bg-neon-cyan' : 'bg-gray-600'}`}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all flex items-center justify-center ${isDark ? 'left-6' : 'left-0.5'}`}>
                {isDark ? <Moon className="w-3 h-3 text-dark-900" /> : <Sun className="w-3 h-3 text-gray-600" />}
              </div>
            </button>
          ),
        },
      ],
    },
    {
      title: 'Profile', icon: User,
      items: [
        { label: 'Full Name', description: user?.full_name || 'Admin User', action: <span className="text-sm text-gray-400">Edit →</span> },
        { label: 'Email', description: user?.email || 'admin@gympro.com', action: <span className="text-sm text-gray-400">Edit →</span> },
        { label: 'Role', description: user?.role || 'admin', action: <span className="badge-active capitalize">{user?.role || 'admin'}</span> },
      ],
    },
    {
      title: 'Notifications', icon: Bell,
      items: [
        { label: 'Email Notifications', description: 'Receive updates via email', action: <ToggleSwitch defaultOn /> },
        { label: 'Push Notifications', description: 'Browser push notifications', action: <ToggleSwitch defaultOn={false} /> },
        { label: 'Payment Alerts', description: 'Overdue payment reminders', action: <ToggleSwitch defaultOn /> },
      ],
    },
    {
      title: 'Data & Export', icon: Database,
      items: [
        { label: 'Export Members', description: 'Download all member data as CSV', action: <button className="btn-secondary text-xs flex items-center gap-1"><Download className="w-3 h-3" /> Export</button> },
        { label: 'Backup Database', description: 'Create a full database backup', action: <button className="btn-secondary text-xs flex items-center gap-1"><Database className="w-3 h-3" /> Backup</button> },
      ],
    },
    {
      title: 'Security', icon: Shield,
      items: [
        { label: 'Change Password', description: 'Update your account password', action: <button className="btn-secondary text-xs">Change</button> },
        { label: 'Two-Factor Auth', description: 'Add an extra layer of security', action: <ToggleSwitch defaultOn={false} /> },
      ],
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {sections.map((section, i) => (
        <motion.div key={section.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <section.icon className="w-5 h-5 text-neon-cyan" />
            <h3 className="font-display text-lg font-semibold text-white">{section.title}</h3>
          </div>
          <div className="space-y-4">
            {section.items.map(item => (
              <div key={item.label} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                <div>
                  <p className="text-sm font-medium text-white">{item.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>
                </div>
                {item.action}
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
