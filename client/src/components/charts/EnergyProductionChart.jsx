import { motion } from 'framer-motion';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

const EnergyProductionChart = ({ data, loading = false }) => {
  // Generate sample data if no data provided
  const chartData = data || [
    { time: '00:00', solar: 0, wind: 850, hydro: 1200, total: 2050 },
    { time: '03:00', solar: 0, wind: 920, hydro: 1180, total: 2100 },
    { time: '06:00', solar: 150, wind: 780, hydro: 1220, total: 2150 },
    { time: '09:00', solar: 1200, wind: 650, hydro: 1150, total: 3000 },
    { time: '12:00', solar: 2800, wind: 580, hydro: 1100, total: 4480 },
    { time: '15:00', solar: 2200, wind: 720, hydro: 1080, total: 4000 },
    { time: '18:00', solar: 800, wind: 890, hydro: 1200, total: 2890 },
    { time: '21:00', solar: 0, wind: 950, hydro: 1250, total: 2200 }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-lg p-4 rounded-xl shadow-2xl border border-white/20 dark:border-slate-700/50">
          <p className="font-semibold text-slate-800 dark:text-white mb-2">{`Time: ${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              <span className="font-medium capitalize">{entry.dataKey}:</span> {entry.value} MW
            </p>
          ))}
          <div className="border-t border-slate-200 dark:border-slate-600 mt-2 pt-2">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Total: {payload.find(p => p.dataKey === 'total')?.value || 0} MW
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
          <div className="space-y-2">
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded"></div>
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-4/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="h-80"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id="solarGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FCD34D" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#FCD34D" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60A5FA" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#60A5FA" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="hydroGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#34D399" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#34D399" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.3} />
          
          <XAxis 
            dataKey="time" 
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
            tickFormatter={(value) => `${value}MW`}
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="circle"
          />
          
          <Area
            type="monotone"
            dataKey="hydro"
            stackId="1"
            stroke="#10B981"
            fill="url(#hydroGradient)"
            strokeWidth={2}
            name="Hydro"
          />
          
          <Area
            type="monotone"
            dataKey="wind"
            stackId="1"
            stroke="#3B82F6"
            fill="url(#windGradient)"
            strokeWidth={2}
            name="Wind"
          />
          
          <Area
            type="monotone"
            dataKey="solar"
            stackId="1"
            stroke="#F59E0B"
            fill="url(#solarGradient)"
            strokeWidth={2}
            name="Solar"
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default EnergyProductionChart;