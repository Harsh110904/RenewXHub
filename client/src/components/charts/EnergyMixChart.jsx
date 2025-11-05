import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend
} from 'recharts';

const EnergyMixChart = ({ data, loading = false }) => {
  // Generate sample data if no data provided
  const chartData = data || [
    { name: 'Solar', value: 35, color: '#F59E0B', icon: '☀️' },
    { name: 'Wind', value: 28, color: '#3B82F6', icon: '💨' },
    { name: 'Hydro', value: 22, color: '#10B981', icon: '💧' },
    { name: 'Coal', value: 12, color: '#6B7280', icon: '⚫' },
    { name: 'Nuclear', value: 3, color: '#8B5CF6', icon: '⚛️' }
  ];

  const RADIAN = Math.PI / 180;
  
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null; // Don't show label for small slices

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
        className="drop-shadow-lg"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-lg p-4 rounded-xl shadow-2xl border border-white/20 dark:border-slate-700/50">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-2xl">{data.icon}</span>
            <span className="font-semibold text-slate-800 dark:text-white">{data.name}</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <span className="font-medium">Share:</span> {data.value}%
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <span className="font-medium">Generation:</span> {Math.round(data.value * 45)} MW
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }) => {
    return (
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {payload.map((entry, index) => (
          <motion.div
            key={index}
            className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <span className="text-lg">{chartData[index]?.icon}</span>
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {entry.value}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {chartData[index]?.value}%
            </span>
          </motion.div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-4 border-slate-200 dark:border-slate-700 border-t-primary-500"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="h-80"
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="45%"
            labelLine={false}
            label={renderCustomizedLabel}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
            animationBegin={0}
            animationDuration={1000}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color}
                stroke="rgba(255,255,255,0.2)"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend content={<CustomLegend />} />
        </PieChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default EnergyMixChart;