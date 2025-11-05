import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const RenewableGrowthChart = ({ data, loading = false }) => {
  // Generate sample data if no data provided
  const chartData = data || [
    { month: 'Jan', solar: 2800, wind: 3200, hydro: 2100, target: 8500 },
    { month: 'Feb', solar: 3100, wind: 3400, hydro: 2050, target: 8500 },
    { month: 'Mar', solar: 3600, wind: 3100, hydro: 2200, target: 8500 },
    { month: 'Apr', solar: 4200, wind: 2900, hydro: 2300, target: 8500 },
    { month: 'May', solar: 4800, wind: 2600, hydro: 2400, target: 8500 },
    { month: 'Jun', solar: 4500, wind: 3800, hydro: 2200, target: 8500 },
    { month: 'Jul', solar: 4200, wind: 4200, hydro: 2100, target: 8500 },
    { month: 'Aug', solar: 4000, wind: 4500, hydro: 2300, target: 8500 },
    { month: 'Sep', solar: 4300, wind: 4100, hydro: 2400, target: 8500 },
    { month: 'Oct', solar: 4600, wind: 3700, hydro: 2500, target: 8500 },
    { month: 'Nov', solar: 4200, wind: 3900, hydro: 2600, target: 8500 },
    { month: 'Dec', solar: 3800, wind: 4100, hydro: 2700, target: 8500 }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const total = payload.reduce((sum, item) => {
        if (item.dataKey !== 'target') {
          return sum + (item.value || 0);
        }
        return sum;
      }, 0);
      
      const target = payload.find(p => p.dataKey === 'target')?.value || 0;
      const achievement = ((total / target) * 100).toFixed(1);

      return (
        <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-lg p-4 rounded-xl shadow-2xl border border-white/20 dark:border-slate-700/50">
          <p className="font-semibold text-slate-800 dark:text-white mb-2">{label} 2024</p>
          <div className="space-y-1">
            {payload.map((entry, index) => {
              if (entry.dataKey === 'target') return null;
              return (
                <p key={index} className="text-sm" style={{ color: entry.color }}>
                  <span className="font-medium capitalize">{entry.dataKey}:</span> {entry.value} MW
                </p>
              );
            })}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-600 mt-2 pt-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Total: {total} MW
            </p>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Target: {target} MW
            </p>
            <p className={`text-sm font-bold ${achievement >= 100 ? 'text-green-600' : 'text-amber-600'}`}>
              Achievement: {achievement}%
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-pulse space-y-4 w-full">
          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
          <div className="flex space-x-2 h-40">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="flex-1 bg-slate-200 dark:bg-slate-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="h-80"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id="solarBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FCD34D" stopOpacity={0.9}/>
              <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.7}/>
            </linearGradient>
            <linearGradient id="windBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.9}/>
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.7}/>
            </linearGradient>
            <linearGradient id="hydroBarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34D399" stopOpacity={0.9}/>
              <stop offset="95%" stopColor="#10B981" stopOpacity={0.7}/>
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.3} />
          
          <XAxis 
            dataKey="month" 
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
            tickFormatter={(value) => `${value/1000}GW`}
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="rect"
          />
          
          <Bar 
            dataKey="solar" 
            stackId="renewable"
            fill="url(#solarBarGradient)"
            name="Solar"
            radius={[0, 0, 0, 0]}
          />
          
          <Bar 
            dataKey="wind" 
            stackId="renewable"
            fill="url(#windBarGradient)"
            name="Wind"
            radius={[0, 0, 0, 0]}
          />
          
          <Bar 
            dataKey="hydro" 
            stackId="renewable"
            fill="url(#hydroBarGradient)"
            name="Hydro"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default RenewableGrowthChart;