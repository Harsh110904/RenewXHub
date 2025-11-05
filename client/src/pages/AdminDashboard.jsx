import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        // Fetch dashboard data
        const dashRes = await fetch('/api/v1/admin/dashboard', {
          headers: {
            'Authorization': `Bearer ${localStorage.token}`
          }
        });
        const dashData = await dashRes.json();
        if (dashData.success) {
          setDashboardData(dashData.data);
        }

        // Fetch users
        const usersRes = await fetch('/api/v1/admin/users?limit=10', {
          headers: {
            'Authorization': `Bearer ${localStorage.token}`
          }
        });
        const usersData = await usersRes.json();
        if (usersData.success) {
          setUsers(usersData.data);
        }
      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'admin') {
      fetchAdminData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="pt-20 px-4 pb-8 max-w-7xl mx-auto">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon, color, change }) => (
    <motion.div
      className="glass-card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-1 text-3xl font-semibold text-slate-800 dark:text-white">
            {value}
            {change && (
              <span className={`ml-2 text-sm font-normal ${change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                {change > 0 ? '↑' : '↓'} {Math.abs(change)}%
              </span>
            )}
          </p>
        </div>
        <div className={`p-3 rounded-xl bg-${color}-100 dark:bg-${color}-900/30 text-${color}-600 dark:text-${color}-400`}>
          <span className="text-2xl">{icon}</span>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="pt-20 px-4 pb-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Monitor system performance and user activity
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview', icon: '📊' },
              { id: 'users', label: 'Users', icon: '👥' },
              { id: 'emissions', label: 'Emissions', icon: '🌍' },
              { id: 'analytics', label: 'Analytics', icon: '📈' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && dashboardData && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Users"
                value={dashboardData.users.total}
                icon="👥"
                color="blue"
                change={12}
              />
              <StatCard
                title="Active Users"
                value={dashboardData.users.active}
                icon="✅"
                color="green"
                change={8}
              />
              <StatCard
                title="Carbon Entries"
                value={dashboardData.carbonEntries.total}
                icon="📝"
                color="purple"
                change={15}
              />
              <StatCard
                title="Total CO₂ Tracked"
                value={`${dashboardData.emissions.total.toFixed(1)}t`}
                icon="🌍"
                color="red"
                change={-5}
              />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                className="glass-card p-6"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">
                  Emissions by Category
                </h3>
                <div className="space-y-4">
                  {Object.entries(dashboardData.emissions.byCategory).map(([category, value]) => (
                    <div key={category} className="flex items-center justify-between">
                      <span className="capitalize text-slate-600 dark:text-slate-300">{category}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-24 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary-500 to-secondary-500"
                            style={{ width: `${(value / dashboardData.emissions.total) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-slate-800 dark:text-white">
                          {value?.toFixed(1) || 0}kg
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                className="glass-card p-6"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">
                  Top Carbon Contributors
                </h3>
                <div className="space-y-3">
                  {dashboardData.topEmitters.slice(0, 5).map((emitter, index) => (
                    <div key={emitter._id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50/50 dark:bg-slate-800/50">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center text-white text-sm font-medium">
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium text-slate-800 dark:text-white">{emitter.name}</div>
                          <div className="text-sm text-slate-500 dark:text-slate-400">{emitter.entryCount} entries</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-red-600 dark:text-red-400">
                          {emitter.totalEmissions.toFixed(1)} kg
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <motion.div
            className="glass-card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h3 className="text-lg font-semibold mb-4 text-slate-800 dark:text-white">
              Recent Users
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left py-3 px-4 font-medium text-slate-600 dark:text-slate-300">Name</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-600 dark:text-slate-300">Email</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-600 dark:text-slate-300">Role</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-600 dark:text-slate-300">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-slate-600 dark:text-slate-300">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="py-3 px-4 text-slate-800 dark:text-white">{user.name}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{user.email}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.role === 'admin' 
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.isActive 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Other tabs can be implemented similarly */}
        {(activeTab === 'emissions' || activeTab === 'analytics') && (
          <motion.div
            className="glass-card p-6 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-6xl mb-4">🚧</div>
            <h3 className="text-xl font-semibold text-slate-800 dark:text-white mb-2">
              Coming Soon
            </h3>
            <p className="text-slate-500 dark:text-slate-400">
              This section is under development and will be available soon.
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default AdminDashboard;