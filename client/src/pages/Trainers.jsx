import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Users, Phone, Mail, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../utils/api';

const specColors = {
  'Strength & Conditioning': 'from-red-500 to-orange-500',
  'Yoga & Flexibility': 'from-purple-500 to-pink-500',
  'HIIT & Cardio': 'from-green-500 to-emerald-500',
  'Nutrition & Weight Loss': 'from-yellow-500 to-amber-500',
  'Bodybuilding': 'from-blue-500 to-cyan-500',
};

export default function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/trainers').then(res => setTrainers(res.data.trainers)).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-10 h-10 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-gray-400 text-sm">{trainers.length} active trainers</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {trainers.map((t, i) => {
          const grad = specColors[t.specialization] || 'from-neon-cyan to-blue-500';
          const schedule = (() => { try { return JSON.parse(t.schedule); } catch { return {}; } })();

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 group"
            >
              {/* Avatar & Name */}
              <div className="flex items-start gap-4 mb-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${grad} flex items-center justify-center text-xl font-bold text-white flex-shrink-0 group-hover:scale-105 transition-transform`}>
                  {t.full_name.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-display text-lg font-semibold text-white">{t.full_name}</h3>
                  <p className="text-sm text-neon-cyan">{t.specialization}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    <span className="text-sm text-gray-300">{t.rating}</span>
                    <span className="text-gray-600 text-xs">•</span>
                    <span className="text-xs text-gray-400">{t.experience_years} yrs exp</span>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <p className="text-sm text-gray-400 mb-4 line-clamp-2">{t.bio}</p>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.03]">
                  <Users className="w-4 h-4 text-neon-cyan" />
                  <span className="text-sm text-gray-300">{t.member_count} members</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.03]">
                  <Clock className="w-4 h-4 text-neon-purple" />
                  <span className="text-sm text-gray-300">{t.experience_years} years</span>
                </div>
              </div>

              {/* Contact */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Phone className="w-3.5 h-3.5" /> {t.contact_phone}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Mail className="w-3.5 h-3.5" /> {t.contact_email}
                </div>
              </div>

              {/* Schedule Toggle */}
              <button onClick={() => setExpanded(expanded === t.id ? null : t.id)} className="flex items-center gap-2 text-sm text-neon-cyan hover:text-neon-cyan/80 transition-colors w-full">
                {expanded === t.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {expanded === t.id ? 'Hide Schedule' : 'View Schedule'}
              </button>

              {expanded === t.id && Object.keys(schedule).length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 space-y-1.5">
                  {Object.entries(schedule).map(([day, time]) => (
                    <div key={day} className="flex items-center justify-between p-2 rounded-lg bg-white/[0.03]">
                      <span className="text-xs text-gray-400 capitalize">{day}</span>
                      <span className="text-xs text-white font-medium">{time}</span>
                    </div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
