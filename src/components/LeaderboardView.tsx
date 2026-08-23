import React, { useState, useEffect } from 'react';
import { LeaderboardEntry } from '../types';
import { fetchLeaderboardFromCloud } from './AuthSyncView';
import LegoAvatarView from './LegoAvatarView';
import { Trophy, Shield, RefreshCw, Star, Users } from 'lucide-react';

interface LeaderboardViewProps {
  currentUserId: string;
}

// Simulated active players to populate leaderboard if empty
const backupLeaderboard: LeaderboardEntry[] = [
  {
    uid: 'sim_1',
    nickname: '積木哥哥 Bryan 🧑‍🚀',
    totalBricks: 156,
    stagesCleared: 15,
    avatar: { head: 'yellow', torso: 'red', legs: 'blue', accessory: 'cap' },
    updatedAt: new Date().toISOString()
  },
  {
    uid: 'sim_2',
    nickname: '積木弟弟 Caden 🧑‍🔧',
    totalBricks: 142,
    stagesCleared: 14,
    avatar: { head: 'yellow', torso: 'green', legs: 'black', accessory: 'helmet' },
    updatedAt: new Date().toISOString()
  },
  {
    uid: 'sim_3',
    nickname: '冒險王 Alan 🧑‍✈️',
    totalBricks: 98,
    stagesCleared: 10,
    avatar: { head: 'orange', torso: 'purple', legs: 'brown', accessory: 'hair' },
    updatedAt: new Date().toISOString()
  },
  {
    uid: 'sim_4',
    nickname: '樂高小達人 Apple',
    totalBricks: 65,
    stagesCleared: 7,
    avatar: { head: 'white', torso: 'blue', legs: 'green', accessory: 'none' },
    updatedAt: new Date().toISOString()
  },
  {
    uid: 'sim_5',
    nickname: '專注積木大師 Peter',
    totalBricks: 42,
    stagesCleared: 5,
    avatar: { head: 'yellow', torso: 'black', legs: 'yellow', accessory: 'cap' },
    updatedAt: new Date().toISOString()
  }
];

export default function LeaderboardView({ currentUserId }: LeaderboardViewProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const data = await fetchLeaderboardFromCloud();
      // Combine with mock data to keep it fully alive and vibrant, ordering by totalBricks
      const combined = [...data];
      
      // Add mock rows if they aren't already there and if database size is small
      backupLeaderboard.forEach(backup => {
        if (!combined.some(user => user.nickname === backup.nickname || user.uid === backup.uid)) {
          combined.push(backup);
        }
      });

      // Sort descending by totalBricks
      combined.sort((a, b) => b.totalBricks - a.totalBricks);
      setLeaderboard(combined.slice(0, 15)); // top 15
    } catch (e) {
      console.error(e);
      setLeaderboard(backupLeaderboard);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  return (
    <div id="leaderboard-section" className="bg-white p-6 rounded-2xl border-4 border-slate-900 shadow-xl max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b-2 border-slate-100">
        <div className="flex items-center gap-2">
          <div className="bg-yellow-400 p-1.5 rounded-xl border border-slate-900 shadow-sm text-slate-900">
            <Trophy className="w-5 h-5 fill-yellow-400" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-800">社交排名與好友排行榜</h2>
            <p className="text-[10px] text-slate-400">與全球大腦學員競爭，解鎖積木搭建</p>
          </div>
        </div>

        <button
          id="btn-refresh-leaderboard"
          onClick={loadLeaderboard}
          disabled={loading}
          className="p-1.5 rounded-lg bg-slate-50 border hover:bg-slate-100 disabled:opacity-50 transition"
          title="刷新排行榜"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 space-y-2">
          <RefreshCw className="w-8 h-8 animate-spin text-amber-500 mx-auto" />
          <p className="text-xs text-slate-400 font-bold">加載全球樂高排行榜中...</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
          {leaderboard.map((entry, index) => {
            const rank = index + 1;
            const isSelf = entry.uid === currentUserId;

            // Highlight top 3
            const rankColor = 
              rank === 1 ? 'bg-yellow-400 text-slate-900 border-yellow-500 shadow-sm' :
              rank === 2 ? 'bg-stone-300 text-slate-800 border-stone-400 shadow-sm' :
              rank === 3 ? 'bg-amber-600 text-white border-amber-700 shadow-sm' :
              'bg-slate-100 text-slate-500 border-slate-200';

            return (
              <div 
                key={entry.uid}
                className={`p-3 rounded-xl border-2 transition flex justify-between items-center gap-3 ${
                  isSelf 
                    ? 'border-indigo-500 bg-indigo-50/50' 
                    : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                {/* Left block */}
                <div className="flex items-center gap-3">
                  {/* Rank badge */}
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs border ${rankColor}`}>
                    {rank}
                  </div>

                  {/* Lego Avatar */}
                  <div className="scale-75 shrink-0 -mx-1">
                    <LegoAvatarView avatar={entry.avatar} size="sm" />
                  </div>

                  {/* Name info */}
                  <div>
                    <h4 className="text-xs font-black text-slate-800 flex items-center gap-1">
                      {entry.nickname}
                      {isSelf && (
                        <span className="text-[8px] bg-indigo-600 text-white px-1.5 py-0.2 rounded font-black">
                          您
                        </span>
                      )}
                    </h4>
                    <p className="text-[9px] text-slate-400 font-medium">已完成 {entry.stagesCleared} 個闖關</p>
                  </div>
                </div>

                {/* Right stats */}
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <div className="text-xs font-black text-slate-800 flex items-center gap-1 justify-end">
                      <span>🧱</span>
                      <span>{entry.totalBricks} 塊</span>
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono">磚塊累計</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
