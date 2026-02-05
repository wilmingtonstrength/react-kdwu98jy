import React, { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';

// Supabase setup
const supabaseUrl = 'https://xxtomnbvinxuvnrrqnqb.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh4dG9tbmJ2aW54dXZucnJxbnFiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyMTk5MTksImV4cCI6MjA4NTc5NTkxOX0.Ty-KRgr9JsYr7ZEZtvm7lB2TxcdWeW1CCsJQdWyFND8';
const supabase = createClient(supabaseUrl, supabaseKey);

const TESTS = {
  speed: { label: 'Speed & Acceleration', tests: [
    { id: 'max_velocity', name: 'Max Velocity', unit: 'split sec', direction: 'higher', convert: (v) => (20.45 / v).toFixed(2), displayUnit: 'MPH' },
    { id: '5_10_fly', name: '5-10 Fly', unit: 'sec', direction: 'lower' },
    { id: '40_yard', name: '40-Yard Dash', unit: 'sec', direction: 'lower' },
    { id: '60_yard', name: '60-Yard Dash', unit: 'sec', direction: 'lower' },
  ]},
  agility: { label: 'Change of Direction', tests: [
    { id: '5_10_5', name: '5-10-5', unit: 'sec', direction: 'lower' },
    { id: '5_0_5', name: '5-0-5', unit: 'sec', direction: 'lower' },
  ]},
  power: { label: 'Power', tests: [
    { id: 'broad_jump', name: 'Broad Jump', unit: 'inches', direction: 'higher' },
    { id: 'vertical_jump', name: 'Vertical Jump', unit: 'inches', direction: 'higher' },
    { id: 'approach_jump', name: 'Approach Jump', unit: 'inches', direction: 'higher' },
    { id: 'rsi', name: 'RSI', unit: 'ratio', direction: 'higher' },
    { id: 'sl_rsi_left', name: 'Single-Leg RSI Left', unit: 'ratio', direction: 'higher' },
    { id: 'sl_rsi_right', name: 'Single-Leg RSI Right', unit: 'ratio', direction: 'higher' },
  ]},
  strength: { label: 'Strength', tests: [
    { id: 'back_squat', name: 'Back Squat', unit: 'lbs', direction: 'higher', allowKg: true },
    { id: 'front_squat', name: 'Front Squat', unit: 'lbs', direction: 'higher', allowKg: true },
    { id: 'bench_press', name: 'Bench Press', unit: 'lbs', direction: 'higher', allowKg: true },
    { id: 'deadlift', name: 'Deadlift', unit: 'lbs', direction: 'higher', allowKg: true },
    { id: 'clean', name: 'Clean', unit: 'lbs', direction: 'higher', allowKg: true },
    { id: 'snatch', name: 'Snatch', unit: 'lbs', direction: 'higher', allowKg: true },
    { id: 'chin_up', name: 'Chin-Up', unit: 'lbs', direction: 'higher', allowKg: true },
  ]}
};

const getAllTests = () => { const all = []; Object.values(TESTS).forEach(c => c.tests.forEach(t => all.push(t))); return all; };
const getTestById = (id) => getAllTests().find(t => t.id === id);

// Calculate age from birthday
const calculateAge = (birthday) => {
  if (!birthday) return null;
  const today = new Date();
  const birthDate = new Date(birthday);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

// Searchable Athlete Picker Component
function AthleteSearchPicker({ athletes, value, onChange, excludeIds = [], placeholder = "Type to search athletes..." }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  const selectedAthlete = athletes.find(a => a.id === parseInt(value));
  
  // Filter athletes: exclude already selected, filter by search term, sort by first name
  const filteredAthletes = athletes
    .filter(a => a.status === 'Active' && !excludeIds.includes(String(a.id)))
    .filter(a => {
      if (!searchTerm) return true;
      const fullName = `${a.first_name} ${a.last_name}`.toLowerCase();
      return fullName.includes(searchTerm.toLowerCase());
    })
    .sort((a, b) => a.first_name.localeCompare(b.first_name));

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchTerm]);

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
        e.preventDefault();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => Math.min(prev + 1, filteredAthletes.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredAthletes[highlightedIndex]) {
          onChange(String(filteredAthletes[highlightedIndex].id));
          setSearchTerm('');
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSearchTerm('');
        break;
    }
  };

  const handleSelect = (athleteId) => {
    onChange(String(athleteId));
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearchTerm('');
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      <div 
        onClick={() => { setIsOpen(true); inputRef.current?.focus(); }}
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          padding: '12px 16px', 
          background: 'rgba(0,0,0,0.3)', 
          border: '1px solid rgba(255,255,255,0.2)', 
          borderRadius: 8, 
          cursor: 'text',
          minHeight: 48
        }}
      >
        {selectedAthlete && !isOpen ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span style={{ color: '#fff', fontSize: 16 }}>{selectedAthlete.first_name} {selectedAthlete.last_name}</span>
            <button 
              onClick={handleClear}
              style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', padding: '0 4px', fontSize: 18 }}
            >×</button>
          </div>
        ) : (
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setIsOpen(true); }}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsOpen(true)}
            placeholder={placeholder}
            style={{ 
              background: 'transparent', 
              border: 'none', 
              color: '#fff', 
              fontSize: 16, 
              width: '100%',
              outline: 'none'
            }}
          />
        )}
      </div>
      
      {isOpen && (
        <div style={{ 
          position: 'absolute', 
          top: '100%', 
          left: 0, 
          right: 0, 
          maxHeight: 300, 
          overflowY: 'auto', 
          background: '#1a2744', 
          border: '1px solid rgba(255,255,255,0.2)', 
          borderRadius: 8, 
          marginTop: 4,
          zIndex: 1000,
          boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
        }}>
          {filteredAthletes.length === 0 ? (
            <div style={{ padding: '16px', color: '#888', textAlign: 'center' }}>
              {searchTerm ? 'No athletes found' : 'No available athletes'}
            </div>
          ) : (
            filteredAthletes.map((athlete, index) => (
              <div
                key={athlete.id}
                onClick={() => handleSelect(athlete.id)}
                style={{ 
                  padding: '12px 16px', 
                  cursor: 'pointer',
                  background: index === highlightedIndex ? 'rgba(0,212,255,0.2)' : 'transparent',
                  borderBottom: '1px solid rgba(255,255,255,0.05)'
                }}
                onMouseEnter={() => setHighlightedIndex(index)}
              >
                <div style={{ fontWeight: 500, color: '#fff' }}>{athlete.first_name} {athlete.last_name}</div>
                <div style={{ fontSize: 12, color: '#888' }}>
                  {athlete.birthday ? `${calculateAge(athlete.birthday)} yrs` : (athlete.age ? `${athlete.age} yrs` : '')}
                  {athlete.gender && ` • ${athlete.gender}`}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function SimpleChart({ data, direction }) {
  if (!data || data.length === 0) return null;
  const values = data.map(d => d.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;
  const padding = range * 0.1;
  const chartMin = minVal - padding;
  const chartMax = maxVal + padding;
  const chartRange = chartMax - chartMin;
  const width = 100;
  const height = 200;
  const pointSpacing = data.length > 1 ? width / (data.length - 1) : width / 2;
  const getY = (val) => height - ((val - chartMin) / chartRange) * height;
  const points = data.map((d, i) => ({ x: i * pointSpacing, y: getY(d.value), ...d }));
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const bestValue = direction === 'lower' ? minVal : maxVal;
  const bestY = getY(bestValue);
  return (
    <div style={{ padding: '20px 0' }}>
      <svg viewBox={`-30 -10 ${width + 60} ${height + 40}`} style={{ width: '100%', height: 250 }}>
        {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
          <g key={i}>
            <line x1={0} y1={height * pct} x2={width} y2={height * pct} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
            <text x={-10} y={height * pct + 4} fill="#888" fontSize="10" textAnchor="end">{(chartMax - pct * chartRange).toFixed(2)}</text>
          </g>
        ))}
        <line x1={0} y1={bestY} x2={width} y2={bestY} stroke="#00ff88" strokeWidth="2" strokeDasharray="5,5" />
        <text x={width + 5} y={bestY + 4} fill="#00ff88" fontSize="10">PR</text>
        <path d={linePath} fill="none" stroke="#00d4ff" strokeWidth="3" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={p.value === bestValue ? 8 : 6} fill={p.value === bestValue ? "#00ff88" : "#00d4ff"} />
            <text x={p.x} y={height + 20} fill="#888" fontSize="9" textAnchor="middle">{p.date}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState('entry');
  const [athletes, setAthletes] = useState([]);
  const [results, setResults] = useState([]);
  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const { data: athletesData } = await supabase.from('athletes').select('*').order('first_name');
    const { data: resultsData } = await supabase.from('results').select('*').order('test_date', { ascending: false });
    setAthletes(athletesData || []);
    setResults(resultsData || []);
    setLoading(false);
  };

  const showNotification = (message, type = 'success') => { 
    setNotification({ message, type }); 
    setTimeout(() => setNotification(null), 4000); 
  };

  const addAthlete = async (athlete) => {
    const { data, error } = await supabase.from('athletes').insert([{
      first_name: athlete.firstName,
      last_name: athlete.lastName,
      email: athlete.email || '',
      phone: athlete.phone || '',
      birthday: athlete.birthday || null,
      age: athlete.birthday ? calculateAge(athlete.birthday) : (athlete.age || null),
      gender: athlete.gender,
      status: 'Active'
    }]).select();
    if (data) {
      setAthletes([...athletes, data[0]].sort((a, b) => a.first_name.localeCompare(b.first_name)));
      showNotification(`${athlete.firstName} ${athlete.lastName} added!`);
      return data[0].id;
    }
    return null;
  };

  const updateAthlete = async (id, updates) => {
    const age = updates.birthday ? calculateAge(updates.birthday) : updates.age;
    const { error } = await supabase.from('athletes').update({
      first_name: updates.firstName,
      last_name: updates.lastName,
      email: updates.email,
      phone: updates.phone,
      birthday: updates.birthday || null,
      age: age,
      gender: updates.gender,
      status: updates.status
    }).eq('id', id);
    if (!error) {
      setAthletes(athletes.map(a => a.id === id ? { 
        ...a, 
        first_name: updates.firstName, 
        last_name: updates.lastName, 
        email: updates.email, 
        phone: updates.phone, 
        birthday: updates.birthday,
        age: age, 
        gender: updates.gender, 
        status: updates.status 
      } : a).sort((a, b) => a.first_name.localeCompare(b.first_name)));
      showNotification('Athlete updated!');
    }
  };

  const deleteAthlete = async (id) => {
    const { error } = await supabase.from('athletes').delete().eq('id', id);
    if (!error) {
      setAthletes(athletes.filter(a => a.id !== id));
      setResults(results.filter(r => r.athlete_id !== id));
      showNotification('Athlete deleted');
    }
  };

  const logResults = async (resultsToLog) => {
    const newResults = [];
    let prCount = 0;

    for (const result of resultsToLog) {
      const test = getTestById(result.testId);
      const previousResults = results.filter(r => r.athlete_id === result.athleteId && r.test_id === result.testId);
      let isPR = previousResults.length === 0;
      if (!isPR && previousResults.length > 0) {
        const previousBest = test.direction === 'higher' 
          ? Math.max(...previousResults.map(r => parseFloat(r.converted_value))) 
          : Math.min(...previousResults.map(r => parseFloat(r.converted_value)));
        isPR = test.direction === 'higher' ? result.convertedValue > previousBest : result.convertedValue < previousBest;
      }

      const { data, error } = await supabase.from('results').insert([{
        athlete_id: result.athleteId,
        test_id: result.testId,
        test_date: result.testDate,
        raw_value: result.rawValue,
        converted_value: result.convertedValue,
        unit: result.unit,
        is_pr: isPR
      }]).select();

      if (data) {
        newResults.push(data[0]);
        if (isPR) prCount++;
      }
    }

    setResults([...newResults, ...results]);
    if (prCount > 0) showNotification(`🏆 ${prCount} NEW PR${prCount > 1 ? 's' : ''}! Results logged!`, 'pr');
    else showNotification(`${resultsToLog.length} result${resultsToLog.length > 1 ? 's' : ''} logged!`);
    return newResults;
  };

  const updateResult = async (id, updates) => {
    const test = getTestById(updates.testId);
    let convertedValue = updates.rawValue;
    if (test && test.convert) {
      convertedValue = parseFloat(test.convert(updates.rawValue));
    }
    
    const { error } = await supabase.from('results').update({
      test_date: updates.testDate,
      raw_value: updates.rawValue,
      converted_value: convertedValue
    }).eq('id', id);
    
    if (!error) {
      setResults(results.map(r => r.id === id ? { ...r, test_date: updates.testDate, raw_value: updates.rawValue, converted_value: convertedValue } : r));
      showNotification('Result updated!');
    }
  };

  const deleteResult = async (id) => {
    const { error } = await supabase.from('results').delete().eq('id', id);
    if (!error) {
      setResults(results.filter(r => r.id !== id));
      showNotification('Result deleted');
    }
  };

  const getAthleteById = (id) => athletes.find(a => a.id === id);
  
  const getPR = (athleteId, testId) => {
    const test = getTestById(testId);
    const athleteResults = results.filter(r => r.athlete_id === athleteId && r.test_id === testId);
    if (athleteResults.length === 0) return null;
    return test.direction === 'higher' 
      ? Math.max(...athleteResults.map(r => parseFloat(r.converted_value))) 
      : Math.min(...athleteResults.map(r => parseFloat(r.converted_value)));
  };

  if (loading) return <div style={{ padding: 48, textAlign: 'center', color: '#888', background: '#0a1628', minHeight: '100vh' }}>Loading...</div>;

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0a1628 0%, #1a1a2e 50%, #16213e 100%)', fontFamily: "'Archivo', 'Helvetica Neue', sans-serif", color: '#e8e8e8' }}>
      <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900&family=Archivo+Black&display=swap" rel="stylesheet" />
      <header style={{ background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '16px 24px', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(10px)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Archivo Black', sans-serif", fontSize: 22, color: '#0a1628' }}>W</div>
            <div>
              <div style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: 20, letterSpacing: 1 }}>WILMINGTON STRENGTH</div>
              <div style={{ fontSize: 11, color: '#00d4ff', letterSpacing: 2, textTransform: 'uppercase' }}>Performance Tracking</div>
            </div>
          </div>
          <nav style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[{ id: 'entry', label: 'Test Entry' }, { id: 'athletes', label: 'Athletes' }, { id: 'dashboard', label: 'Dashboard' }, { id: 'records', label: 'Records' }, { id: 'manage', label: '⚙️ Manage' }].map(item => (
              <button key={item.id} onClick={() => setPage(item.id)} style={{ padding: '10px 20px', background: page === item.id ? 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)' : 'rgba(255,255,255,0.05)', border: 'none', borderRadius: 6, color: page === item.id ? '#0a1628' : '#e8e8e8', fontWeight: page === item.id ? 700 : 500, cursor: 'pointer', fontSize: 14 }}>{item.label}</button>
            ))}
          </nav>
        </div>
      </header>
      {notification && <div style={{ position: 'fixed', top: 80, left: '50%', transform: 'translateX(-50%)', padding: '16px 32px', background: notification.type === 'pr' ? 'linear-gradient(135deg, #00ff88 0%, #00cc6a 100%)' : 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)', borderRadius: 8, color: '#0a1628', fontWeight: 700, fontSize: 16, zIndex: 1000, boxShadow: '0 10px 40px rgba(0,212,255,0.3)' }}>{notification.message}</div>}
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
        {page === 'entry' && <TestEntryPage athletes={athletes} logResults={logResults} getPR={getPR} getAthleteById={getAthleteById} />}
        {page === 'athletes' && <AthletesPage athletes={athletes} addAthlete={addAthlete} updateAthlete={updateAthlete} deleteAthlete={deleteAthlete} results={results} />}
        {page === 'dashboard' && <DashboardPage athletes={athletes} results={results} getPR={getPR} />}
        {page === 'records' && <RecordsPage athletes={athletes} results={results} getAthleteById={getAthleteById} />}
        {page === 'manage' && <ManagePage athletes={athletes} results={results} getAthleteById={getAthleteById} updateResult={updateResult} deleteResult={deleteResult} loadData={loadData} />}
      </main>
      <style>{`* { box-sizing: border-box; } input, select, button { font-family: inherit; } input:focus, select:focus { outline: 2px solid #00d4ff; outline-offset: 2px; }`}</style>
    </div>
  );
}

function TestEntryPage({ athletes, logResults, getPR, getAthleteById }) {
  const [testDate, setTestDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTest, setSelectedTest] = useState('');
  const [useKg, setUseKg] = useState(false);
  const [entries, setEntries] = useState([{ athleteId: '', value: '' }]);
  const [submittedResults, setSubmittedResults] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const test = selectedTest ? getTestById(selectedTest) : null;

  const handleAddRow = () => setEntries([...entries, { athleteId: '', value: '' }]);
  const handleRemoveRow = (index) => { if (entries.length > 1) setEntries(entries.filter((_, i) => i !== index)); };
  const handleEntryChange = (index, field, value) => { const newEntries = [...entries]; newEntries[index][field] = value; setEntries(newEntries); };

  const handleSubmit = async () => {
    if (!selectedTest || !testDate) { alert('Please select a test and date'); return; }
    const validEntries = entries.filter(e => e.athleteId && e.value);
    if (validEntries.length === 0) { alert('Please enter at least one result'); return; }
    
    setSubmitting(true);
    const resultsToLog = validEntries.map(entry => {
      let rawValue = parseFloat(entry.value); 
      let convertedValue = rawValue;
      if (test.allowKg && useKg) convertedValue = Math.round(rawValue * 2.205 * 10) / 10;
      if (test.convert) convertedValue = parseFloat(test.convert(rawValue));
      return { athleteId: parseInt(entry.athleteId), testId: selectedTest, testDate, rawValue, convertedValue, unit: test.allowKg && useKg ? 'kg' : test.unit };
    });
    
    const logged = await logResults(resultsToLog);
    setSubmittedResults(logged.map(r => { 
      const athlete = getAthleteById(r.athlete_id); 
      return { athlete: `${athlete?.first_name} ${athlete?.last_name}`, value: r.converted_value, isPR: r.is_pr }; 
    }));
    setEntries([{ athleteId: '', value: '' }]);
    setSubmitting(false);
  };

  // Get IDs that are already selected in other rows
  const getExcludedIds = (currentIndex) => {
    return entries.filter((_, i) => i !== currentIndex).map(e => e.athleteId).filter(id => id !== '');
  };

  return (
    <div>
      <h1 style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: 32, marginBottom: 8 }}>Test Entry</h1>
      <p style={{ color: '#888', marginBottom: 32 }}>Enter results for multiple athletes at once</p>
      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 24, marginBottom: 24, border: '1px solid rgba(255,255,255,0.1)' }}>
        <h3 style={{ margin: '0 0 16px 0', color: '#00d4ff', fontSize: 14, textTransform: 'uppercase', letterSpacing: 2 }}>Session Settings</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Test Date</label>
            <input type="date" value={testDate} onChange={(e) => setTestDate(e.target.value)} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }} />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Test Type</label>
            <select value={selectedTest} onChange={(e) => setSelectedTest(e.target.value)} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }}>
              <option value="">Select a test...</option>
              {Object.entries(TESTS).map(([key, category]) => (<optgroup key={key} label={category.label}>{category.tests.map(t => (<option key={t.id} value={t.id}>{t.name}</option>))}</optgroup>))}
            </select>
          </div>
          {test?.allowKg && (
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Unit</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setUseKg(false)} style={{ flex: 1, padding: '12px', background: !useKg ? '#00d4ff' : 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, color: !useKg ? '#0a1628' : '#fff', fontWeight: 600, cursor: 'pointer' }}>LBS</button>
                <button onClick={() => setUseKg(true)} style={{ flex: 1, padding: '12px', background: useKg ? '#00d4ff' : 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, color: useKg ? '#0a1628' : '#fff', fontWeight: 600, cursor: 'pointer' }}>KG</button>
              </div>
            </div>
          )}
        </div>
      </div>
      {selectedTest && (
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 24, marginBottom: 24, border: '1px solid rgba(255,255,255,0.1)' }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#00d4ff', fontSize: 14, textTransform: 'uppercase', letterSpacing: 2 }}>Enter Results - {test?.name}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {entries.map((entry, index) => {
              const currentPR = entry.athleteId ? getPR(parseInt(entry.athleteId), selectedTest) : null;
              return (
                <div key={index} style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ flex: '2 1 250px' }}>
                    <AthleteSearchPicker
                      athletes={athletes}
                      value={entry.athleteId}
                      onChange={(val) => handleEntryChange(index, 'athleteId', val)}
                      excludeIds={getExcludedIds(index)}
                      placeholder="Type athlete name..."
                    />
                  </div>
                  <input type="number" step="0.01" placeholder={`Enter ${test?.unit || 'value'}`} value={entry.value} onChange={(e) => handleEntryChange(index, 'value', e.target.value)} style={{ flex: '1 1 120px', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }} />
                  <div style={{ width: 100, fontSize: 13, color: '#888' }}>{currentPR !== null ? `PR: ${currentPR}` : 'No PR'}</div>
                  {entries.length > 1 && <button onClick={() => handleRemoveRow(index)} style={{ padding: '8px 12px', background: 'rgba(255,100,100,0.2)', border: 'none', borderRadius: 6, color: '#ff6666', cursor: 'pointer', fontSize: 16 }}>×</button>}
                </div>
              );
            })}
          </div>
          <button onClick={handleAddRow} style={{ marginTop: 16, padding: '12px 24px', background: 'rgba(255,255,255,0.1)', border: '1px dashed rgba(255,255,255,0.3)', borderRadius: 8, color: '#fff', fontSize: 14, cursor: 'pointer', width: '100%' }}>+ Add Another Athlete</button>
        </div>
      )}
      {selectedTest && <button onClick={handleSubmit} disabled={submitting} style={{ width: '100%', padding: '20px 32px', background: submitting ? '#666' : 'linear-gradient(135deg, #00ff88 0%, #00cc6a 100%)', border: 'none', borderRadius: 12, color: '#0a1628', fontSize: 20, fontWeight: 800, cursor: submitting ? 'wait' : 'pointer', textTransform: 'uppercase', letterSpacing: 2, boxShadow: '0 4px 20px rgba(0,255,136,0.3)' }}>{submitting ? 'Saving...' : '✓ Submit All Results'}</button>}
      {submittedResults.length > 0 && (
        <div style={{ marginTop: 24, background: 'rgba(0,255,136,0.1)', borderRadius: 12, padding: 24, border: '1px solid rgba(0,255,136,0.3)' }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#00ff88' }}>✓ Just Logged</h3>
          {submittedResults.map((r, i) => (<div key={i} style={{ padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}><span style={{ fontWeight: 600 }}>{r.athlete}</span>: {r.value} {r.isPR && <span style={{ color: '#00ff88', fontWeight: 700 }}>🏆 NEW PR!</span>}</div>))}
        </div>
      )}
      {athletes.length === 0 && <div style={{ textAlign: 'center', padding: 48, color: '#666' }}><p style={{ fontSize: 18 }}>No athletes yet.</p><p>Go to Athletes page to add your first athlete.</p></div>}
    </div>
  );
}

