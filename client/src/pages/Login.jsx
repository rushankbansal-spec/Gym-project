import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Mail, Lock, Eye, EyeOff, ArrowRight, User, UserCog, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('member');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(email, password, fullName, role);
      }
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const roleOptions = [
    { value: 'member', label: 'Member', icon: User, color: 'from-neon-cyan to-blue-500' },
    { value: 'trainer', label: 'Trainer', icon: UserCog, color: 'from-neon-purple to-pink-500' },
    { value: 'admin', label: 'Admin', icon: Shield, color: 'from-neon-green to-emerald-500' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute w-[500px] h-[500px] bg-neon-cyan/10 rounded-full blur-[120px] -top-48 -left-48 animate-float" />
      <div className="absolute w-[400px] h-[400px] bg-neon-purple/10 rounded-full blur-[120px] -bottom-32 -right-32 animate-float" style={{ animationDelay: '3s' }} />
      <div className="absolute w-[300px] h-[300px] bg-neon-green/5 rounded-full blur-[100px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-blue flex items-center justify-center shadow-lg shadow-neon-cyan/20"
          >
            <Zap className="w-8 h-8 text-dark-900" />
          </motion.div>
          <h1 className="font-display text-3xl font-bold gradient-text">GymPro</h1>
          <p className="text-gray-400 mt-2 text-sm">Premium Gym Management Platform</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          {/* Toggle */}
          <div className="flex bg-white/5 rounded-xl p-1 mb-6">
            <button onClick={() => setIsLogin(true)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${isLogin ? 'bg-gradient-to-r from-neon-cyan/20 to-neon-blue/10 text-neon-cyan' : 'text-gray-400'}`}>
              Sign In
            </button>
            <button onClick={() => setIsLogin(false)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${!isLogin ? 'bg-gradient-to-r from-neon-purple/20 to-neon-pink/10 text-neon-purple' : 'text-gray-400'}`}>
              Sign Up
            </button>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <label className="block text-xs text-gray-400 mb-1.5 font-medium">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="John Doe" className="glass-input w-full pl-10 pr-4 py-2.5 text-sm" required={!isLogin} />
                </div>
              </motion.div>
            )}

            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@gympro.com" className="glass-input w-full pl-10 pr-4 py-2.5 text-sm" required />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1.5 font-medium">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="glass-input w-full pl-10 pr-10 py-2.5 text-sm" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {!isLogin && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <label className="block text-xs text-gray-400 mb-2 font-medium">Role</label>
                <div className="grid grid-cols-3 gap-2">
                  {roleOptions.map(opt => (
                    <button key={opt.value} type="button" onClick={() => setRole(opt.value)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition-all ${role === opt.value ? `border-transparent bg-gradient-to-br ${opt.color} bg-opacity-20` : 'border-white/10 hover:border-white/20'}`}>
                      <opt.icon className={`w-5 h-5 ${role === opt.value ? 'text-white' : 'text-gray-400'}`} />
                      <span className={`text-xs font-medium ${role === opt.value ? 'text-white' : 'text-gray-400'}`}>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2 disabled:opacity-50">
              {loading ? (
                <div className="w-5 h-5 border-2 border-dark-900/30 border-t-dark-900 rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {isLogin && (
            <div className="mt-4 pt-4 border-t border-white/5">
              <p className="text-xs text-gray-500 text-center">Demo: admin@gympro.com / admin123</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
