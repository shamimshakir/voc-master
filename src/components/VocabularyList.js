import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  Calendar,
  BookOpen,
  Edit,
  Trash2,
  ArrowLeft
} from 'lucide-react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

const VocabularyList = ({ user }) => {
  const [vocabulary, setVocabulary] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [filteredVocabulary, setFilteredVocabulary] = useState([]);
  const [editingWord, setEditingWord] = useState(null);
  const location = useLocation();

  const [newWord, setNewWord] = useState({
    word: '',
    meaning: '',
    example: ''
  });

  useEffect(() => {
    loadVocabulary();
  }, [user.id]);

  useEffect(() => {
    filterVocabulary();
  }, [vocabulary, searchTerm, dateFilter]);

  const loadVocabulary = () => {
    const saved = localStorage.getItem(`vocab_${user.id}`);
    if (saved) {
      setVocabulary(JSON.parse(saved));
    }
  };

  const saveVocabulary = (newVocab) => {
    localStorage.setItem(`vocab_${user.id}`, JSON.stringify(newVocab));
    setVocabulary(newVocab);
  };

  const filterVocabulary = () => {
    let filtered = [...vocabulary];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(word => 
        word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
        word.meaning.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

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

    setFilteredVocabulary(filtered);
  };

  const handleAddWord = (e) => {
    e.preventDefault();
    if (!newWord.word || !newWord.meaning) {
      alert('Please fill in at least the word and meaning');
      return;
    }

    const wordToAdd = {
      id: Date.now(),
      ...newWord,
      dateAdded: new Date().toISOString(),
      lastReviewed: null
    };

    const updatedVocab = [...vocabulary, wordToAdd];
    saveVocabulary(updatedVocab);
    setNewWord({ word: '', meaning: '', example: '' });
    setShowAddForm(false);
  };

  const handleEditWord = (word) => {
    setEditingWord(word);
    setNewWord({
      word: word.word,
      meaning: word.meaning,
      example: word.example
    });
    setShowAddForm(true);
  };

  const handleUpdateWord = (e) => {
    e.preventDefault();
    if (!newWord.word || !newWord.meaning) {
      alert('Please fill in at least the word and meaning');
      return;
    }

    const updatedVocab = vocabulary.map(word => 
      word.id === editingWord.id 
        ? { ...word, ...newWord }
        : word
    );

    saveVocabulary(updatedVocab);
    setNewWord({ word: '', meaning: '', example: '' });
    setEditingWord(null);
    setShowAddForm(false);
  };

  const handleDeleteWord = (wordId) => {
    if (window.confirm('Are you sure you want to delete this word?')) {
      const updatedVocab = vocabulary.filter(word => word.id !== wordId);
      saveVocabulary(updatedVocab);
    }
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
                My Vocabulary
              </h1>
              <p style={{ color: '#666' }}>
                Manage and organize your learned words
              </p>
            </div>
            <motion.button
              className="btn"
              onClick={() => setShowAddForm(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Plus size={20} />
              Add New Word
            </motion.button>
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          className="card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: '250px' }}>
              <div style={{ position: 'relative' }}>
                <Search size={20} style={{ 
                  position: 'absolute', 
                  left: '12px', 
                  top: '50%', 
                  transform: 'translateY(-50%)',
                  color: '#999'
                }} />
                <input
                  type="text"
                  placeholder="Search words or meanings..."
                  className="form-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                />
              </div>
            </div>
            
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
          </div>
        </motion.div>

        {/* Add/Edit Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.div
              className="card"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h3 style={{ fontSize: '1.3rem', fontWeight: '600', color: '#333', marginBottom: '20px' }}>
                {editingWord ? 'Edit Word' : 'Add New Word'}
              </h3>
              
              <form onSubmit={editingWord ? handleUpdateWord : handleAddWord}>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Word</label>
                    <input
                      type="text"
                      className="form-input"
                      value={newWord.word}
                      onChange={(e) => setNewWord({ ...newWord, word: e.target.value })}
                      placeholder="Enter the word"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label">Meaning</label>
                    <input
                      type="text"
                      className="form-input"
                      value={newWord.meaning}
                      onChange={(e) => setNewWord({ ...newWord, meaning: e.target.value })}
                      placeholder="Enter the meaning"
                      required
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Example Sentence (Optional)</label>
                  <textarea
                    className="form-input"
                    value={newWord.example}
                    onChange={(e) => setNewWord({ ...newWord, example: e.target.value })}
                    placeholder="Enter an example sentence"
                    rows="3"
                    style={{ resize: 'vertical' }}
                  />
                </div>
                
                <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingWord(null);
                      setNewWord({ word: '', meaning: '', example: '' });
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn">
                    {editingWord ? 'Update Word' : 'Add Word'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Vocabulary List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {filteredVocabulary.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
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
                📝
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: '600', color: '#666', marginBottom: '10px' }}>
                {vocabulary.length === 0 ? 'No words yet' : 'No words found'}
              </h3>
              <p style={{ color: '#999', marginBottom: '20px' }}>
                {vocabulary.length === 0 
                  ? 'Start building your vocabulary by adding your first word!'
                  : 'Try adjusting your search or date filter.'
                }
              </p>
              {vocabulary.length === 0 && (
                <button
                  className="btn"
                  onClick={() => setShowAddForm(true)}
                >
                  <Plus size={20} />
                  Add Your First Word
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-2">
              {filteredVocabulary.map((word, index) => (
                <motion.div
                  key={word.id}
                  className="card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: '600', color: '#333' }}>
                      {word.word}
                    </h3>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => handleEditWord(word)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#667eea',
                          padding: '4px'
                        }}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteWord(word.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#e74c3c',
                          padding: '4px'
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  
                  <p style={{ color: '#666', marginBottom: '15px', lineHeight: '1.5' }}>
                    <strong>Meaning:</strong> {word.meaning}
                  </p>
                  
                  {word.example && (
                    <p style={{ color: '#888', marginBottom: '15px', lineHeight: '1.5', fontStyle: 'italic' }}>
                      <strong>Example:</strong> "{word.example}"
                    </p>
                  )}
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#999', fontSize: '0.9rem' }}>
                    <Calendar size={14} />
                    <span>Added {format(new Date(word.dateAdded), 'MMM dd, yyyy')}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default VocabularyList;
