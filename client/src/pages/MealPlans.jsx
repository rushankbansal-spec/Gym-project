import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Flame, Beef, Wheat, Droplets, Coffee, Sun, Cookie, Moon, Target } from 'lucide-react';
import api from '../utils/api';

const goalTabs = [
  { key: '', label: 'All Plans', icon: Target },
  { key: 'weight_loss', label: 'Weight Loss', icon: Flame },
  { key: 'muscle_gain', label: 'Muscle Gain', icon: Beef },
  { key: 'maintenance', label: 'Maintenance', icon: Droplets },
];

const mealIcons = { breakfast: Coffee, lunch: Sun, snacks: Cookie, dinner: Moon };
const mealColors = { breakfast: 'text-yellow-400', lunch: 'text-orange-400', snacks: 'text-green-400', dinner: 'text-blue-400' };

export default function MealPlans() {
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeGoal, setActiveGoal] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = activeGoal ? { goal_type: activeGoal } : {};
    api.get('/meals', { params }).then(res => setMeals(res.data.meals)).catch(console.error).finally(() => setLoading(false));
  }, [activeGoal]);

  return (
    <div className="space-y-6">
      {/* Goal Tabs */}
      <div className="flex flex-wrap gap-2">
        {goalTabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveGoal(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              activeGoal === tab.key
                ? 'bg-gradient-to-r from-neon-cyan/20 to-neon-blue/10 text-neon-cyan border border-neon-cyan/30'
                : 'glass text-gray-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-[40vh]"><div className="w-10 h-10 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" /></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {meals.map((meal, i) => (
            <motion.div
              key={meal.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-white">{meal.name}</h3>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    meal.goal_type === 'weight_loss' ? 'bg-red-500/15 text-red-400' :
                    meal.goal_type === 'muscle_gain' ? 'bg-blue-500/15 text-blue-400' :
                    'bg-green-500/15 text-green-400'
                  }`}>
                    {meal.goal_type.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">{meal.total_calories}</p>
                  <p className="text-xs text-gray-500">calories</p>
                </div>
              </div>

              {/* Macro Bars */}
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { label: 'Protein', value: meal.protein_g, unit: 'g', color: 'bg-neon-cyan', max: 250 },
                  { label: 'Carbs', value: meal.carbs_g, unit: 'g', color: 'bg-neon-purple', max: 400 },
                  { label: 'Fats', value: meal.fats_g, unit: 'g', color: 'bg-neon-orange', max: 150 },
                ].map(macro => (
                  <div key={macro.label} className="text-center">
                    <p className="text-lg font-bold text-white">{macro.value}{macro.unit}</p>
                    <p className="text-xs text-gray-500 mb-1">{macro.label}</p>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min((macro.value / macro.max) * 100, 100)}%` }} transition={{ delay: 0.5 + i * 0.1, duration: 0.8 }} className={`h-full rounded-full ${macro.color}`} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Meals */}
              <div className="space-y-3">
                {['breakfast', 'lunch', 'snacks', 'dinner'].map(mealTime => {
                  const Icon = mealIcons[mealTime];
                  const items = meal[mealTime] || [];
                  return (
                    <div key={mealTime} className="p-3 rounded-xl bg-white/[0.03]">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className={`w-4 h-4 ${mealColors[mealTime]}`} />
                        <span className="text-sm font-medium text-white capitalize">{mealTime}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {items.map((item, j) => (
                          <span key={j} className="text-xs px-2 py-1 rounded-lg bg-white/5 text-gray-300">{item}</span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
