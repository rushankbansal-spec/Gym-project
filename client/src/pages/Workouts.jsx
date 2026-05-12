import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Dumbbell, Timer, Flame, BarChart3, ChevronRight } from 'lucide-react';
import api from '../utils/api';

const muscleGroups = ['All', 'Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const diffColors = { beginner: 'text-green-400 bg-green-400/15', intermediate: 'text-yellow-400 bg-yellow-400/15', advanced: 'text-red-400 bg-red-400/15' };
const muscleColors = { Chest: 'from-red-500 to-rose-600', Back: 'from-blue-500 to-indigo-600', Legs: 'from-green-500 to-emerald-600', Shoulders: 'from-purple-500 to-violet-600', Arms: 'from-orange-500 to-amber-600', Core: 'from-cyan-500 to-teal-600' };

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMuscle, setActiveMuscle] = useState('All');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    setLoading(true);
    const params = activeMuscle !== 'All' ? { muscle_group: activeMuscle } : {};
    api.get('/workouts', { params }).then(res => setWorkouts(res.data.workouts)).catch(console.error).finally(() => setLoading(false));
  }, [activeMuscle]);

  const sortedWorkouts = [...workouts].sort((a, b) => dayOrder.indexOf(a.day_of_week) - dayOrder.indexOf(b.day_of_week));

  return (
    <div className="space-y-6">
      {/* Muscle Group Tabs */}
      <div className="flex flex-wrap gap-2">
        {muscleGroups.map(mg => (
          <button key={mg} onClick={() => setActiveMuscle(mg)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeMuscle === mg ? 'bg-gradient-to-r from-neon-cyan/20 to-neon-blue/10 text-neon-cyan border border-neon-cyan/30' : 'glass text-gray-400 hover:text-white'
            }`}
          >
            {mg}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-[40vh]"><div className="w-10 h-10 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {sortedWorkouts.map((w, i) => {
            const grad = muscleColors[w.muscle_group] || 'from-neon-cyan to-blue-500';
            const isExpanded = expandedId === w.id;

            return (
              <motion.div
                key={w.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card p-6"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${grad} flex items-center justify-center`}>
                        <Dumbbell className="w-4 h-4 text-white" />
                      </div>
                      <h3 className="font-display text-lg font-semibold text-white">{w.name}</h3>
                    </div>
                    <p className="text-sm text-gray-400">{w.day_of_week} • {w.muscle_group}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${diffColors[w.difficulty]}`}>{w.difficulty}</span>
                </div>

                {/* Meta */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="flex items-center gap-1.5 p-2 rounded-lg bg-white/[0.03]">
                    <BarChart3 className="w-3.5 h-3.5 text-neon-cyan" />
                    <span className="text-xs text-gray-300">{w.exercises.length} exercises</span>
                  </div>
                  <div className="flex items-center gap-1.5 p-2 rounded-lg bg-white/[0.03]">
                    <Timer className="w-3.5 h-3.5 text-neon-purple" />
                    <span className="text-xs text-gray-300">{w.duration_minutes} min</span>
                  </div>
                  <div className="flex items-center gap-1.5 p-2 rounded-lg bg-white/[0.03]">
                    <Flame className="w-3.5 h-3.5 text-neon-orange" />
                    <span className="text-xs text-gray-300">~{w.duration_minutes * 8} cal</span>
                  </div>
                </div>

                {/* Trainer */}
                {w.trainer_name && (
                  <p className="text-xs text-gray-500 mb-3">Trainer: <span className="text-gray-300">{w.trainer_name}</span></p>
                )}

                {/* Exercises List */}
                <button onClick={() => setExpandedId(isExpanded ? null : w.id)} className="flex items-center gap-1 text-sm text-neon-cyan hover:text-neon-cyan/80 transition-colors mb-3">
                  <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                  {isExpanded ? 'Hide Exercises' : 'View Exercises'}
                </button>

                {isExpanded && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-2">
                    {w.exercises.map((ex, j) => (
                      <div key={j} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03]">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center text-xs font-bold text-gray-400">
                            {j + 1}
                          </div>
                          <span className="text-sm text-white font-medium">{ex.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400">{ex.sets} × {ex.reps}</span>
                          {ex.rest_seconds && <span className="text-xs text-gray-600">{ex.rest_seconds}s rest</span>}
                        </div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
