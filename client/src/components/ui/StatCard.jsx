import { motion } from 'framer-motion';
import Card from './Card';

const StatCard = ({ 
  title, 
  value, 
  change, 
  icon, 
  color = 'blue',
  trend = 'up',
  subtitle,
  loading = false,
  onClick
}) => {
  const colorClasses = {
    blue: 'from-blue-500 to-cyan-500',
    green: 'from-green-500 to-emerald-500',
    yellow: 'from-yellow-500 to-orange-500',
    purple: 'from-purple-500 to-pink-500',
    red: 'from-red-500 to-rose-500',
    emerald: 'from-emerald-500 to-teal-500'
  };

  const iconBgClasses = {
    blue: 'bg-gradient-to-br from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 text-blue-600 dark:text-blue-400',
    green: 'bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 text-green-600 dark:text-green-400',
    yellow: 'bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 text-yellow-600 dark:text-yellow-400',
    purple: 'bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 text-purple-600 dark:text-purple-400',
    red: 'bg-gradient-to-br from-red-100 to-rose-100 dark:from-red-900/30 dark:to-rose-900/30 text-red-600 dark:text-red-400',
    emerald: 'bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 text-emerald-600 dark:text-emerald-400'
  };

  if (loading) {
    return (
      <Card className="animate-pulse">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24 mb-2"></div>
            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-16 mb-1"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-20"></div>
          </div>
          <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
        </div>
      </Card>
    );
  }

  return (
    <Card 
      className={`relative overflow-hidden group ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
      whileHover={onClick ? { scale: 1.02 } : {}}
      whileTap={onClick ? { scale: 0.98 } : {}}
    >
      {/* Background Gradient Overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses[color]} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
      
      <div className="relative flex justify-between items-start">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
            {title}
          </p>
          
          <div className="flex items-baseline space-x-2 mb-2">
            <motion.p 
              className="text-3xl font-bold text-slate-800 dark:text-white"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              {value}
            </motion.p>
            
            {change !== undefined && (
              <motion.span 
                className={`inline-flex items-center text-sm font-medium px-2 py-1 rounded-full ${
                  change > 0 
                    ? 'text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-900/30' 
                    : change < 0 
                    ? 'text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-900/30'
                    : 'text-slate-700 bg-slate-100 dark:text-slate-400 dark:bg-slate-900/30'
                }`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4, type: "spring", stiffness: 300 }}
              >
                {change > 0 ? '↗' : change < 0 ? '↘' : '→'} {Math.abs(change)}%
              </motion.span>
            )}
          </div>
          
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
        
        <motion.div 
          className={`p-3 rounded-xl ${iconBgClasses[color]} shadow-lg`}
          whileHover={{ rotate: 5, scale: 1.1 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <span className="text-2xl">{icon}</span>
        </motion.div>
      </div>
      
      {/* Animated Border */}
      <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r ${colorClasses[color]} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left`} />
    </Card>
  );
};

export default StatCard;