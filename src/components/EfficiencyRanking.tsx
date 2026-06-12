import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpDown, TrendingUp, TrendingDown, Factory as FactoryIcon, Zap } from 'lucide-react';
import type { Factory } from '@/types';
import { useNavigate } from 'react-router-dom';

interface EfficiencyRankingProps {
  factories: Factory[];
  title?: string;
}

const EfficiencyRanking: React.FC<EfficiencyRankingProps> = ({ factories, title = '发电效率排名' }) => {
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const navigate = useNavigate();

  const sortedFactories = [...factories].sort((a, b) => {
    return sortOrder === 'desc' ? b.efficiency - a.efficiency : a.efficiency - b.efficiency;
  });

  const topFactories = sortedFactories.slice(0, 10);

  const maxEfficiency = Math.max(...topFactories.map(f => f.efficiency));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-card p-6 h-full"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-display font-semibold">{title}</h3>
        <button
          onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-dark-700/50 hover:bg-dark-600/50 text-sm transition-colors border border-white/10"
        >
          <ArrowUpDown className="w-4 h-4" />
          {sortOrder === 'desc' ? '效率高→低' : '效率低→高'}
        </button>
      </div>

      <div className="space-y-3">
        {topFactories.map((factory, index) => (
          <motion.div
            key={factory.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.1 * index }}
            onClick={() => navigate(`/factory/${factory.id}`)}
            className="group relative p-4 rounded-xl bg-dark-800/30 hover:bg-dark-700/50 border border-transparent hover:border-accent-500/20 cursor-pointer transition-all duration-300"
          >
            <div className="flex items-center gap-4">
              <div className={`
                w-8 h-8 rounded-lg flex items-center justify-center font-display font-bold text-sm
                ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white' :
                  index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-500 text-white' :
                  index === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-800 text-white' :
                  'bg-dark-700 text-dark-400'}
              `}>
                {index + 1}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <FactoryIcon className="w-4 h-4 text-accent-500" />
                  <span className="font-medium truncate">{factory.name}</span>
                </div>
                <div className="flex items-center gap-4 text-sm text-dark-500">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" />
                    {factory.efficiency} kWh/吨
                  </span>
                  <span>日处理 {factory.todayWaste} 吨</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-32 h-2 bg-dark-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(factory.efficiency / maxEfficiency) * 100}%` }}
                    transition={{ duration: 0.8, delay: 0.2 + index * 0.05 }}
                    className={`h-full rounded-full ${
                      factory.efficiency > 580 ? 'bg-gradient-to-r from-success-500 to-success-400' :
                      factory.efficiency > 520 ? 'bg-gradient-to-r from-warning-500 to-warning-400' :
                      'bg-gradient-to-r from-danger-500 to-danger-400'
                    }`}
                  />
                </div>

                {factory.efficiency > 550 ? (
                  <TrendingUp className="w-5 h-5 text-success-500" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-warning-500" />
                )}
              </div>
            </div>

            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-0 group-hover:h-3/4 rounded-r transition-all duration-300"
              style={{
                backgroundColor: factory.efficiency > 580 ? '#10B981' : factory.efficiency > 520 ? '#F59E0B' : '#EF4444',
              }}
            />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default EfficiencyRanking;