function AthletesPage({ athletes, addAthlete, updateAthlete, deleteAthlete, results }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthday, setBirthday] = useState('');
  const [gender, setGender] = useState('Male');
  const [status, setStatus] = useState('Active');

  const resetForm = () => {
    setFirstName(''); setLastName(''); setEmail(''); setPhone(''); setBirthday(''); setGender('Male'); setStatus('Active');
    setEditingId(null); setShowForm(false);
  };

  const handleEdit = (e, athlete) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingId(athlete.id);
    setFirstName(athlete.first_name);
    setLastName(athlete.last_name);
    setEmail(athlete.email || '');
    setPhone(athlete.phone || '');
    // Ensure birthday is in YYYY-MM-DD format for the date input
    const bday = athlete.birthday ? String(athlete.birthday).slice(0, 10) : '';
    setBirthday(bday);
    setGender(athlete.gender || 'Male');
    setStatus(athlete.status || 'Active');
    setShowForm(true);
    // Scroll to top to see the form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName) return;
    
    if (editingId) {
      await updateAthlete(editingId, { firstName, lastName, email, phone, birthday, age: birthday ? calculateAge(birthday) : null, gender, status });
    } else {
      await addAthlete({ firstName, lastName, email, phone, birthday, age: birthday ? calculateAge(birthday) : null, gender, status: 'Active' });
    }
    resetForm();
  };

  const handleDelete = async (e, athlete) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Delete ${athlete.first_name} ${athlete.last_name}? This will also delete all their results.`)) {
      await deleteAthlete(athlete.id);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div><h1 style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: 32, marginBottom: 8 }}>Athletes</h1><p style={{ color: '#888' }}>{athletes.length} athletes registered</p></div>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={{ padding: '14px 28px', background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)', border: 'none', borderRadius: 8, color: '#0a1628', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>+ Add Athlete</button>
      </div>
      {showForm && (
        <form onSubmit={handleSubmit} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 24, marginBottom: 24, border: '1px solid rgba(0,212,255,0.3)' }}>
          <h3 style={{ margin: '0 0 16px 0', color: '#00d4ff' }}>{editingId ? 'Edit Athlete' : 'New Athlete'}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
            <input type="text" placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }} />
            <input type="text" placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} required style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }} />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }} />
            <input type="tel" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }} />
            <div>
              <label style={{ display: 'block', marginBottom: 4, fontSize: 12, color: '#888' }}>Birthday</label>
              <input type="date" value={birthday} onChange={(e) => setBirthday(e.target.value)} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }} />
            </div>
            <select value={gender} onChange={(e) => setGender(e.target.value)} style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }}><option>Male</option><option>Female</option></select>
            {editingId && <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }}><option>Active</option><option>Inactive</option></select>}
          </div>
          <div style={{ marginTop: 16, display: 'flex', gap: 12 }}>
            <button type="submit" style={{ padding: '12px 32px', background: 'linear-gradient(135deg, #00ff88 0%, #00cc6a 100%)', border: 'none', borderRadius: 8, color: '#0a1628', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>{editingId ? 'Save Changes' : 'Add Athlete'}</button>
            <button type="button" onClick={resetForm} style={{ padding: '12px 32px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, color: '#fff', fontSize: 16, cursor: 'pointer' }}>Cancel</button>
          </div>
        </form>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {athletes.map(athlete => {
          const athleteResults = results.filter(r => r.athlete_id === athlete.id);
          const prCount = athleteResults.filter(r => r.is_pr).length;
          const displayAge = athlete.birthday ? calculateAge(athlete.birthday) : athlete.age;
          return (
            <div key={athlete.id} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 20, border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18 }}>{athlete.first_name} {athlete.last_name}</h3>
                  <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: 14 }}>
                    {displayAge && `${displayAge} yrs`}
                    {athlete.birthday && <span style={{ color: '#666' }}> • {new Date(String(athlete.birthday).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>}
                    {athlete.gender && ` • ${athlete.gender}`}
                  </p>
                </div>
                <span style={{ padding: '4px 10px', background: athlete.status === 'Active' ? 'rgba(0,255,136,0.2)' : 'rgba(255,255,255,0.1)', color: athlete.status === 'Active' ? '#00ff88' : '#888', borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{athlete.status}</span>
              </div>
              <div style={{ marginTop: 16, display: 'flex', gap: 24 }}>
                <div><div style={{ fontSize: 24, fontWeight: 700, color: '#00d4ff' }}>{athleteResults.length}</div><div style={{ fontSize: 12, color: '#888' }}>Tests</div></div>
                <div><div style={{ fontSize: 24, fontWeight: 700, color: '#00ff88' }}>{prCount}</div><div style={{ fontSize: 12, color: '#888' }}>PRs</div></div>
              </div>
              <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
                <button onClick={(e) => handleEdit(e, athlete)} style={{ flex: 1, padding: '10px', background: 'rgba(0,212,255,0.2)', border: 'none', borderRadius: 6, color: '#00d4ff', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>Edit</button>
                <button onClick={(e) => handleDelete(e, athlete)} style={{ flex: 1, padding: '10px', background: 'rgba(255,100,100,0.2)', border: 'none', borderRadius: 6, color: '#ff6666', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ManagePage({ athletes, results, getAthleteById, updateResult, deleteResult, loadData }) {
  const [selectedAthlete, setSelectedAthlete] = useState('');
  const [selectedTestFilter, setSelectedTestFilter] = useState('');
  const [editingResult, setEditingResult] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editValue, setEditValue] = useState('');

  // Get all results for selected athlete, optionally filtered by test
  const athleteResults = selectedAthlete 
    ? results
        .filter(r => r.athlete_id === parseInt(selectedAthlete))
        .filter(r => !selectedTestFilter || r.test_id === selectedTestFilter)
        .sort((a, b) => new Date(b.test_date) - new Date(a.test_date))
    : [];

  // Get unique tests for this athlete (for the filter dropdown)
  const athleteTestIds = selectedAthlete
    ? [...new Set(results.filter(r => r.athlete_id === parseInt(selectedAthlete)).map(r => r.test_id))]
    : [];

  const handleEdit = (result) => {
    setEditingResult(result.id);
    setEditDate(result.test_date);
    setEditValue(result.raw_value);
  };

  const handleSave = async () => {
    if (editingResult) {
      const result = results.find(r => r.id === editingResult);
      await updateResult(editingResult, {
        testId: result.test_id,
        testDate: editDate,
        rawValue: parseFloat(editValue)
      });
      setEditingResult(null);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Delete this result?')) {
      await deleteResult(id);
    }
  };

  return (
    <div>
      <h1 style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: 32, marginBottom: 8 }}>⚙️ Manage Results</h1>
      <p style={{ color: '#888', marginBottom: 32 }}>Edit or delete individual test results</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Select Athlete</label>
          <AthleteSearchPicker
            athletes={athletes}
            value={selectedAthlete}
            onChange={(val) => { setSelectedAthlete(val); setSelectedTestFilter(''); }}
            placeholder="Type to search athletes..."
          />
        </div>
        
        {selectedAthlete && athleteTestIds.length > 0 && (
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Filter by Test</label>
            <select 
              value={selectedTestFilter} 
              onChange={(e) => setSelectedTestFilter(e.target.value)} 
              style={{ width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }}
            >
              <option value="">All Tests ({results.filter(r => r.athlete_id === parseInt(selectedAthlete)).length} results)</option>
              {athleteTestIds.map(testId => {
                const test = getTestById(testId);
                const count = results.filter(r => r.athlete_id === parseInt(selectedAthlete) && r.test_id === testId).length;
                return <option key={testId} value={testId}>{test?.name || testId} ({count})</option>;
              })}
            </select>
          </div>
        )}
      </div>

      {selectedAthlete && athleteResults.length > 0 && (
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)' }}>
            <strong>{athleteResults.length} result{athleteResults.length !== 1 ? 's' : ''}</strong>
            {selectedTestFilter && <span style={{ color: '#00d4ff' }}> for {getTestById(selectedTestFilter)?.name}</span>}
          </div>
          {athleteResults.map(r => {
            const test = getTestById(r.test_id);
            const isEditing = editingResult === r.id;
            return (
              <div key={r.id} style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ flex: '1 1 150px' }}>
                  <div style={{ fontWeight: 600 }}>{test?.name || r.test_id}</div>
                  <div style={{ fontSize: 13, color: '#888' }}>{r.is_pr && '🏆 PR'}</div>
                </div>
                {isEditing ? (
                  <>
                    <input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} style={{ padding: '8px 12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 6, color: '#fff', fontSize: 14 }} />
                    <input type="number" step="0.01" value={editValue} onChange={(e) => setEditValue(e.target.value)} style={{ width: 100, padding: '8px 12px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 6, color: '#fff', fontSize: 14 }} />
                    <button onClick={handleSave} style={{ padding: '8px 16px', background: '#00ff88', border: 'none', borderRadius: 6, color: '#0a1628', fontWeight: 600, cursor: 'pointer' }}>Save</button>
                    <button onClick={() => setEditingResult(null)} style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 6, color: '#fff', cursor: 'pointer' }}>Cancel</button>
                  </>
                ) : (
                  <>
                    <div style={{ color: '#888' }}>{r.test_date}</div>
                    <div style={{ fontWeight: 700, color: '#00d4ff', minWidth: 80 }}>{r.converted_value} {test?.displayUnit || test?.unit}</div>
                    <button onClick={() => handleEdit(r)} style={{ padding: '6px 12px', background: 'rgba(0,212,255,0.2)', border: 'none', borderRadius: 4, color: '#00d4ff', fontSize: 12, cursor: 'pointer' }}>Edit</button>
                    <button onClick={() => handleDelete(r.id)} style={{ padding: '6px 12px', background: 'rgba(255,100,100,0.2)', border: 'none', borderRadius: 4, color: '#ff6666', fontSize: 12, cursor: 'pointer' }}>Delete</button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedAthlete && athleteResults.length === 0 && (
        <div style={{ padding: 48, textAlign: 'center', color: '#666' }}>
          {selectedTestFilter ? 'No results for this test.' : 'No results for this athlete.'}
        </div>
      )}

      <div style={{ marginTop: 48, padding: 24, background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)' }}>
        <h3 style={{ margin: '0 0 16px 0', color: '#888' }}>Refresh Data</h3>
        <p style={{ color: '#666', marginBottom: 16, fontSize: 14 }}>If data seems out of sync, click to reload from database.</p>
        <button onClick={loadData} style={{ padding: '12px 24px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 8, color: '#fff', cursor: 'pointer' }}>🔄 Refresh Data</button>
      </div>
    </div>
  );
}

function DashboardPage({ athletes, results, getPR }) {
  const [selectedAthlete, setSelectedAthlete] = useState('');
  const [selectedTest, setSelectedTest] = useState('');
  const athlete = athletes.find(a => a.id === parseInt(selectedAthlete));
  const test = selectedTest ? getTestById(selectedTest) : null;
  const athleteResults = selectedAthlete ? results.filter(r => r.athlete_id === parseInt(selectedAthlete)) : [];
  const testResults = selectedTest && selectedAthlete ? athleteResults.filter(r => r.test_id === selectedTest).sort((a, b) => new Date(a.test_date) - new Date(b.test_date)).map(r => ({ date: new Date(r.test_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), value: parseFloat(r.converted_value), isPR: r.is_pr })) : [];
  const currentPR = selectedAthlete && selectedTest ? getPR(parseInt(selectedAthlete), selectedTest) : null;

  return (
    <div>
      <h1 style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: 32, marginBottom: 8 }}>Dashboard</h1>
      <p style={{ color: '#888', marginBottom: 32 }}>View individual athlete performance and progress</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16, marginBottom: 32 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Select Athlete</label>
          <AthleteSearchPicker
            athletes={athletes}
            value={selectedAthlete}
            onChange={(val) => { setSelectedAthlete(val); setSelectedTest(''); }}
            placeholder="Type to search athletes..."
          />
        </div>
        {selectedAthlete && (
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Select Test for Graph</label>
            <select value={selectedTest} onChange={(e) => setSelectedTest(e.target.value)} style={{ width: '100%', padding: '14px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }}>
              <option value="">Choose a test...</option>
              {Object.entries(TESTS).map(([key, category]) => (<optgroup key={key} label={category.label}>{category.tests.map(t => (<option key={t.id} value={t.id}>{t.name}</option>))}</optgroup>))}
            </select>
          </div>
        )}
      </div>
      {athlete && (
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 24, marginBottom: 24, border: '1px solid rgba(255,255,255,0.1)' }}>
          <h2 style={{ margin: '0 0 20px 0', fontSize: 20 }}>{athlete.first_name} {athlete.last_name}'s Personal Records</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
            {Object.entries(TESTS).map(([key, category]) => (
              <div key={key}>
                <h4 style={{ color: '#00d4ff', fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>{category.label}</h4>
                {category.tests.map(t => {
                  const pr = getPR(athlete.id, t.id);
                  return (<div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: 14 }}><span style={{ color: '#aaa' }}>{t.name}</span><span style={{ fontWeight: 600, color: pr !== null ? '#00ff88' : '#555' }}>{pr !== null ? `${pr} ${t.displayUnit || t.unit}` : '-'}</span></div>);
                })}
              </div>
            ))}
          </div>
        </div>
      )}
      {testResults.length > 0 && (
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 24, border: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>{test?.name} Progress</h2>
            {currentPR && <div style={{ padding: '8px 16px', background: 'rgba(0,255,136,0.2)', borderRadius: 8, color: '#00ff88', fontWeight: 700 }}>🏆 PR: {currentPR} {test?.displayUnit || test?.unit}</div>}
          </div>
          <SimpleChart data={testResults} direction={test?.direction} />
          <div style={{ marginTop: 16, fontSize: 13, color: '#888' }}>{testResults.length} test{testResults.length !== 1 ? 's' : ''} recorded{test?.direction === 'lower' && ' • Lower is better'}{test?.direction === 'higher' && ' • Higher is better'}</div>
        </div>
      )}
      {!selectedAthlete && <div style={{ textAlign: 'center', padding: 48, color: '#666' }}><p style={{ fontSize: 18 }}>Select an athlete above to view their dashboard.</p></div>}
    </div>
  );
}

function RecordsPage({ athletes, results, getAthleteById }) {
  const [selectedTest, setSelectedTest] = useState('');
  const [ageGroup, setAgeGroup] = useState('all');
  const [gender, setGender] = useState('all');
  const test = selectedTest ? getTestById(selectedTest) : null;

  const getTopFive = () => {
    if (!selectedTest) return [];
    const athleteBests = {};
    results.filter(r => r.test_id === selectedTest).forEach(r => {
      const athlete = getAthleteById(r.athlete_id);
      if (!athlete) return;
      if (gender !== 'all' && athlete.gender !== gender) return;
      const displayAge = athlete.birthday ? calculateAge(athlete.birthday) : athlete.age;
      if (ageGroup === '13under' && displayAge > 13) return;
      if (ageGroup === '14up' && displayAge < 14) return;
      const val = parseFloat(r.converted_value);
      const current = athleteBests[r.athlete_id];
      if (!current) athleteBests[r.athlete_id] = { ...r, converted_value: val };
      else if (test.direction === 'higher' && val > current.converted_value) athleteBests[r.athlete_id] = { ...r, converted_value: val };
      else if (test.direction === 'lower' && val < current.converted_value) athleteBests[r.athlete_id] = { ...r, converted_value: val };
    });
    return Object.values(athleteBests).sort((a, b) => test.direction === 'higher' ? b.converted_value - a.converted_value : a.converted_value - b.converted_value).slice(0, 5);
  };

  const topFive = getTopFive();

  return (
    <div>
      <h1 style={{ fontFamily: "'Archivo Black', sans-serif", fontSize: 32, marginBottom: 8 }}>🏆 Records</h1>
      <p style={{ color: '#888', marginBottom: 32 }}>Top 5 performances by test, age group, and gender</p>
      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 24, marginBottom: 24, border: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Test</label>
            <select value={selectedTest} onChange={(e) => setSelectedTest(e.target.value)} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }}>
              <option value="">Select a test...</option>
              {Object.entries(TESTS).map(([key, category]) => (<optgroup key={key} label={category.label}>{category.tests.map(t => (<option key={t.id} value={t.id}>{t.name}</option>))}</optgroup>))}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Age Group</label>
            <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }}>
              <option value="all">All Ages</option>
              <option value="13under">13 & Under</option>
              <option value="14up">14 & Up</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: '#aaa' }}>Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)} style={{ width: '100%', padding: '12px 16px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, color: '#fff', fontSize: 16 }}>
              <option value="all">All</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>
        </div>
      </div>
      {selectedTest && (
        <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
          <div style={{ background: 'linear-gradient(135deg, rgba(0,212,255,0.2) 0%, rgba(0,153,204,0.2) 100%)', padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Top 5 - {test?.name}{ageGroup !== 'all' && ` (${ageGroup === '13under' ? '13 & Under' : '14 & Up'})`}{gender !== 'all' && ` - ${gender}`}</h2>
            <p style={{ margin: '4px 0 0 0', color: '#888', fontSize: 14 }}>{test?.direction === 'lower' ? 'Fastest times' : 'Best results'}</p>
          </div>
          {topFive.length > 0 ? (
            <div>
              {topFive.map((r, i) => {
                const athlete = getAthleteById(r.athlete_id);
                const displayAge = athlete?.birthday ? calculateAge(athlete.birthday) : athlete?.age;
                const medals = ['🥇', '🥈', '🥉', '4th', '5th'];
                return (
                  <div key={r.id} style={{ display: 'flex', alignItems: 'center', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: i === 0 ? 'rgba(255,215,0,0.1)' : 'transparent' }}>
                    <div style={{ width: 50, fontSize: i < 3 ? 28 : 18, fontWeight: 700, color: i < 3 ? '#fff' : '#888' }}>{medals[i]}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 16 }}>{athlete ? `${athlete.first_name} ${athlete.last_name}` : 'Unknown'}</div>
                      <div style={{ color: '#888', fontSize: 13 }}>{displayAge && `${displayAge} yrs • `}{athlete?.gender}{' • '}{new Date(r.test_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: i === 0 ? '#ffd700' : '#00ff88' }}>{r.converted_value} <span style={{ fontSize: 14, fontWeight: 500, color: '#888' }}>{test?.displayUnit || test?.unit}</span></div>
                  </div>
                );
              })}
            </div>
          ) : <div style={{ padding: 48, textAlign: 'center', color: '#666' }}>No results found for this filter combination.</div>}
        </div>
      )}
      {!selectedTest && <div style={{ textAlign: 'center', padding: 48, color: '#666' }}><p style={{ fontSize: 18 }}>Select a test above to view the leaderboard.</p></div>}
    </div>
  );
}