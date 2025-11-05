import { motion } from 'framer-motion';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DarkModeToggle from './DarkModeToggle';

const publicNavItems = [
  { path: '/', label: 'Home', icon: '🏠' },
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/calculator', label: 'Calculator', icon: '🧮' },
];

const authNavItems = [
  { path: '/', label: 'Home', icon: '🏠' },
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/calculator', label: 'Calculator', icon: '🧮' },
  { path: '/profile', label: 'Profile', icon: '👤' },
];

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  
  const navItems = isAuthenticated ? authNavItems : publicNavItems;

  const handleLogout = () => {
    logout();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <motion.div 
        className="container mx-auto px-4 py-3"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <div className="glass-card backdrop-blur-xl bg-white/40 dark:bg-slate-800/90 p-4 rounded-3xl shadow-2xl dark:shadow-2xl border border-white/30 dark:border-slate-700/50">
          <div className="flex items-center justify-between">
            <Link 
              to="/" 
              className="flex items-center space-x-4 group"
            >
              <motion.div 
                className="relative"
                whileHover={{ scale: 1.1, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center text-2xl shadow-lg">
                  🌱
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-pulse"></div>
              </motion.div>
              <div className="flex flex-col">
                <span className="text-2xl font-black bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text text-transparent">
                  RenewXHub
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Carbon Intelligence
                </span>
              </div>
            </Link>
            
            <div className="flex items-center space-x-6">
              <nav className="hidden lg:flex items-center space-x-2">
                {navItems.map((item) => (
                  <NavLink 
                    key={item.path}
                    to={item.path}
                  >
                    {({ isActive }) => (
                      <div className={`
                        flex items-center px-5 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 group
                        ${isActive 
                          ? 'bg-gradient-to-r from-primary-500 to-teal-500 text-white shadow-lg shadow-primary-500/25' 
                          : 'text-slate-700 hover:bg-gradient-to-r hover:from-slate-100 hover:to-blue-50 dark:text-slate-300 dark:hover:from-slate-700 dark:hover:to-slate-600'}
                      `}>
                        <span className={`mr-3 text-lg transition-transform group-hover:scale-110 ${isActive ? 'animate-bounce' : ''}`}>
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </div>
                    )}
                  </NavLink>
                ))}
                
                {/* Admin Link */}
                {user?.role === 'admin' && (
                  <NavLink to="/admin">
                    {({ isActive }) => (
                      <div className={`
                        flex items-center px-5 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 group
                        ${isActive 
                          ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25' 
                          : 'text-slate-700 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 dark:text-slate-300 dark:hover:from-purple-900/30 dark:hover:to-pink-900/30'}
                      `}>
                        <span className={`mr-3 text-lg transition-transform group-hover:scale-110 ${isActive ? 'animate-spin' : ''}`}>
                          ⚙️
                        </span>
                        <span>Admin</span>
                      </div>
                    )}
                  </NavLink>
                )}
              </nav>
              
              <div className="hidden lg:block border-l border-slate-300 dark:border-slate-600 h-8 mx-4"></div>
              
              <div className="flex items-center space-x-3">
                <DarkModeToggle />
                
                {isAuthenticated ? (
                  <div className="flex items-center space-x-4">
                    <div className="hidden xl:flex items-center space-x-3 px-4 py-2 rounded-2xl bg-gradient-to-r from-primary-50 to-teal-50 dark:from-primary-900/20 dark:to-teal-900/20 border border-primary-200/50 dark:border-primary-700/30">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-500 to-teal-500 flex items-center justify-center text-white font-bold text-sm">
                        {user?.name?.charAt(0)?.toUpperCase() || '👤'}
                      </div>
                      <div className="text-sm">
                        <div className="font-semibold text-slate-700 dark:text-slate-300">
                          {user?.name?.split(' ')[0]}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                          {user?.role}
                        </div>
                      </div>
                    </div>
                    <motion.button
                      onClick={handleLogout}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center px-4 py-2 rounded-2xl text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-all duration-200 border border-red-200 dark:border-red-800"
                    >
                      <span className="mr-2">🚪</span>
                      <span>Logout</span>
                    </motion.button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <Link
                      to="/login"
                      className="flex items-center px-4 py-2 rounded-2xl text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 transition-all duration-200 border border-slate-200 dark:border-slate-600"
                    >
                      <span className="mr-2">🔑</span>
                      <span>Login</span>
                    </Link>
                    <Link
                      to="/register"
                      className="flex items-center px-5 py-2 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      <span className="mr-2">✨</span>
                      <span>Get Started</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Mobile menu (simplified) */}
          <div className="lg:hidden mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
            <div className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <NavLink 
                  key={item.path}
                  to={item.path}
                >
                  {({ isActive }) => (
                    <div className={`
                      flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-gradient-to-r from-primary-500/10 to-teal-500/10 text-primary-600 dark:text-teal-400' 
                        : 'text-slate-600 hover:bg-slate-100/50 dark:text-slate-300 dark:hover:bg-slate-700/50'}
                    `}>
                      <span className="mr-2 text-base">{item.icon}</span>
                      <span>{item.label}</span>
                    </div>
                  )}
                </NavLink>
              ))}
              
              {/* Mobile Auth Buttons */}
              {!isAuthenticated && (
                <div className="flex flex-col space-y-2 mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                  <Link
                    to="/login"
                    className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100/50 dark:text-slate-300 dark:hover:bg-slate-700/50 transition-all duration-200"
                  >
                    <span className="mr-2">🔑</span>
                    <span>Login</span>
                  </Link>
                  <Link
                    to="/register"
                    className="flex items-center px-3 py-2 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all duration-200"
                  >
                    <span className="mr-2">✨</span>
                    <span>Get Started</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </header>
  );
};

export default Navbar;
