import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user, isAuthenticated } = useAuth();
  const [carbonHistory, setCarbonHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Fetch carbon history
        const historyRes = await fetch('/api/v1/carbon/history', {
          headers: {
            'Authorization': `Bearer ${localStorage.token}`
          }
        });
        const historyData = await historyRes.json();
        if (historyData.success) {
          setCarbonHistory(historyData.data);
        }

        // Fetch carbon stats
        const statsRes = await fetch('/api/v1/carbon/stats', {
          headers: {
            'Authorization': `Bearer ${localStorage.token}`
          }
        });
        const statsData = await statsRes.json();
        if (statsData.success) {
          setStats(statsData.data);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated && user) {
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, [user, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="pt-20 px-4 pb-8 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">
            Please Log In
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8">
            You need to be logged in to view your profile
          </p>
          <Link
            to="/login"
            className="inline-flex items-center px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all duration-200"
          >
            <span className="mr-2">🔑</span>
            Login to Continue
          </Link>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="pt-20 px-4 pb-8 max-w-4xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 px-4 pb-8 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            My Profile
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Track your carbon footprint journey and environmental impact
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* User Info Card */}
          <motion.div
            className="lg:col-span-1 glass-card p-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-primary-500 to-teal-500 flex items-center justify-center text-3xl text-white shadow-lg">
                {user?.name?.charAt(0)?.toUpperCase() || '👤'}
              </div>
              <h2 className="text-xl font-semibold text-slate-800 dark:text-white">
                {user?.name || 'User'}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mb-2">{user?.email || 'user@example.com'}</p>
              
              {/* User Role Badge */}
              <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 text-blue-700 dark:text-blue-300 mb-4">
                <span className="mr-1">
                  {user?.role === 'admin' ? '👑' : '👤'}
                </span>
                {user?.role === 'admin' ? 'Administrator' : 'User'}
              </div>

              <div className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <div className="flex items-center justify-center space-x-2">
                  <span>📍</span>
                  <span>{user?.profile?.location?.city || 'Mumbai'}, {user?.profile?.location?.state || 'Maharashtra'}</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <span>🚗</span>
                  <span className="capitalize">{user?.profile?.preferences?.primaryVehicle || 'Petrol'} Vehicle</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <span>👥</span>
                  <span>Household: {user?.profile?.preferences?.householdSize || 4} members</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <span>⚡</span>
                  <span className="capitalize">{user?.profile?.preferences?.electricitySource || 'Grid'} Power</span>
                </div>
              </div>

              {/* Join Date */}
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Member since {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            className="lg:col-span-2 space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            {/* Monthly Stats */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">
                This Month's Impact
              </h3>
              {stats ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                      {stats.summary.totalEmissions?.toFixed(1) || '0.0'}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">kg CO₂</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {stats.summary.count || 0}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Entries</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {stats.summary.avgEmissions?.toFixed(1) || '0.0'}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Avg/Day</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                      {Math.round((stats.summary.transportEmissions / stats.summary.totalEmissions) * 100) || 0}%
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Transport</div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-slate-500 dark:text-slate-400">
                  No data available yet. Start tracking your carbon footprint!
                </div>
              )}
            </div>

            {/* Recent Entries */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">
                Recent Carbon Entries
              </h3>
              {carbonHistory.length > 0 ? (
                <div className="space-y-3">
                  {carbonHistory.slice(0, 5).map((entry, index) => (
                    <div key={entry._id || index} className="flex items-center justify-between p-3 rounded-lg bg-slate-50/50 dark:bg-slate-800/50">
                      <div>
                        <div className="font-medium text-slate-800 dark:text-white">
                          {new Date(entry.date || entry.createdAt).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-slate-500 dark:text-slate-400">
                          Transport: {entry.transport?.emissions?.toFixed(1) || '0'} kg • 
                          Electricity: {entry.electricity?.emissions?.toFixed(1) || '0'} kg
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-primary-600 dark:text-primary-400">
                          {entry.totalEmissions?.toFixed(1) || '0'} kg
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">CO₂</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-slate-500 dark:text-slate-400">
                  No carbon entries yet. Use the calculator to start tracking!
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Achievements Section */}
        <motion.div
          className="mt-8 glass-card p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">
            Environmental Achievements
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
              <div className="text-3xl mb-2">🌱</div>
              <div className="font-semibold text-green-700 dark:text-green-400">Eco Starter</div>
              <div className="text-sm text-green-600 dark:text-green-300">First carbon entry recorded</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-gradient-to-br from-blue-50 to-sky-50 dark:from-blue-900/20 dark:to-sky-900/20">
              <div className="text-3xl mb-2">📊</div>
              <div className="font-semibold text-blue-700 dark:text-blue-400">Data Tracker</div>
              <div className="text-sm text-blue-600 dark:text-blue-300">7 days of consistent tracking</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20">
              <div className="text-3xl mb-2">🎯</div>
              <div className="font-semibold text-purple-700 dark:text-purple-400">Goal Setter</div>
              <div className="text-sm text-purple-600 dark:text-purple-300">Set your first reduction goal</div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Profile;