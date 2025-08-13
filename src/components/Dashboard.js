import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Plus, 
  Play, 
  LogOut, 
  TrendingUp, 
  Calendar,
  Target,
  Award
} from 'lucide-react';

const Dashboard = ({ user, onLogout }) => {
  const [stats, setStats] = useState({
    totalWords: 0,
    thisWeek: 0,
    thisMonth: 0,
    streak: 0
  });
  const location = useLocation();

  useEffect(() => {
    // Load user's vocabulary statistics from localStorage
    const userVocab = JSON.parse(localStorage.getItem(`vocab_${user.id}`) || '[]');
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const thisWeek = userVocab.filter(word => new Date(word.dateAdded) >= weekAgo).length;
    const thisMonth = userVocab.filter(word => new Date(word.dateAdded) >= monthAgo).length;

    setStats({
      totalWords: userVocab.length,
      thisWeek,
      thisMonth,
      streak: Math.floor(Math.random() * 7) + 1 // Simulated streak
    });
  }, [user.id]);

  const handleLogout = () => {
    onLogout();
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div>
      {/* Navigation */}
      <nav className="nav">
        <div className="nav-container">
          <Link to="/dashboard" className="nav-brand">
            📚 Vocabulary Builder
          </Link>
          <div className="nav-links">
            <Link 
              to="/dashboard" 
              className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
            >
              Dashboard
            </Link>
            <Link 
              to="/vocabulary" 
              className={`nav-link ${isActive('/vocabulary') ? 'active' : ''}`}
            >
              My Words
            </Link>
            <Link 
              to="/practice" 
              className={`nav-link ${isActive('/practice') ? 'active' : ''}`}
            >
              Practice
            </Link>
            <button onClick={handleLogout} className="btn btn-secondary">
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container">
        {/* Welcome Section */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '2.5rem', fontWeight: '700', color: '#333', marginBottom: '10px' }}>
              Welcome back, {user.username}! 👋
            </h1>
            <p style={{ color: '#666', fontSize: '1.1rem' }}>
              Ready to expand your vocabulary today?
            </p>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          className="grid grid-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <motion.div 
            className="card"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <BookOpen size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '2rem', fontWeight: '700', color: '#333', marginBottom: '5px' }}>
                  {stats.totalWords}
                </h3>
                <p style={{ color: '#666', fontSize: '0.9rem' }}>Total Words</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className="card"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <TrendingUp size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '2rem', fontWeight: '700', color: '#333', marginBottom: '5px' }}>
                  {stats.thisWeek}
                </h3>
                <p style={{ color: '#666', fontSize: '0.9rem' }}>This Week</p>
              </div>
            </div>
          </motion.div>

          <motion.div 
            className="card"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}>
                <Award size={24} />
              </div>
              <div>
                <h3 style={{ fontSize: '2rem', fontWeight: '700', color: '#333', marginBottom: '5px' }}>
                  {stats.streak}
                </h3>
                <p style={{ color: '#666', fontSize: '0.9rem' }}>Day Streak</p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="grid grid-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <motion.div 
            className="card"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                color: 'white',
                fontSize: '2rem'
              }}>
                <Plus size={32} />
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#333', marginBottom: '15px' }}>
                Add New Words
              </h3>
              <p style={{ color: '#666', marginBottom: '25px' }}>
                Learn and store new vocabulary with meanings and examples
              </p>
              <Link to="/vocabulary" className="btn">
                <Plus size={20} />
                Add Words
              </Link>
            </div>
          </motion.div>

          <motion.div 
            className="card"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.2 }}
          >
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                color: 'white',
                fontSize: '2rem'
              }}>
                <Play size={32} />
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#333', marginBottom: '15px' }}>
                Practice Mode
              </h3>
              <p style={{ color: '#666', marginBottom: '25px' }}>
                Test your knowledge with interactive flashcards
              </p>
              <Link to="/practice" className="btn">
                <Play size={20} />
                Start Practice
              </Link>
            </div>
          </motion.div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#333', marginBottom: '20px' }}>
            Recent Activity
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#666' }}>
            <Calendar size={20} />
            <span>You've been learning for {Math.floor((Date.now() - user.id) / (1000 * 60 * 60 * 24))} days</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
