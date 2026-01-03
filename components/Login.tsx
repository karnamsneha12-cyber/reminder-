
import React, { useState, useMemo } from 'react';
import { getSubjects, getTimetable } from '../services/storage';

interface LoginProps {
  onLogin: (name: string, selectedSubjects: string[]) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // The official access key for the faculty system
  const OFFICIAL_ACCESS_KEY = 'FACULTY2025';

  // Get subjects that actually exist in the timetable for easier selection
  const timetableSubjects = useMemo(() => {
    const entries = getTimetable();
    const unique = Array.from(new Set(entries.map(e => e.subject)));
    const defaultList = getSubjects();
    return Array.from(new Set([...unique, ...defaultList])).sort();
  }, []);

  const toggleSubject = (subj: string) => {
    setSelectedSubjects(prev => 
      prev.includes(subj) ? prev.filter(s => s !== subj) : [...prev, subj]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!name || !password) {
      setError('Name and Access Key are required.');
      return;
    }

    // Trim password to handle accidental spaces
    if (password.trim() !== OFFICIAL_ACCESS_KEY) {
      setError(`Invalid Access Key. Please contact the administrator.`);
      return;
    }

    if (selectedSubjects.length === 0) {
      setError('Please select at least one subject to receive notifications.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      onLogin(name, selectedSubjects);
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 relative overflow-hidden">
      {/* Visual background elements */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-indigo-100 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-violet-100 rounded-full blur-3xl opacity-50"></div>

      <div className="w-full max-w-xl bg-white rounded-[2rem] shadow-2xl border border-gray-100 p-8 md:p-12 relative z-10">
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-indigo-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-indigo-200 rotate-3">
            <i className="fas fa-lock-open text-3xl"></i>
          </div>
          <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Faculty Portal</h1>
          <p className="text-gray-400 font-medium text-sm">Enter your credentials to manage your schedule</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Faculty Name</label>
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 px-5 text-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none text-gray-700 font-medium"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2 ml-1">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Access Key</label>
              </div>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 px-5 text-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none text-gray-700 font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4 px-1">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">My Subjects</label>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">Select for Notifications</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-48 overflow-y-auto p-1 custom-scrollbar">
              {timetableSubjects.map(subj => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => toggleSubject(subj)}
                  className={`px-3 py-3 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-2 group ${
                    selectedSubjects.includes(subj) 
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' 
                    : 'bg-white border-gray-200 text-gray-500 hover:border-indigo-400 hover:text-indigo-600'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl text-xs font-bold flex items-center gap-3 animate-shake">
              <i className="fas fa-exclamation-triangle"></i>
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-indigo-200 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-70"
          >
            {isLoading ? (
              <i className="fas fa-circle-notch animate-spin text-xl"></i>
            ) : (
              <>
                <span>Sign In</span>
                <i className="fas fa-chevron-right text-xs"></i>
              </>
            )}
          </button>
        </form>

        <div className="mt-8">
            <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em]">
              Faculty Schedule System • v2.1
            </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
