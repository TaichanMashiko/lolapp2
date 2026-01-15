import React, { useState } from 'react';
import { analyzeVideo } from '../services/geminiService';
import { saveAdviceToSheet } from '../services/sheetsService';
import { Advice } from '../types';
import { PlayCircle, Save, Loader2, CheckCircle, Search } from 'lucide-react';

const VideoAnalyzer: React.FC = () => {
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [adviceList, setAdviceList] = useState<Advice[]>([]);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setIsLoading(true);
    setAdviceList([]);
    setSaveStatus('idle');

    try {
      const results = await analyzeVideo(url, notes);
      setAdviceList(results);
    } catch (error) {
      alert("Analysis failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (adviceList.length === 0) return;
    setSaveStatus('saving');
    try {
      await saveAdviceToSheet(adviceList);
      setSaveStatus('saved');
    } catch (error) {
      console.error(error);
      setSaveStatus('error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-100">Video Analysis</h2>
        <p className="text-slate-400">Paste a YouTube URL. AI will extract actionable advice for you.</p>
      </div>

      <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">YouTube URL</label>
            <div className="relative">
              <PlayCircle className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-100 placeholder-slate-500 transition-all"
                required
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Additional Context (Optional)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Focus on finding Ahri mid lane tips..."
              className="w-full p-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent text-slate-100 h-24 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !url}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-900 font-bold rounded-lg shadow-lg shadow-amber-900/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" /> Analyzing Video Content...
              </>
            ) : (
              <>
                <Search size={20} /> Extract Knowledge
              </>
            )}
          </button>
        </form>
      </div>

      {/* Results Section */}
      {adviceList.length > 0 && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-200">Extracted Advice ({adviceList.length})</h3>
            <button
              onClick={handleSave}
              disabled={saveStatus === 'saved' || saveStatus === 'saving'}
              className={`px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                saveStatus === 'saved' 
                  ? 'bg-green-500/20 text-green-400 cursor-default'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              {saveStatus === 'saving' && <Loader2 className="animate-spin" size={18} />}
              {saveStatus === 'saved' && <CheckCircle size={18} />}
              {saveStatus === 'idle' && <Save size={18} />}
              {saveStatus === 'saved' ? 'Saved to Database' : 'Save All to Sheets'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {adviceList.map((advice, idx) => (
              <div key={idx} className="bg-slate-800 p-5 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex gap-2">
                    <span className="px-2 py-1 rounded bg-slate-700 text-xs text-slate-300 font-mono">{advice.role_tags}</span>
                    <span className="px-2 py-1 rounded bg-slate-700 text-xs text-slate-300 font-mono">{advice.champion_tags}</span>
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded ${
                    advice.importance === 'High' ? 'bg-red-500/20 text-red-400' : 
                    advice.importance === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' : 
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {advice.importance}
                  </span>
                </div>
                <p className="text-slate-200 text-lg leading-relaxed">{advice.content}</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-slate-500"></span>
                  {advice.category}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoAnalyzer;
