import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import ProgressBar from '../components/ui/ProgressBar'
import CarbonTrendChart from '../components/charts/CarbonTrendChart'

const InputField = ({ label, name, type = 'text', value, onChange, min, icon, description, ...props }) => (
  <motion.div 
    className="space-y-3"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center">
      <span className="mr-2 text-lg">{icon}</span>
      {label}
    </label>
    <input
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      min={min}
      step={type === 'number' ? '0.1' : undefined}
      className="w-full glass-card bg-white/70 dark:bg-slate-800/70 px-4 py-4 rounded-xl border border-white/30 dark:border-slate-700/50 focus:ring-2 focus:ring-primary-500/50 focus:border-transparent transition-all duration-200 text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 font-medium"
      {...props}
    />
    {description && (
      <p className="text-xs text-slate-500 dark:text-slate-400 ml-6">{description}</p>
    )}
  </motion.div>
)

const SelectField = ({ label, name, value, onChange, options, icon, description }) => (
  <motion.div 
    className="space-y-3"
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center">
      <span className="mr-2 text-lg">{icon}</span>
      {label}
    </label>
    <select
      name={name}
      value={value}
      onChange={onChange}
      className="w-full glass-card bg-white/70 dark:bg-slate-800/70 px-4 py-4 rounded-xl border border-white/30 dark:border-slate-700/50 focus:ring-2 focus:ring-primary-500/50 focus:border-transparent transition-all duration-200 text-slate-800 dark:text-slate-200 font-medium"
    >
      {options.map(option => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    {description && (
      <p className="text-xs text-slate-500 dark:text-slate-400 ml-6">{description}</p>
    )}
  </motion.div>
)

const DietOption = ({ value, label, icon, selected, onChange }) => (
  <label className={`flex items-center space-x-3 p-4 rounded-xl cursor-pointer transition-colors ${
    selected 
      ? 'bg-gradient-to-r from-primary-500/10 to-secondary-500/10 border border-primary-500/20' 
      : 'bg-white/50 dark:bg-slate-800/30 border border-white/20 dark:border-slate-700/50 hover:bg-slate-50/50 dark:hover:bg-slate-800/50'
  }`}>
    <input
      type="radio"
      name="diet"
      value={value}
      checked={selected}
      onChange={onChange}
      className="h-4 w-4 text-primary-500 focus:ring-primary-500 border-slate-300 dark:border-slate-600"
    />
    <span className="text-2xl">{icon}</span>
    <div>
      <div className="font-medium text-slate-800 dark:text-white">{label}</div>
      <div className="text-xs text-slate-500 dark:text-slate-400">
        {value === 'mixed' ? 'Higher carbon footprint' : value === 'vegetarian' ? 'Medium carbon footprint' : 'Lowest carbon footprint'}
      </div>
    </div>
  </label>
)

export default function Calculator() {
  const [form, setForm] = useState({ 
    vehicleType: 'petrol',
    distance: '',
    electricityConsumption: '',
    electricitySource: 'grid',
    cookingFuel: 'lpg',
    cookingUsage: '',
    location: 'Maharashtra'
  })
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [emissionFactors, setEmissionFactors] = useState(null)

  // Fetch emission factors on component mount
  useEffect(() => {
    const fetchFactors = async () => {
      try {
        const response = await fetch('/api/v1/carbon/factors')
        const data = await response.json()
        if (data.success) {
          setEmissionFactors(data.data)
        }
      } catch (error) {
        console.error('Error fetching emission factors:', error)
      }
    }
    fetchFactors()
  }, [])

  const onChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    // Clear result when form changes
    if (result) setResult(null)
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)
    
    console.log('Form data:', form)
    
    try {
      const calculationData = {
        transport: {
          vehicleType: form.vehicleType,
          distance: parseFloat(form.distance) || 0
        },
        electricity: {
          consumption: parseFloat(form.electricityConsumption) || 0,
          source: form.electricitySource
        },
        cooking: {
          fuelType: form.cookingFuel,
          usage: parseFloat(form.cookingUsage) || 0
        },
        userProfile: {
          location: form.location
        }
      }

      console.log('Sending calculation data:', calculationData)

      const res = await fetch('/api/v1/carbon/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(calculationData),
      })
      
      console.log('Response status:', res.status)
      const data = await res.json()
      console.log('Response data:', data)
      
      if (data.success) {
        setResult(data.data)
      } else {
        console.error('Calculation failed:', data.message)
        alert('Calculation failed: ' + data.message)
      }
    } catch (error) {
      console.error('Calculation error:', error)
      alert('Error: ' + error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto pt-20 px-4 pb-8">
      <motion.div 
        className="text-center mb-12"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <motion.div
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-teal-500 text-white text-4xl mb-6 shadow-2xl"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          🌍
        </motion.div>
        
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text text-transparent mb-4">
          Carbon Footprint Calculator
        </h1>
        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed">
          Calculate your daily carbon emissions with India-specific factors and discover personalized ways to reduce your environmental impact
        </p>
        
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <Badge variant="success" icon="🇮🇳">India-Specific Data</Badge>
          <Badge variant="info" icon="🔬">Scientific Accuracy</Badge>
          <Badge variant="purple" icon="🎯">Personalized Tips</Badge>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="h-full" gradient>
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
                <span className="mr-3 text-3xl">📝</span>
                Your Daily Activities
              </h2>
              <Badge variant="gradient" icon="⚡">
                Live Calculator
              </Badge>
            </div>
            
            <form onSubmit={onSubmit} className="space-y-8">
              <div className="space-y-6">
                <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200/50 dark:border-blue-700/30">
                  <h3 className="text-lg font-bold text-blue-800 dark:text-blue-300 mb-4 flex items-center">
                    <span className="mr-2">🚗</span>
                    Transportation
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SelectField
                      label="Vehicle Type"
                      name="vehicleType"
                      value={form.vehicleType}
                      onChange={onChange}
                      icon="🚙"
                      description="Choose your primary mode of transport"
                      options={[
                        { value: 'petrol', label: '⛽ Petrol Car (0.239 kg CO₂/km)' },
                        { value: 'diesel', label: '🛢️ Diesel Car (0.268 kg CO₂/km)' },
                        { value: 'ev', label: '🔋 Electric Vehicle (0.086 kg CO₂/km)' },
                        { value: 'hybrid', label: '🔄 Hybrid Car (0.160 kg CO₂/km)' },
                        { value: 'public', label: '🚌 Public Transport (0.041 kg CO₂/km)' },
                        { value: 'walking', label: '🚶 Walking (0 kg CO₂/km)' },
                        { value: 'cycling', label: '🚴 Cycling (0 kg CO₂/km)' }
                      ]}
                    />

                    <InputField
                      label="Daily Distance"
                      name="distance"
                      type="number"
                      value={form.distance}
                      onChange={onChange}
                      min="0"
                      step="0.1"
                      icon="📏"
                      placeholder="15.5"
                      description="Total kilometers traveled per day"
                    />
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200/50 dark:border-yellow-700/30">
                  <h3 className="text-lg font-bold text-yellow-800 dark:text-yellow-300 mb-4 flex items-center">
                    <span className="mr-2">⚡</span>
                    Electricity Consumption
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SelectField
                      label="Electricity Source"
                      name="electricitySource"
                      value={form.electricitySource}
                      onChange={onChange}
                      icon="🔌"
                      description="Your primary electricity source"
                      options={[
                        { value: 'grid', label: '🏭 Grid Mix (0.82 kg CO₂/kWh)' },
                        { value: 'coal', label: '⚫ Coal Power (0.96 kg CO₂/kWh)' },
                        { value: 'solar', label: '☀️ Solar Power (0.041 kg CO₂/kWh)' },
                        { value: 'wind', label: '💨 Wind Power (0.011 kg CO₂/kWh)' },
                        { value: 'hydro', label: '💧 Hydro Power (0.024 kg CO₂/kWh)' }
                      ]}
                    />
                    
                    <InputField
                      label="Daily Usage (kWh)"
                      name="electricityConsumption"
                      type="number"
                      value={form.electricityConsumption}
                      onChange={onChange}
                      min="0"
                      step="0.1"
                      icon="💡"
                      placeholder="8.2"
                      description="Check your electricity bill for average daily usage"
                    />
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border border-red-200/50 dark:border-red-700/30">
                  <h3 className="text-lg font-bold text-red-800 dark:text-red-300 mb-4 flex items-center">
                    <span className="mr-2">🔥</span>
                    Cooking & Heating
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SelectField
                      label="Cooking Fuel"
                      name="cookingFuel"
                      value={form.cookingFuel}
                      onChange={onChange}
                      icon="🍳"
                      description="Primary cooking fuel type"
                      options={[
                        { value: 'lpg', label: '🔥 LPG (2.98 kg CO₂/kg)' },
                        { value: 'electric', label: '⚡ Electric (0.82 kg CO₂/kWh)' },
                        { value: 'biomass', label: '🌿 Biomass (0 kg CO₂/kg)' },
                        { value: 'solar', label: '☀️ Solar Cooking (0 kg CO₂/hour)' }
                      ]}
                    />

                    <InputField
                      label={form.cookingFuel === 'lpg' ? 'LPG Usage (kg/day)' : 'Usage (hours/day)'}
                      name="cookingUsage"
                      type="number"
                      value={form.cookingUsage}
                      onChange={onChange}
                      min="0"
                      step="0.1"
                      icon="⏱️"
                      placeholder="0.5"
                      description={form.cookingFuel === 'lpg' ? 'Average LPG consumption per day' : 'Hours of cooking per day'}
                    />
                  </div>
                </div>
              </div>
              
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full py-4 px-8 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-3 ${
                  isLoading ? 'opacity-70 cursor-not-allowed' : ''
                }`}
              >
                {isLoading ? (
                  <>
                    <LoadingSpinner size="sm" color="white" />
                    <span>Calculating...</span>
                  </>
                ) : (
                  <>
                    <span className="text-xl">🧮</span>
                    <span>Calculate My Carbon Footprint</span>
                  </>
                )}
              </motion.button>
            </form>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col"
        >
          {result ? (
            <Card className="flex-1 flex flex-col" gradient glow>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center">
                  <span className="mr-3 text-3xl">📊</span>
                  Your Carbon Footprint
                </h2>
                <Badge variant="success" icon="✅">
                  Calculated
                </Badge>
              </div>
              
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 rounded-2xl bg-gradient-to-br from-green-50/80 to-blue-50/80 dark:from-green-900/20 dark:to-blue-900/20 border border-green-200/50 dark:border-green-700/30 mb-8">
                <motion.div 
                  className="text-7xl font-black bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent mb-4"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                >
                  {result.totalEmissions?.toFixed?.(1) || '0.0'}
                </motion.div>
                <div className="text-xl font-bold text-slate-700 dark:text-slate-300 mb-2">
                  kg CO₂e per day
                </div>
                <div className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                  Annual estimate: {((result.totalEmissions || 0) * 365).toFixed(0)} kg CO₂e
                </div>
                
                {/* Impact Comparison */}
                <div className="grid grid-cols-2 gap-4 w-full max-w-md">
                  <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-800/60">
                    <div className="text-2xl mb-1">🌳</div>
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {Math.ceil((result.totalEmissions || 0) * 365 / 22)} trees
                    </div>
                    <div className="text-xs text-slate-500">needed to offset</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-800/60">
                    <div className="text-2xl mb-1">🚗</div>
                    <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {Math.round((result.totalEmissions || 0) / 0.24)} km
                    </div>
                    <div className="text-xs text-slate-500">car equivalent</div>
                  </div>
                </div>
                
                {/* Emissions breakdown */}
                {result.breakdown && (
                  <div className="w-full mb-6">
                    <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3">
                      EMISSIONS BREAKDOWN
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(result.breakdown).map(([category, value]) => (
                        <div key={category} className="p-3 rounded-lg bg-white/50 dark:bg-slate-800/30">
                          <div className="text-sm font-medium text-slate-600 dark:text-slate-300 capitalize">
                            {category}
                          </div>
                          <div className="text-lg font-semibold text-primary-600 dark:text-primary-400">
                            {value?.toFixed?.(1) || '0.0'} kg
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="w-48 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-8">
                  <div 
                    className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"
                    style={{ width: `${Math.min(100, (result.totalEmissions || 0) * 5)}%` }}
                  />
                </div>
                
                {result.mitigationSuggestions?.length > 0 && (
                  <div className="w-full">
                    <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3">
                      PERSONALIZED RECOMMENDATIONS
                    </h3>
                    <div className="space-y-3">
                      {result.mitigationSuggestions.slice(0, 3).map((suggestion, i) => (
                        <div key={i} className="flex items-start space-x-3 p-3 rounded-lg bg-white/50 dark:bg-slate-800/30">
                          <span className="text-green-500">✓</span>
                          <div className="flex-1 text-left">
                            <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
                              {suggestion.suggestion}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              Potential reduction: {suggestion.potentialReduction?.toFixed?.(1) || '0'} kg CO₂/day
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <button
                onClick={() => setResult(null)}
                className="mt-6 text-sm font-medium text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
              >
                ← Back to calculator
              </button>
            </Card>
          ) : (
            <div className="glass-card p-6 flex-1 flex flex-col items-center justify-center text-center">
              <div className="text-6xl mb-6">🌍</div>
              <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">
                Calculate Your Impact
              </h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6">
                Fill in your daily activities to see your carbon footprint and get personalized tips to reduce it.
              </p>
              <div className="w-24 h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full"></div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
