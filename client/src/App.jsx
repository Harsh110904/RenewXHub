import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Calculator from './pages/Calculator'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/calculator" element={<Calculator />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<div className="pt-20 text-center">Page Not Found</div>} />
          </Routes>
        </main>
        <footer className="mt-16 border-t border-slate-200/50 dark:border-slate-700/50">
          <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="md:col-span-2">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center text-xl">
                    🌱
                  </div>
                  <span className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text text-transparent">
                    RenewXHub
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mb-4 max-w-md">
                  Empowering sustainable energy choices through intelligent carbon tracking and real-time renewable energy monitoring across India.
                </p>
                <div className="flex space-x-4">
                  <div className="flex items-center space-x-2 text-sm text-slate-500 dark:text-slate-400">
                    <span className="text-green-500">✅</span>
                    <span>India-Specific Data</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-slate-500 dark:text-slate-400">
                    <span className="text-blue-500">🌤️</span>
                    <span>Real Weather API</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Features</h3>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li>Carbon Calculator</li>
                  <li>Renewable Dashboard</li>
                  <li>Weather Integration</li>
                  <li>Personalized Tips</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-slate-800 dark:text-white mb-4">Technology</h3>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  <li>React + Vite</li>
                  <li>Node.js + Express</li>
                  <li>MongoDB</li>
                  <li>OpenWeatherMap API</li>
                </ul>
              </div>
            </div>
            
            <div className="border-t border-slate-200/50 dark:border-slate-700/50 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                © 2024 RenewXHub. Built for sustainable future.
              </p>
              <div className="flex items-center space-x-4 mt-4 md:mt-0">
                <span className="text-xs text-slate-400 dark:text-slate-500">Made with</span>
                <span className="text-red-500 animate-pulse">❤️</span>
                <span className="text-xs text-slate-400 dark:text-slate-500">for the environment</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </AuthProvider>
  )
}
