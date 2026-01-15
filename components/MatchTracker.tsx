import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchKnowledgeBase, saveMatchToSheet } from '../services/sheetsService';
import { Advice, Role, MatchResult } from '../types';
import { ROLES } from '../constants';
import { Swords, CheckSquare, Loader2, Trophy, Skull } from 'lucide-react';

const MatchTracker: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Step 1 Data
  const [role, setRole] = useState<Role>('Mid');
  const [champion, setChampion] = useState('');
  const [result, setResult] = useState<MatchResult>('Win');

  // Step 2 Data
  const [relevantAdvice, setRelevantAdvice] = useState<Advice[]>([]);
  const [checkedIndices, setCheckedIndices] = useState<Set<number>>(new Set());
  const [note, setNote] = useState('');

  const handleNext = async () => {
    if (!champion) {
      alert("Please enter a champion name");
      return;
    }

    setLoading(true);
    try {
      const allAdvice = await fetchKnowledgeBase();
      
      // Filter logic
      const filtered = allAdvice.filter(item => {
        const rTags = item.role_tags.toLowerCase();
        const cTags = item.champion_tags.toLowerCase();
        
        const roleMatch = rTags.includes(role.toLowerCase()) || rTags.includes('general') || rTags.includes('全般');
        const champMatch = cTags.includes(champion.toLowerCase()) || cTags.includes('general') || cTags.includes('全般');
        
        return roleMatch && champMatch;
      });

      setRelevantAdvice(filtered);
      setStep(2);
    } catch (error) {
      console.error(error);
      alert("Failed to fetch knowledge base.");
    } finally {
      setLoading(false);
    }
  };

  const toggleCheck = (index: number) => {
    const newSet = new Set(checkedIndices);
    if (newSet.has(index)) newSet.delete(index);
    else newSet.add(index);
    setCheckedIndices(newSet);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const total = relevantAdvice.length;
    const checked = checkedIndices.size;
    const rate = total > 0 ? (checked / total) * 100 : 0; // If no advice, 0% or 100%? Let's say 0 for now or handle edge case.

    try {
      await saveMatchToSheet({
        timestamp: new Date().toISOString(),
        role,
        champion,
        result,
        achievement_rate: parseFloat(rate.toFixed(2)),
        checked_count: checked,
        total_count: total,
        note
      });
      navigate('/');
    } catch (error) {
      alert("Failed to save match.");
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 1) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-100">Match Setup</h2>
          <p className="text-slate-400">Enter your game details to retrieve your focus points.</p>
        </div>

        <div className="bg-slate-800 p-8 rounded-xl border border-slate-700 shadow-xl">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Role</label>
              <div className="grid grid-cols-5 gap-2">
                {ROLES.map(r => (
                  <button
                    key={r}
                    onClick={() => setRole(r as Role)}
                    className={`p-2 rounded-lg text-sm font-bold transition-all ${
                      role === r 
                      ? 'bg-amber-500 text-slate-900 ring-2 ring-amber-500 ring-offset-2 ring-offset-slate-800' 
                      : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Champion</label>
              <input
                type="text"
                value={champion}
                onChange={e => setChampion(e.target.value)}
                placeholder="e.g. Ahri"
                className="w-full p-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-amber-500 text-slate-100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Result</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setResult('Win')}
                  className={`p-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
                    result === 'Win'
                      ? 'bg-green-600 text-white ring-2 ring-green-500 ring-offset-2 ring-offset-slate-800'
                      : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                  }`}
                >
                  <Trophy size={20} /> Victory
                </button>
                <button
                  onClick={() => setResult('Loss')}
                  className={`p-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
                    result === 'Loss'
                      ? 'bg-red-600 text-white ring-2 ring-red-500 ring-offset-2 ring-offset-slate-800'
                      : 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                  }`}
                >
                  <Skull size={20} /> Defeat
                </button>
              </div>
            </div>

            <button
              onClick={handleNext}
              disabled={loading}
              className="w-full mt-6 py-4 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-colors"
            >
              {loading ? <Loader2 className="animate-spin" /> : <>Next: Review Mindset <Swords size={20} /></>}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-100">Performance Review</h2>
        <p className="text-slate-400">Did you apply your knowledge in this game?</p>
      </div>

      <div className="space-y-6">
        {relevantAdvice.length === 0 ? (
          <div className="bg-slate-800 p-8 rounded-xl border border-dashed border-slate-600 text-center">
            <p className="text-slate-400 mb-4">No specific advice found for {champion} ({role}).</p>
            <p className="text-sm text-slate-500">Go to "Add Knowledge" to build your database!</p>
          </div>
        ) : (
          relevantAdvice.map((item, idx) => (
            <div 
              key={idx} 
              onClick={() => toggleCheck(idx)}
              className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-4 ${
                checkedIndices.has(idx)
                  ? 'bg-green-500/10 border-green-500/50'
                  : 'bg-slate-800 border-slate-700 hover:border-amber-500/50'
              }`}
            >
              <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded border flex items-center justify-center transition-colors ${
                 checkedIndices.has(idx) ? 'bg-green-500 border-green-500 text-slate-900' : 'border-slate-500'
              }`}>
                {checkedIndices.has(idx) && <CheckSquare size={16} />}
              </div>
              <div>
                <p className={`text-lg ${checkedIndices.has(idx) ? 'text-green-100' : 'text-slate-200'}`}>{item.content}</p>
                <div className="flex gap-2 mt-2">
                  <span className="text-xs bg-slate-900 px-2 py-1 rounded text-slate-400">{item.category}</span>
                  <span className="text-xs bg-slate-900 px-2 py-1 rounded text-slate-400">Importance: {item.importance}</span>
                </div>
              </div>
            </div>
          ))
        )}

        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
          <label className="block text-sm font-medium text-slate-300 mb-2">Post-Game Notes</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What went well? What didn't?"
            className="w-full p-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-amber-500 text-slate-100 h-24"
          />
        </div>

        <div className="flex items-center justify-between bg-slate-800 p-4 rounded-xl border border-slate-700">
          <div>
            <span className="text-slate-400 text-sm">Achievement Rate</span>
            <div className="text-2xl font-bold text-amber-500">
              {relevantAdvice.length > 0 ? Math.round((checkedIndices.size / relevantAdvice.length) * 100) : 0}%
            </div>
          </div>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg shadow-lg flex items-center gap-2 transition-colors"
          >
            {submitting ? <Loader2 className="animate-spin" /> : 'Record Match'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MatchTracker;
