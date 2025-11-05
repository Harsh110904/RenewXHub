import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';

const Home = () => {
  const { isAuthenticated } = useAuth();

  const stats = [
    { value: '6+', label: 'Indian States', icon: '🗺️' },
    { value: '15GW+', label: 'Renewable Capacity', icon: '⚡' },
    { value: '0.82', label: 'kg CO₂/kWh Grid Factor', icon: '🌍' },
    { value: '24/7', label: 'Real-time Monitoring', icon: '📊' }
  ];

  const features = [
    {
      icon: '🧮',
      title: 'Smart Carbon Calculator',
      description: 'India-specific emission factors for accurate carbon footprint calculation',
      color: 'bg-green-500'
    },
    {
      icon: '🌤️',
      title: 'Weather-Enhanced Data',
      description: 'Real-time weather integration affecting renewable energy generation',
      color: 'bg-blue-500'
    },
    {
      icon: '📈',
      title: 'Live Energy Dashboard',
      description: 'Monitor renewable energy production across major Indian states',
      color: 'bg-purple-500'
    },
    {
      icon: '🎯',
      title: 'Personalized Insights',
      description: 'AI-driven recommendations to reduce your environmental impact',
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-green-400/20 to-blue-400/20 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-8"
            >
              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="flex items-center space-x-3"
                >
                  <Badge variant="gradient" icon="🇮🇳">
                    Made for India
                  </Badge>
                  <Badge variant="success" icon="🌱">
                    Carbon Intelligence
                  </Badge>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-5xl md:text-6xl lg:text-7xl font-black leading-tight"
                >
                  <span className="bg-gradient-to-r from-green-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Track Carbon.
                  </span>
                  <br />
                  <span className="text-slate-800 dark:text-white">
                    Power Change.
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl"
                >
                  India's most comprehensive platform for carbon footprint tracking and renewable energy monitoring. 
                  <span className="font-semibold text-slate-800 dark:text-white"> Make every emission count.</span>
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Link
                  to={isAuthenticated ? "/dashboard" : "/register"}
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-3"
                >
                  <span className="text-xl">🚀</span>
                  <span>{isAuthenticated ? "Go to Dashboard" : "Start Tracking"}</span>
                </Link>

                <Link
                  to="/calculator"
                  className="px-8 py-4 border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-lg rounded-xl transition-all duration-200 flex items-center justify-center space-x-3"
                >
                  <span className="text-xl">🧮</span>
                  <span>Try Calculator</span>
                </Link>
              </motion.div>

              {/* Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8"
              >
                {stats.map((stat, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    className="text-center"
                  >
                    <div className="text-2xl mb-2">{stat.icon}</div>
                    <div className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">
                      {stat.value}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right Visual */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10">
                <motion.div
                  animate={{ 
                    rotate: [0, 5, -5, 0],
                    scale: [1, 1.02, 1]
                  }}
                  transition={{ 
                    duration: 6, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="w-full max-w-lg mx-auto"
                >
                  <Card className="p-8 bg-gradient-to-br from-white/90 to-blue-50/90 dark:from-slate-800/90 dark:to-blue-900/90" glow>
                    <div className="text-center space-y-6">
                      <div className="text-6xl">🌍</div>
                      <div className="space-y-2">
                        <div className="text-3xl font-bold bg-gradient-to-r from-red-500 to-green-500 bg-clip-text text-transparent">
                          12.4 kg CO₂
                        </div>
                        <div className="text-slate-600 dark:text-slate-300">Today's Footprint</div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div className="space-y-1">
                          <div className="text-2xl">🚗</div>
                          <div className="text-sm font-medium">Transport</div>
                          <div className="text-xs text-slate-500">8.2 kg</div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-2xl">⚡</div>
                          <div className="text-sm font-medium">Energy</div>
                          <div className="text-xs text-slate-500">3.1 kg</div>
                        </div>
                        <div className="space-y-1">
                          <div className="text-2xl">🔥</div>
                          <div className="text-sm font-medium">Cooking</div>
                          <div className="text-xs text-slate-500">1.1 kg</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-center space-x-2 text-sm text-green-600 dark:text-green-400">
                        <span>✅</span>
                        <span className="font-medium">15% below target</span>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              </div>

              {/* Floating Elements */}
              <motion.div
                animate={{ y: [-10, 10, -10] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-4 -right-4 w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center text-2xl shadow-2xl"
              >
                ☀️
              </motion.div>

              <motion.div
                animate={{ y: [10, -10, 10] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-4 -left-4 w-16 h-16 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center text-xl shadow-2xl"
              >
                💨
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-transparent to-slate-50/50 dark:to-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-slate-800 dark:text-white mb-4">
              Why Choose <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">RenewXHub</span>
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              Built specifically for India with government-approved emission factors and real-time renewable energy data
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
              >
                <Card className="h-full text-center p-8 group hover:shadow-2xl transition-all duration-300">
                  <div className={`w-16 h-16 mx-auto mb-6 rounded-2xl ${feature.color} flex items-center justify-center text-3xl text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {feature.description}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Card className="p-12 bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20" glow>
              <div className="space-y-6">
                <div className="text-5xl">🌱</div>
                <h2 className="text-3xl md:text-4xl font-bold text-slate-800 dark:text-white">
                  Ready to Make an Impact?
                </h2>
                <p className="text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
                  Join thousands of Indians already tracking their carbon footprint and contributing to a sustainable future.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to={isAuthenticated ? "/dashboard" : "/register"}
                    className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-semibold text-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center space-x-3"
                  >
                    <span className="text-xl">🚀</span>
                    <span>{isAuthenticated ? "Go to Dashboard" : "Get Started Free"}</span>
                  </Link>
                  <Link
                    to="/calculator"
                    className="px-8 py-4 border-2 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-lg rounded-xl transition-all duration-200 flex items-center justify-center space-x-3"
                  >
                    <span className="text-xl">🧮</span>
                    <span>Try Calculator</span>
                  </Link>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;