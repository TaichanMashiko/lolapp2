import React, { useEffect, useState } from 'react';
import { fetchMatchHistory } from '../services/sheetsService';
import { MatchRecord } from '../types';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, Cell
} from 'recharts';
import { TrendingUp, Trophy, Target, AlertCircle } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [history, setHistory] = useState<MatchRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchMatchHistory();
        setHistory(data);
      } catch (e) {
        console.error("Failed to load history", e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  // --- Statistics Calculation ---
  const totalGames = history.length;
  const wins = history.filter(h => h.result === 'Win').length;
  const winRate = totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : '0';
  const avgAchievement = totalGames > 0 
    ? (history.reduce((acc, curr) => acc + curr.achievement_rate, 0) / totalGames).toFixed(1) 
    : '0';

  // --- Chart Data Preparation ---
  
  // 1. Trend Line (Last 10 games)
  const trendData = history.slice(-15).map((h, i) => ({
    game: i + 1,
    achievement: h.achievement_rate,
    result: h.result
  }));

  // 2. Correlation (Achievement Buckets vs Win Rate)
  const buckets = [
    { name: '0-25%', min: 0, max: 25, wins: 0, total: 0 },
    { name: '26-50%', min: 26, max: 50, wins: 0, total: 0 },
    { name: '51-75%', min: 51, max: 75, wins: 0, total: 0 },
    { name: '76-100%', min: 76, max: 100, wins: 0, total: 0 },
  ];

  history.forEach(match => {
    const bucket = buckets.find(b => match.achievement_rate >= b.min && match.achievement_rate <= b.max);
    if (bucket) {
      bucket.total += 1;
      if (match.result === 'Win') bucket.wins += 1;
    }
  });

  const correlationData = buckets.map(b => ({
    name: b.name,
    winRate: b.total > 0 ? (b.wins / b.total) * 100 : 0
  }));

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-100">Performance Dashboard</h2>
        <p className="text-slate-400">Track your mindset discipline and its impact on victory.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 rounded-lg text-amber-500">
              <Trophy size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-400">Win Rate</p>
              <h3 className="text-2xl font-bold text-slate-100">{winRate}%</h3>
            </div>
          </div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-lg text-blue-500">
              <Target size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-400">Avg. Mindset Score</p>
              <h3 className="text-2xl font-bold text-slate-100">{avgAchievement}%</h3>
            </div>
          </div>
        </div>
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-500/10 rounded-lg text-purple-500">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-400">Games Tracked</p>
              <h3 className="text-2xl font-bold text-slate-100">{totalGames}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Trend Chart */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <h3 className="text-lg font-semibold mb-6">Mindset Consistency (Last 15 Games)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="game" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="achievement" 
                  stroke="#fbbf24" 
                  strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 8 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Correlation Chart */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
          <h3 className="text-lg font-semibold mb-6">Does Mindset = Wins?</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={correlationData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" unit="%" />
                <Tooltip 
                  cursor={{fill: '#334155', opacity: 0.4}}
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
                />
                <Bar dataKey="winRate" radius={[4, 4, 0, 0]}>
                   {correlationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.winRate > 50 ? '#10b981' : '#64748b'} />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent History List */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-lg overflow-hidden">
        <div className="p-6 border-b border-slate-700">
          <h3 className="text-lg font-semibold">Recent Matches</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-900/50 text-slate-400 text-xs uppercase">
              <tr>
                <th className="px-6 py-4">Role / Champ</th>
                <th className="px-6 py-4">Result</th>
                <th className="px-6 py-4">Mindset Score</th>
                <th className="px-6 py-4">Note</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {history.slice().reverse().slice(0, 5).map((match, idx) => (
                <tr key={idx} className="hover:bg-slate-700/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-200">{match.champion}</div>
                    <div className="text-xs text-slate-500">{match.role}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${match.result === 'Win' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {match.result.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-amber-500" 
                          style={{ width: `${match.achievement_rate}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{Math.round(match.achievement_rate)}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400 truncate max-w-xs">
                    {match.note || '-'}
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">
                    {new Date(match.timestamp).toLocaleDateString()}
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                      <AlertCircle size={32} />
                      <p>No matches recorded yet. Start by extracting knowledge or tracking a game.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
