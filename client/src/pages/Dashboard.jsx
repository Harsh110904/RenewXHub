import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import StatCard from '../components/ui/StatCard'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ProgressBar from '../components/ui/ProgressBar'
import EnergyProductionChart from '../components/charts/EnergyProductionChart'
import EnergyMixChart from '../components/charts/EnergyMixChart'
import RenewableGrowthChart from '../components/charts/RenewableGrowthChart'

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth()
  const [renewableData, setRenewableData] = useState(null)
  const [carbonStats, setCarbonStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedState, setSelectedState] = useState('Maharashtra')
  const [states, setStates] = useState([])

  // Fetch renewable energy data
  const fetchRenewableData = async () => {
    try {
      const response = await fetch(`/api/v1/renewables/live?state=${selectedState}`)
      const data = await response.json()
      if (data.success) {
        setRenewableData(data.data)
      }
    } catch (error) {
      console.error('Error fetching renewable data:', error)
    }
  }

  // Fetch carbon statistics
  const fetchCarbonStats = async () => {
    try {
      const response = await fetch('/api/v1/carbon/factors')
      const data = await response.json()
      if (data.success) {
        setCarbonStats(data.data)
      }
    } catch (error) {
      console.error('Error fetching carbon stats:', error)
    }
  }

  // Fetch supported states
  const fetchStates = async () => {
    try {
      const response = await fetch('/api/v1/renewables/states')
      const data = await response.json()
      if (data.success) {
        setStates(data.data)
      }
    } catch (error) {
      console.error('Error fetching states:', error)
    }
  }

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await Promise.all([
        fetchRenewableData(),
        fetchCarbonStats(),
        fetchStates()
      ])
      setLoading(false)
    }
    
    loadData()
  }, [selectedState])

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchRenewableData()
    }, 30000)
    return () => clearInterval(interval)
  }, [selectedState])

  if (loading) {
    return (
      <div className="pt-20 px-4 pb-8 max-w-7xl mx-auto">
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <LoadingSpinner size="xl" />
          <motion.p 
            className="text-slate-500 dark:text-slate-400"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Loading renewable energy data...
          </motion.p>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-20 px-4 pb-8 max-w-7xl mx-auto">
      <motion.div 
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text text-transparent mb-2">
                Renewable Energy Dashboard
              </h1>
              
              {/* Welcome Message */}
              {isAuthenticated && user && (
                <motion.div 
                  className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-primary-50 to-teal-50 dark:from-primary-900/20 dark:to-teal-900/20 border border-primary-200/50 dark:border-primary-700/30"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary-500 to-teal-500 flex items-center justify-center text-white font-bold">
                      {user.name?.charAt(0)?.toUpperCase() || '👤'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Welcome back, {user.name?.split(' ')[0] || 'User'}! 👋
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Ready to track your environmental impact today?
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
              
              <p className="text-lg text-slate-600 dark:text-slate-300 mb-4">
                Track real-time renewable energy production and carbon impact across India
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Badge 
                  variant={renewableData?.source === 'weather-enhanced' ? 'success' : 'info'} 
                  icon={renewableData?.source === 'weather-enhanced' ? '🌤️' : '🔄'}
                >
                  {renewableData?.source === 'weather-enhanced' ? 'Live Weather Data' : 'Simulated Data'}
                </Badge>
                <Badge variant="purple" icon="📊">
                  {states.length} States Monitored
                </Badge>
                <Badge variant="gradient" icon="⚡" pulse>
                  Real-time Updates
                </Badge>
              </div>
            </motion.div>
          </div>
          
          <motion.div 
            className="mt-6 lg:mt-0 lg:ml-8"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex flex-col space-y-3">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Select State
              </label>
              <select 
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="glass-card bg-white/70 dark:bg-slate-800/70 px-4 py-3 rounded-xl border border-white/30 dark:border-slate-700/50 focus:ring-2 focus:ring-primary-500/50 focus:border-transparent transition-all duration-200 text-slate-800 dark:text-slate-200 font-medium min-w-[200px]"
              >
                {states.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <StatCard 
          title="Solar Generation" 
          value={renewableData ? `${renewableData.solar.generation} MW` : '0 MW'}
          change={renewableData ? Math.round((renewableData.solar.generation / renewableData.solar.capacity) * 100 - 75) : 0}
          icon="☀️"
          color="yellow"
          subtitle={renewableData ? `Capacity: ${renewableData.solar.capacity} MW` : 'Loading...'}
          loading={!renewableData}
        />
        <StatCard 
          title="Wind Generation" 
          value={renewableData ? `${renewableData.wind.generation} MW` : '0 MW'}
          change={renewableData ? Math.round((renewableData.wind.generation / renewableData.wind.capacity) * 100 - 70) : 0}
          icon="💨"
          color="blue"
          subtitle={renewableData ? `Wind Speed: ${renewableData.weather?.windSpeed?.toFixed(1) || 'N/A'} m/s` : 'Loading...'}
          loading={!renewableData}
        />
        <StatCard 
          title="Renewable Share" 
          value={renewableData ? `${renewableData.total.renewablePercentage}%` : '0%'}
          change={renewableData ? Math.round(renewableData.total.renewablePercentage - 35) : 0}
          icon="🔋"
          color="green"
          subtitle={renewableData ? `Total: ${renewableData.total.totalGeneration} MW` : 'Loading...'}
          loading={!renewableData}
        />
        <StatCard 
          title="CO₂ Offset Today" 
          value={renewableData ? `${Math.round(renewableData.carbonOffset.totalOffset / 1000)}t` : '0t'}
          change={renewableData ? 8 : 0}
          icon="🌱"
          color="emerald"
          subtitle={renewableData ? `${renewableData.carbonOffset.perMWh} kg/MWh` : 'Loading...'}
          loading={!renewableData}
        />
      </div>

      {/* Weather Impact Section */}
      {renewableData?.weather && (
        <Card className="mb-8" gradient glow>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
              <span className="mr-3 text-3xl">🌤️</span>
              Live Weather Impact
            </h2>
            <Badge variant="success" icon="📡">
              OpenWeatherMap API
            </Badge>
          </div>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            <motion.div 
              className="text-center p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-sky-50 dark:from-blue-900/20 dark:to-sky-900/20 border border-blue-200/50 dark:border-blue-700/50"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="text-4xl mb-3">🌡️</div>
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-400 mb-1">
                {renewableData.weather.temperature.toFixed(1)}°C
              </div>
              <div className="text-sm text-blue-600 dark:text-blue-300 font-medium">Temperature</div>
              <ProgressBar 
                value={Math.max(0, Math.min(50, renewableData.weather.temperature + 10))} 
                max={50} 
                color="info" 
                size="sm" 
                className="mt-3"
              />
            </motion.div>
            
            <motion.div 
              className="text-center p-6 rounded-2xl bg-gradient-to-br from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 border border-gray-200/50 dark:border-gray-700/50"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="text-4xl mb-3">☁️</div>
              <div className="text-2xl font-bold text-gray-700 dark:text-gray-400 mb-1">
                {renewableData.weather.cloudCover}%
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300 font-medium">Cloud Cover</div>
              <ProgressBar 
                value={100 - renewableData.weather.cloudCover} 
                max={100} 
                color="warning" 
                size="sm" 
                className="mt-3"
              />
            </motion.div>
            
            <motion.div 
              className="text-center p-6 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200/50 dark:border-green-700/50"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="text-4xl mb-3">💨</div>
              <div className="text-2xl font-bold text-green-700 dark:text-green-400 mb-1">
                {renewableData.weather.windSpeed.toFixed(1)} m/s
              </div>
              <div className="text-sm text-green-600 dark:text-green-300 font-medium">Wind Speed</div>
              <ProgressBar 
                value={Math.min(20, renewableData.weather.windSpeed)} 
                max={20} 
                color="success" 
                size="sm" 
                className="mt-3"
              />
            </motion.div>
            
            <motion.div 
              className="text-center p-6 rounded-2xl bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 border border-purple-200/50 dark:border-purple-700/50"
              whileHover={{ scale: 1.05, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <div className="text-4xl mb-3">💧</div>
              <div className="text-2xl font-bold text-purple-700 dark:text-purple-400 mb-1">
                {renewableData.weather.humidity}%
              </div>
              <div className="text-sm text-purple-600 dark:text-purple-300 font-medium">Humidity</div>
              <ProgressBar 
                value={renewableData.weather.humidity} 
                max={100} 
                color="primary" 
                size="sm" 
                className="mt-3"
              />
            </motion.div>
          </div>
          
          <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/10 dark:to-blue-900/10 border border-green-200/50 dark:border-green-700/30">
            <div className="flex items-center justify-center space-x-2 text-sm text-slate-600 dark:text-slate-300">
              <span className="text-green-500">✅</span>
              <span className="font-medium">Real-time weather data enhancing renewable energy calculations</span>
              <Badge variant="success" size="sm">Live</Badge>
            </div>
          </div>
        </Card>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
        <Card className="col-span-1 xl:col-span-2" gradient>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
              <span className="mr-3 text-3xl">📊</span>
              24-Hour Energy Production
            </h2>
            <div className="flex items-center space-x-2">
              <Badge variant="info" icon="⚡">Live Data</Badge>
              {renewableData && (
                <Badge 
                  variant={renewableData.source === 'weather-enhanced' ? 'success' : 'warning'} 
                  icon={renewableData.source === 'weather-enhanced' ? '🌤️' : '🔄'}
                >
                  {renewableData.source === 'weather-enhanced' ? 'Weather-Enhanced' : 'Simulated'}
                </Badge>
              )}
            </div>
          </div>
          <EnergyProductionChart loading={!renewableData} />
        </Card>

        <Card gradient>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center">
              <span className="mr-3 text-2xl">🥧</span>
              Energy Mix
            </h3>
            <Badge variant="purple" icon="📈">
              {selectedState}
            </Badge>
          </div>
          <EnergyMixChart 
            data={renewableData ? [
              { name: 'Solar', value: Math.round((renewableData.solar.generation / renewableData.total.totalGeneration) * 100), color: '#F59E0B', icon: '☀️' },
              { name: 'Wind', value: Math.round((renewableData.wind.generation / renewableData.total.totalGeneration) * 100), color: '#3B82F6', icon: '💨' },
              { name: 'Hydro', value: Math.round((renewableData.hydro.generation / renewableData.total.totalGeneration) * 100), color: '#10B981', icon: '💧' },
              { name: 'Other', value: Math.round(((renewableData.total.totalGeneration - renewableData.total.renewableGeneration) / renewableData.total.totalGeneration) * 100), color: '#6B7280', icon: '⚫' }
            ] : null}
            loading={!renewableData} 
          />
        </Card>

        <Card gradient>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center">
              <span className="mr-3 text-2xl">📈</span>
              Monthly Growth
            </h3>
            <Badge variant="gradient" icon="🎯">
              2024 Targets
            </Badge>
          </div>
          <RenewableGrowthChart loading={!renewableData} />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div 
          className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">
            Recent Activity
          </h3>
          <div className="space-y-4">
            {[
              { id: 1, type: 'solar', text: 'Peak solar generation reached at 12:30 PM', time: '2 min ago' },
              { id: 2, type: 'wind', text: 'Wind turbines operating at 78% capacity', time: '1 hour ago' },
              { id: 3, type: 'savings', text: 'You saved 12kg CO₂ this week', time: '3 hours ago' },
            ].map(item => (
              <div key={item.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                <div className={`p-2 rounded-lg ${
                  item.type === 'solar' ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' :
                  item.type === 'wind' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                  'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                }`}>
                  {item.type === 'solar' ? '☀️' : item.type === 'wind' ? '💨' : '🌱'}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{item.text}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div 
          className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: '📊', label: 'View Report', color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' },
              { icon: '⚡', label: 'Energy Tips', color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' },
              { icon: '📈', label: 'Analytics', color: 'bg-sky-100 text-sky-600 dark:bg-sky-900/30 dark:text-sky-400' },
              { icon: '⚙️', label: 'Settings', color: 'bg-slate-100 text-slate-600 dark:bg-slate-800/50 dark:text-slate-400' },
            ].map((action, index) => (
              <button 
                key={index}
                className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all hover:scale-105 ${action.color}`}
              >
                <span className="text-2xl mb-2">{action.icon}</span>
                <span className="text-sm font-medium">{action.label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
