import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, Star, Crown, Zap, Sparkles } from 'lucide-react';
import api from '../utils/api';

const planIcons = { 'Basic': Zap, 'Standard': Star, 'Premium': Crown, 'Personal Training': Sparkles };
const planGlows = { 'Basic': 'from-blue-400 to-blue-600', 'Standard': 'from-neon-cyan to-blue-500', 'Premium': 'from-neon-purple to-pink-500', 'Personal Training': 'from-yellow-400 to-orange-500' };

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [annual, setAnnual] = useState(false);

  useEffect(() => {
    api.get('/plans').then(res => setPlans(res.data.plans)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-10 h-10 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl md:text-4xl font-bold gradient-text mb-3">
          Choose Your Plan
        </motion.h2>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-gray-400">
          Select the perfect membership plan for your fitness journey
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="flex items-center justify-center gap-3 mt-6">
          <span className={`text-sm ${!annual ? 'text-white' : 'text-gray-500'}`}>Monthly</span>
          <button onClick={() => setAnnual(!annual)} className={`relative w-12 h-6 rounded-full transition-all ${annual ? 'bg-neon-cyan' : 'bg-gray-600'}`}>
            <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all ${annual ? 'left-6' : 'left-0.5'}`} />
          </button>
          <span className={`text-sm ${annual ? 'text-white' : 'text-gray-500'}`}>Annual <span className="text-neon-green text-xs">Save 20%</span></span>
        </motion.div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 max-w-6xl mx-auto">
        {plans.map((plan, i) => {
          const Icon = planIcons[plan.name] || Zap;
          const glow = planGlows[plan.name] || 'from-neon-cyan to-blue-500';
          const price = annual ? Math.round(plan.price * 12 * 0.8) : plan.price;

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className={`glass-card p-6 relative overflow-hidden ${plan.is_popular ? 'ring-1 ring-neon-cyan/30' : ''}`}
            >
              {plan.is_popular && (
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-bold bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30">
                  POPULAR
                </div>
              )}

              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${glow} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>

              <h3 className="font-display text-xl font-bold text-white mb-1">{plan.name}</h3>
              <p className="text-xs text-gray-500 mb-4">{plan.duration_months} month{plan.duration_months > 1 ? 's' : ''}</p>

              <div className="mb-6">
                <span className="text-3xl font-display font-bold text-white">₹{price.toLocaleString()}</span>
                <span className="text-gray-500 text-sm">/{annual ? 'year' : 'mo'}</span>
              </div>

              <ul className="space-y-3 mb-6">
                {(plan.features || []).map((f, j) => (
                  <li key={j} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-neon-green flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-300">{f}</span>
                  </li>
                ))}
              </ul>

              <button className={`w-full py-2.5 rounded-lg font-medium text-sm transition-all ${plan.is_popular ? 'btn-primary' : 'btn-secondary'}`}>
                Get Started
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Comparison Table */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="glass-card p-6 max-w-6xl mx-auto overflow-x-auto">
        <h3 className="font-display text-xl font-semibold text-white mb-4">Plan Comparison</h3>
        <table className="w-full min-w-[600px]">
          <thead>
            <tr className="border-b border-white/10">
              <th className="text-left py-3 px-4 text-sm text-gray-400">Feature</th>
              {plans.map(p => <th key={p.id} className="text-center py-3 px-4 text-sm font-semibold text-white">{p.name}</th>)}
            </tr>
          </thead>
          <tbody>
            {['Gym Floor Access', 'Group Classes', 'Personal Trainer', 'Custom Meal Plan', 'Progress Tracking', '24/7 Support', 'Sauna Access', 'Guest Passes'].map(feat => (
              <tr key={feat} className="border-b border-white/5">
                <td className="py-3 px-4 text-sm text-gray-300">{feat}</td>
                {plans.map((p, i) => (
                  <td key={p.id} className="text-center py-3 px-4">
                    {(p.features || []).some(f => f.toLowerCase().includes(feat.toLowerCase().split(' ')[0])) || i >= plans.indexOf(plans.find(pp => (pp.features || []).some(f => f.toLowerCase().includes(feat.toLowerCase().split(' ')[0])))) && plans.find(pp => (pp.features || []).some(f => f.toLowerCase().includes(feat.toLowerCase().split(' ')[0])))
                      ? <Check className="w-4 h-4 text-neon-green mx-auto" />
                      : <span className="text-gray-600">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
