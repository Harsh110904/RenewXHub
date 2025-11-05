import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

const CarbonTrendChart = ({ data, loading = false, target = 15 }) => {
  // Generate sample data if no data provided
  const chartData = data || [
    { date: 'Mon', emissions: 18.5, target: 15, saved: 2.3 },
    { date: 'Tue', emissions: 16.2, target: 15, saved: 3.1 },
    { date: 'Wed', emissions: 14.8, target: 15, saved: 4.2 },
    { date: 'Thu', emissions: 17.1, target: 15, saved: 2.8 },
    { date: 'Fri', emissions: 13.9, target: 15, saved: 5.1 },
    { date: 'Sat', emissions: 12.4, target: 15, saved: 6.2 },
    { date: 'Sun', emissions: 11.8, target: 15, saved: 7.1 }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const emissions = payload.find(p => p.dataKey === 'emissions')?.value || 0;
      const saved = payload.find(p => p.dataKey === 'saved')?.value || 0;
      
      return (
        <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-lg p-4 rounded-xl shadow-2xl border border-white/20 dark:border-slate-700/50">
          <p className="font-semibold text-slate-800 dark:text-white mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-sm text-red-600 dark:text-red-400">
              <span className="font-medium">Emissions:</span> {emissions} kg CO₂
            </p>
            <p className="text-sm text-green-600 dark:text-green-400">
              <span className="font-medium">CO₂ Saved:</span> {saved} kg
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              <span className="font-medium">Target:</span> {target} kg CO₂
            </p>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-600 mt-2 pt-2">
            <p className={`text-sm font-semibold ${emissions <= target ? 'text-green-600' : 'text-amber-600'}`}>
              {emissions <= target ? '✅ Target Met!' : '⚠️ Above Target'}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-pulse space-y-4 w-full">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
          <div className="space-y-2">
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded"></div>
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-4/5"></div>
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-3/5"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="h-64"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id="emissionsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#EF4444" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.3} />
          
          <XAxis 
            dataKey="date" 
            stroke="#64748B"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          
          <YAxis 
            stroke="#64748B"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}kg`}
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          <ReferenceLine 
            y={target} 
            stroke="#10B981" 
            strokeDasharray="5 5" 
            strokeWidth={2}
            label={{ value: "Target", position: "topRight" }}
          />
          
          <Line
            type="monotone"
            dataKey="emissions"
            stroke="#EF4444"
            strokeWidth={3}
            dot={{ fill: '#EF4444', strokeWidth: 2, r: 6 }}
            activeDot={{ r: 8, stroke: '#EF4444', strokeWidth: 2, fill: '#FEE2E2' }}
            name="Daily Emissions"
          />
          
          <Line
            type="monotone"
            dataKey="saved"
            stroke="#10B981"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
            name="CO₂ Saved"
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default CarbonTrendChart;