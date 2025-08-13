import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  SkipForward, 
  RotateCcw, 
  Filter,
  Calendar,
  CheckCircle,
  XCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { format, subDays, startOfDay } from 'date-fns';

const Practice = ({ user }) => {
  const [vocabulary, setVocabulary] = useState([]);
  const [filteredVocabulary, setFilteredVocabulary] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [practiceMode, setPracticeMode] = useState('flashcard'); // 'flashcard' or 'quiz'
  const [dateFilter, setDateFilter] = useState('all');
  const [showResults, setShowResults] = useState(false);
  const [practiceHistory, setPracticeHistory] = useState([]);
  const location = useLocation();

  useEffect(() => {
    loadVocabulary();
    loadPracticeHistory();
  }, [user.id]);

  useEffect(() => {
    filterVocabulary();
  }, [vocabulary, dateFilter]);

  const loadVocabulary = () => {
    const saved = localStorage.getItem(`vocab_${user.id}`);
    if (saved) {
      setVocabulary(JSON.parse(saved));
    }
  };

  const loadPracticeHistory = () => {
    const saved = localStorage.getItem(`practice_history_${user.id}`);
    if (saved) {
      setPracticeHistory(JSON.parse(saved));
    }
  };

  const savePracticeHistory = (newHistory) => {
    localStorage.setItem(`practice_history_${user.id}`, JSON.stringify(newHistory));
    setPracticeHistory(newHistory);
  };

  const filterVocabulary = () => {
    let filtered = [...vocabulary];

    // Apply date filter
    if (dateFilter !== 'all') {
      const now = new Date();
      let startDate;
      
      switch (dateFilter) {
        case 'today':
          startDate = startOfDay(now);
          break;
        case 'week':
          startDate = startOfDay(subDays(now, 7));
          break;
        case 'month':
          startDate = startOfDay(subDays(now, 30));
          break;
        default:
          startDate = null;
      }

      if (startDate) {
        filtered = filtered.filter(word => new Date(word.dateAdded) >= startDate);
      }
    }

    // Shuffle the filtered vocabulary
    filtered = filtered.sort(() => Math.random() - 0.5);
    setFilteredVocabulary(filtered);
  };

  const startPractice = () => {
    if (filteredVocabulary.length === 0) {
      alert('No words available for practice with the current filter. Try changing the date filter or add more words.');
      return;
    }
    
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setIsFlipped(false);
    setScore({ correct: 0, total: 0 });
    setShowResults(false);
  };

  const nextCard = () => {
    if (currentCardIndex < filteredVocabulary.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setShowAnswer(false);
      setIsFlipped(false);
    } else {
      finishPractice();
    }
  };

  const previousCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setShowAnswer(false);
      setIsFlipped(false);
    }
  };

  const flipCard = () => {
    setIsFlipped(!isFlipped);
    setShowAnswer(!showAnswer);
  };

  const markCorrect = () => {
    setScore(prev => ({ ...prev, correct: prev.correct + 1, total: prev.total + 1 }));
    nextCard();
  };

  const markIncorrect = () => {
    setScore(prev => ({ ...prev, total: prev.total + 1 }));
    nextCard();
  };

  const finishPractice = () => {
    const accuracy = filteredVocabulary.length > 0 ? (score.correct / filteredVocabulary.length) * 100 : 0;
    
    const practiceResult = {
      id: Date.now(),
      date: new Date().toISOString(),
      wordsPracticed: filteredVocabulary.length,
      correct: score.correct,
      total: score.total,
      accuracy: Math.round(accuracy),
      dateFilter: dateFilter
    };

    const updatedHistory = [practiceResult, ...practiceHistory];
    savePracticeHistory(updatedHistory);
    setShowResults(true);
  };

  const resetPractice = () => {
    setCurrentCardIndex(0);
    setShowAnswer(false);
    setIsFlipped(false);
    setScore({ correct: 0, total: 0 });
    setShowResults(false);
  };

  const isActive = (path) => location.pathname === path;

  const currentWord = filteredVocabulary[currentCardIndex];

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
          </div>
        </div>
      </nav>

      <div className="container">
        {/* Header */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
            <div>
              <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#333', marginBottom: '10px' }}>
                Practice Mode
              </h1>
              <p style={{ color: '#666' }}>
                Test your vocabulary knowledge with interactive flashcards
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Filter size={20} color="#666" />
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="form-input"
                  style={{ width: 'auto', minWidth: '120px' }}
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                </select>
              </div>
              
              <motion.button
                className="btn"
                onClick={startPractice}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Play size={20} />
                Start Practice
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Practice Area */}
        {filteredVocabulary.length > 0 && !showResults && (
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Progress Bar */}
            <div style={{ marginBottom: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ color: '#666', fontSize: '0.9rem' }}>
                  Card {currentCardIndex + 1} of {filteredVocabulary.length}
                </span>
                <span style={{ color: '#666', fontSize: '0.9rem' }}>
                  Score: {score.correct}/{score.total}
                </span>
              </div>
              <div style={{
                width: '100%',
                height: '8px',
                background: '#e0e0e0',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <motion.div
                  style={{
                    height: '100%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '4px'
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentCardIndex + 1) / filteredVocabulary.length) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>

            {/* Flashcard */}
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <motion.div
                className="card"
                style={{
                  maxWidth: '500px',
                  margin: '0 auto',
                  padding: '40px',
                  background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
                  border: '2px solid #dee2e6',
                  cursor: 'pointer',
                  minHeight: '300px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
                onClick={flipCard}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6 }}
              >
                {!isFlipped ? (
                  <div>
                    <h2 style={{ fontSize: '2.5rem', fontWeight: '700', color: '#333', marginBottom: '20px' }}>
                      {currentWord?.word}
                    </h2>
                    <p style={{ color: '#666', fontSize: '1.1rem' }}>
                      Tap to reveal meaning
                    </p>
                  </div>
                ) : (
                  <div style={{ transform: 'rotateY(180deg)' }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#333', marginBottom: '15px' }}>
                      Meaning
                    </h3>
                    <p style={{ color: '#666', marginBottom: '20px', lineHeight: '1.6' }}>
                      {currentWord?.meaning}
                    </p>
                    
                    {currentWord?.example && (
                      <div style={{ marginTop: '20px' }}>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: '600', color: '#333', marginBottom: '10px' }}>
                          Example
                        </h4>
                        <p style={{ color: '#888', fontStyle: 'italic', lineHeight: '1.5' }}>
                          "{currentWord.example}"
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Navigation Controls */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <motion.button
                className="btn btn-secondary"
                onClick={previousCard}
                disabled={currentCardIndex === 0}
                whileHover={{ scale: currentCardIndex === 0 ? 1 : 1.05 }}
                whileTap={{ scale: currentCardIndex === 0 ? 1 : 0.95 }}
                style={{ opacity: currentCardIndex === 0 ? 0.5 : 1 }}
              >
                <SkipForward size={20} style={{ transform: 'rotate(180deg)' }} />
                Previous
              </motion.button>

              <motion.button
                className="btn btn-secondary"
                onClick={flipCard}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {showAnswer ? <EyeOff size={20} /> : <Eye size={20} />}
                {showAnswer ? 'Hide Answer' : 'Show Answer'}
              </motion.button>

              <motion.button
                className="btn"
                onClick={nextCard}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <SkipForward size={20} />
                Next
              </motion.button>
            </div>

            {/* Quick Feedback Buttons */}
            {showAnswer && (
              <motion.div
                style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '30px' }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <motion.button
                  className="btn"
                  style={{ background: '#4CAF50' }}
                  onClick={markCorrect}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <CheckCircle size={20} />
                  Got it right!
                </motion.button>
                
                <motion.button
                  className="btn"
                  style={{ background: '#f44336' }}
                  onClick={markIncorrect}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <XCircle size={20} />
                  Need to review
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Results */}
        {showResults && (
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '100px',
                height: '100px',
                background: score.accuracy >= 80 
                  ? 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)'
                  : score.accuracy >= 60
                  ? 'linear-gradient(135deg, #FF9800 0%, #F57C00 100%)'
                  : 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 30px',
                color: 'white',
                fontSize: '3rem'
              }}>
                {score.accuracy >= 80 ? '🎉' : score.accuracy >= 60 ? '👍' : '💪'}
              </div>
              
              <h2 style={{ fontSize: '2rem', fontWeight: '700', color: '#333', marginBottom: '15px' }}>
                Practice Complete!
              </h2>
              
              <div style={{ display: 'flex', justifyContent: 'center', gap: '40px', marginBottom: '30px', flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ fontSize: '3rem', fontWeight: '700', color: '#667eea', marginBottom: '5px' }}>
                    {score.correct}
                  </h3>
                  <p style={{ color: '#666' }}>Correct</p>
                </div>
                
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ fontSize: '3rem', fontWeight: '700', color: '#764ba2', marginBottom: '5px' }}>
                    {score.total}
                  </h3>
                  <p style={{ color: '#666' }}>Total</p>
                </div>
                
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ fontSize: '3rem', fontWeight: '700', color: '#4CAF50', marginBottom: '5px' }}>
                    {score.accuracy}%
                  </h3>
                  <p style={{ color: '#666' }}>Accuracy</p>
                </div>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
                <motion.button
                  className="btn btn-secondary"
                  onClick={resetPractice}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <RotateCcw size={20} />
                  Practice Again
                </motion.button>
                
                <motion.button
                  className="btn"
                  onClick={() => {
                    setShowResults(false);
                    startPractice();
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Play size={20} />
                  New Practice
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Practice History */}
        {practiceHistory.length > 0 && (
          <motion.div
            className="card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#333', marginBottom: '20px' }}>
              Practice History
            </h3>
            <div className="grid grid-2">
              {practiceHistory.slice(0, 6).map((session, index) => (
                <motion.div
                  key={session.id}
                  className="card"
                  style={{ padding: '20px' }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                    <span style={{ color: '#666', fontSize: '0.9rem' }}>
                      {format(new Date(session.date), 'MMM dd, yyyy')}
                    </span>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      background: session.accuracy >= 80 
                        ? '#e8f5e8' 
                        : session.accuracy >= 60 
                        ? '#fff3e0' 
                        : '#ffebee',
                      color: session.accuracy >= 80 
                        ? '#2e7d32' 
                        : session.accuracy >= 60 
                        ? '#f57c00' 
                        : '#c62828'
                    }}>
                      {session.accuracy}%
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#333', fontWeight: '500' }}>
                      {session.correct}/{session.total} correct
                    </span>
                    <span style={{ color: '#666', fontSize: '0.9rem' }}>
                      {session.wordsPracticed} words
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {filteredVocabulary.length === 0 && !showResults && (
          <motion.div
            className="card"
            style={{ textAlign: 'center', padding: '60px 20px' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div style={{
              width: '80px',
              height: '80px',
              background: 'linear-gradient(135deg, #e0e0e0 0%, #bdbdbd 100%)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: '#666',
              fontSize: '2rem'
            }}>
              🎯
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#666', marginBottom: '10px' }}>
              No words available for practice
            </h3>
            <p style={{ color: '#999', marginBottom: '20px' }}>
              Try changing the date filter or add more words to your vocabulary.
            </p>
            <Link to="/vocabulary" className="btn">
              <Play size={20} />
              Add Words
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Practice;
