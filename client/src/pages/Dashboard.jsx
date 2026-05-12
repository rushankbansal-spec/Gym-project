import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, UserCheck, Dumbbell, DollarSign, TrendingUp, TrendingDown, Calendar, Clock, ArrowUpRight } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5, ease: 'easeOut' } }),
};

function StatCard({ icon: Icon, label, value, trend, trendUp, color, gradient, index }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const num = typeof value === 'number' ? value : parseInt(value) || 0;
    const duration = 1000;
    const steps = 30;
    const increment = num / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= num) { setDisplayValue(num); clearInterval(timer); }
      else setDisplayValue(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return (
    <motion.div custom={index} variants={cardVariants} initial="hidden" animate="visible" className={`glass-card p-5 ${gradient}`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <span className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-neon-green' : 'text-red-400'}`}>
            {trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-display font-bold text-white">
        {label.includes('Revenue') ? `₹${displayValue.toLocaleString()}` : displayValue.toLocaleString()}
      </p>
      <p className="text-sm text-gray-400 mt-1">{label}</p>
    </motion.div>
  );
}

const COLORS = ['#00f0ff', '#a855f7', '#22c55e', '#f97316'];

function CustomTooltip({ active, payload, label }) {
  if (active && payload?.length) {
    return (
      <div className="glass-card p-3 !rounded-lg">
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-sm font-semibold text-white">{payload[0].value}</p>
      </div>
    );
  }
  return null;
}

export default function Dashboard() {
  const { user } = useAuth();
  const isMember = user?.role === 'member';
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/dashboard/stats'), api.get('/dashboard/recent-activity')])
      .then(([statsRes, actRes]) => { setStats(statsRes.data); setActivity(actRes.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-10 h-10 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" />
      </div>
    );
  }

  const statCards = [
    { icon: Users, label: 'Total Members', value: stats?.totalMembers || 0, trend: '+12%', trendUp: true, color: 'bg-neon-cyan/20 text-neon-cyan', gradient: 'gradient-bg-cyan' },
    { icon: UserCheck, label: 'Active Members', value: stats?.activeMembers || 0, trend: '+8%', trendUp: true, color: 'bg-neon-green/20 text-neon-green', gradient: 'gradient-bg-green' },
    { icon: Dumbbell, label: 'Trainers', value: stats?.totalTrainers || 0, trend: '', trendUp: true, color: 'bg-neon-purple/20 text-neon-purple', gradient: 'gradient-bg-purple' },
    ...(!isMember ? [{ icon: DollarSign, label: 'Monthly Revenue', value: stats?.monthlyRevenue || 0, trend: '+23%', trendUp: true, color: 'bg-neon-orange/20 text-neon-orange', gradient: 'gradient-bg-orange' }] : []),
  ];

  const attendanceData = (stats?.attendanceTrend || []).slice(-14).map(d => ({
    date: new Date(d.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    count: d.count,
  }));

  const revenueData = (stats?.revenueTrend || []).map(d => ({
    month: new Date(d.month + '-01').toLocaleDateString('en-IN', { month: 'short' }),
    total: d.total,
  }));

  const membershipData = (stats?.membershipDist || []).map(d => ({
    name: d.membership_type.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()),
    value: d.count,
  }));

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <StatCard key={card.label} {...card} index={i} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Attendance Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-semibold text-white">Attendance Trend</h3>
              <p className="text-xs text-gray-400 mt-0.5">Last 14 days</p>
            </div>
            <Calendar className="w-4 h-4 text-gray-500" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={attendanceData}>
              <defs>
                <linearGradient id="colorAttendance" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="count" stroke="#00f0ff" fillOpacity={1} fill="url(#colorAttendance)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Membership Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-5">
          <h3 className="font-display font-semibold text-white mb-4">Membership Types</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={membershipData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                {membershipData.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {membershipData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-xs text-gray-400">{d.name}: {d.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Revenue Chart + Recent Members */}
      <div className={`grid grid-cols-1 ${!isMember ? 'lg:grid-cols-2' : ''} gap-4`}>
        {/* Revenue - hidden for members */}
        {!isMember && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-semibold text-white">Revenue</h3>
                <p className="text-xs text-gray-400 mt-0.5">Last 6 months</p>
              </div>
              <DollarSign className="w-4 h-4 text-gray-500" />
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" fill="#a855f7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        {/* Recent Members */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-white">Recent Members</h3>
            <a href="/members" className="text-xs text-neon-cyan flex items-center gap-1 hover:underline">View All <ArrowUpRight className="w-3 h-3" /></a>
          </div>
          <div className="space-y-3">
            {(activity?.recentMembers || []).slice(0, 6).map(m => (
              <div key={m.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-cyan/30 to-neon-purple/30 flex items-center justify-center text-xs font-bold text-white">
                  {m.full_name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{m.full_name}</p>
                  <p className="text-xs text-gray-500">{m.membership_id}</p>
                </div>
                <span className={`badge-${m.status}`}>{m.status}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
