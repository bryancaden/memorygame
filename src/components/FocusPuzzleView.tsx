import React, { useState, useEffect } from 'react';
import { GameSession, DifficultyPreference } from '../types';
import { Play, RotateCw, Eye, Check, ShieldCheck, Heart } from 'lucide-react';

interface FocusPuzzleViewProps {
  onGameComplete: (session: GameSession) => void;
  onBricksEarned: (count: number) => void;
  onClose?: () => void;
  defaultDifficulty?: DifficultyPreference;
}

const colorsList = [
  { key: 'blank', bg: 'bg-slate-100 border-slate-300', hex: '#F1F5F9' },
  { key: 'red', bg: 'bg-red-500 border-red-600', hex: '#EF4444' },
  { key: 'blue', bg: 'bg-blue-500 border-blue-600', hex: '#3B82F6' },
  { key: 'yellow', bg: 'bg-yellow-400 border-yellow-500', hex: '#FCD34D' },
  { key: 'green', bg: 'bg-green-500 border-green-600', hex: '#10B981' }
];

export default function FocusPuzzleView({ onGameComplete, onBricksEarned, onClose, defaultDifficulty = 'easy' }: FocusPuzzleViewProps) {
  const [level, setLevel] = useState<'easy' | 'medium' | 'hard'>(defaultDifficulty);
  const [gameState, setGameState] = useState<'config' | 'memorize' | 'assemble' | 'result'>('config');
  const [gridSize, setGridSize] = useState<number>(3); // 3x3, 4x4, 5x5
  const [targetPattern, setTargetPattern] = useState<string[]>([]);
  const [userPattern, setUserPattern] = useState<string[]>([]);
  const [memorizeTime, setMemorizeTime] = useState<number>(5);
  const [timer, setTimer] = useState<number>(0);
  const [scorePercent, setScorePercent] = useState<number>(0);

  // Initialize and generate pattern
  const startChallenge = () => {
    let size = 3;
    let viewTime = 5;
    if (level === 'medium') { size = 4; viewTime = 6; }
    if (level === 'hard') { size = 5; viewTime = 8; }

    setGridSize(size);
    setMemorizeTime(viewTime);
    setTimer(viewTime);

    // Generate random pattern
    const totalCells = size * size;
    const newPattern: string[] = [];
    for (let i = 0; i < totalCells; i++) {
      // Pick random color (excluding blank for at least some cells)
      const randIdx = Math.floor(Math.random() * (colorsList.length - 1)) + 1; // 1 to 4
      // Sometimes leave blank (20% chance)
      newPattern.push(Math.random() < 0.2 ? 'blank' : colorsList[randIdx].key);
    }

    setTargetPattern(newPattern);
    setUserPattern(Array(totalCells).fill('blank'));
    setGameState('memorize');
  };

  // Timer for memorizing
  useEffect(() => {
    if (gameState === 'memorize') {
      const interval = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            setGameState('assemble');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameState]);

  const handleCellClick = (idx: number) => {
    if (gameState !== 'assemble') return;

    const currentKey = userPattern[idx];
    const currentIdx = colorsList.findIndex(c => c.key === currentKey);
    const nextIdx = (currentIdx + 1) % colorsList.length;
    const nextKey = colorsList[nextIdx].key;

    const updated = [...userPattern];
    updated[idx] = nextKey;
    setUserPattern(updated);
  };

  const handleVerify = () => {
    // Compare targetPattern and userPattern
    let correct = 0;
    const total = gridSize * gridSize;
    
    for (let i = 0; i < total; i++) {
      if (targetPattern[i] === userPattern[i]) {
        correct++;
      }
    }

    const percent = Math.round((correct / total) * 100);
    setScorePercent(percent);
    setGameState('result');

    // Award bricks based on accuracy!
    let bricks = 1; // participation brick
    if (percent === 100) {
      bricks = level === 'easy' ? 4 : level === 'medium' ? 6 : 8;
    } else if (percent >= 80) {
      bricks = level === 'easy' ? 2 : level === 'medium' ? 4 : 5;
    } else if (percent >= 50) {
      bricks = 2;
    }
    onBricksEarned(bricks);

    const session: GameSession = {
      id: `focus_puzzle_${Date.now()}`,
      gameType: 'focus-puzzle',
      score: percent,
      timeSpent: memorizeTime,
      difficulty: level,
      bricksEarned: bricks,
      date: new Date().toISOString()
    };
    onGameComplete(session);
  };

  return (
    <div id="focus-puzzle-container" className="max-w-xl mx-auto bg-white p-6 rounded-2xl border-4 border-slate-900 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b-2 border-slate-100">
        <div>
          <span className="text-[10px] bg-sky-500 text-white font-bold px-2.5 py-0.5 rounded-full uppercase">
            關卡 2：專注力拼圖挑戰 (Focus Puzzle)
          </span>
          <h2 className="text-xl font-black text-slate-800 mt-1">積木藍圖拼裝特訓</h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400 font-bold">主題推薦：視覺工作記憶</p>
        </div>
      </div>

      {gameState === 'config' && (
        <div className="space-y-6 text-center py-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-500 leading-relaxed text-left space-y-2">
            <p className="font-bold text-slate-700">🧩 玩法說明：</p>
            <p>1. 遊戲開始後，中央會顯示一個由**多色樂高積木排成的彩繪圖案**。</p>
            <p>2. 您有數秒時間記住這個圖案（紅、藍、黃、綠積木的位置）。</p>
            <p>3. 倒數結束後圖案隱藏。請**點擊空格子變更顏色**，將其還原為原本的模樣！</p>
            <p>4. 此挑戰主要考驗大腦的專注廣度與短期圖形解構記憶！</p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-black text-slate-700">選擇記憶難度規格：</p>
            <div className="flex justify-center gap-3">
              {[
                { key: 'easy', label: '基礎裝 (3x3) 🎨', diff: '簡易' },
                { key: 'medium', label: '典藏版 (4x4) 🏰', diff: '中等' },
                { key: 'hard', label: '極限大師 (5x5) 🚀', diff: '挑戰' }
              ].map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setLevel(opt.key as any)}
                  className={`px-4 py-3 rounded-xl border-2 font-bold flex flex-col items-center transition ${
                    level === opt.key
                      ? 'border-slate-800 bg-amber-400 text-slate-900 shadow-md scale-105'
                      : 'border-slate-200 bg-slate-50 text-slate-500 text-xs hover:bg-slate-100'
                  }`}
                >
                  <span className="text-xs">{opt.label}</span>
                  <span className="text-[10px] opacity-75 mt-0.5">{opt.diff}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            id="btn-puzzle-start"
            onClick={startChallenge}
            className="w-full max-w-xs py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-black rounded-xl border-b-4 border-sky-700 shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2 text-md mx-auto"
          >
            <Play className="w-5 h-5 fill-white" /> 開始搭建
          </button>
        </div>
      )}

      {gameState === 'memorize' && (
        <div className="space-y-4 text-center">
          <div className="bg-amber-100 text-amber-900 px-4 py-2.5 rounded-xl border border-amber-300 font-bold text-xs flex justify-between items-center">
            <span className="flex items-center gap-1"><Eye className="w-4 h-4 animate-pulse" /> 請專注記憶此樂高圖案！</span>
            <span className="text-sm text-red-600 font-black">剩餘 {timer} 秒</span>
          </div>

          {/* Render Target grid */}
          <div 
            id="puzzle-memorize-grid"
            className="grid gap-2 bg-slate-200 p-4 rounded-2xl max-w-[320px] mx-auto aspect-square border-2 border-slate-300"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          >
            {targetPattern.map((color, idx) => {
              const matchedCol = colorsList.find(c => c.key === color) || colorsList[0];
              return (
                <div
                  key={idx}
                  className={`aspect-square rounded-xl border-2 shadow-sm relative transition duration-300 ${matchedCol.bg}`}
                >
                  {/* Lego stud decoration */}
                  {color !== 'blank' && (
                    <div className="absolute top-1 left-1 w-3 h-3 rounded-full bg-white/30 border border-white/20" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {gameState === 'assemble' && (
        <div className="space-y-4">
          <div className="bg-sky-50 text-sky-800 px-4 py-2.5 rounded-xl border border-sky-200 font-bold text-xs flex justify-between items-center">
            <span>🛠️ 藍圖已隱藏，點擊格子填入正確積木：</span>
            <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded text-slate-600">拼裝中</span>
          </div>

          {/* Render assembly interface */}
          <div 
            id="puzzle-assemble-grid"
            className="grid gap-2 bg-slate-200 p-4 rounded-2xl max-w-[320px] mx-auto aspect-square border-2 border-slate-300"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          >
            {userPattern.map((color, idx) => {
              const matchedCol = colorsList.find(c => c.key === color) || colorsList[0];
              return (
                <button
                  key={idx}
                  onClick={() => handleCellClick(idx)}
                  className={`aspect-square rounded-xl border-2 shadow-sm relative transition duration-150 flex items-center justify-center hover:scale-102 ${matchedCol.bg}`}
                >
                  {/* Lego stud decoration */}
                  {color !== 'blank' && (
                    <div className="absolute top-1 left-1 w-3 h-3 rounded-full bg-white/30 border border-white/20" />
                  )}
                  {color === 'blank' && (
                    <span className="text-xs text-slate-300 font-black">+</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Color Pallet Hints */}
          <div className="flex justify-center gap-2 pt-2">
            {colorsList.map(c => (
              <div key={c.key} className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                <div className={`w-3.5 h-3.5 rounded border border-slate-400 ${c.bg}`} />
                <span>{c.key === 'blank' ? '空白' : c.key === 'red' ? '紅' : c.key === 'blue' ? '藍' : c.key === 'yellow' ? '黃' : '綠'}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-2 max-w-sm mx-auto pt-2">
            <button
              id="btn-puzzle-abort"
              onClick={() => setGameState('config')}
              className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition text-xs border border-slate-300"
            >
              不拼了，重新設定
            </button>
            <button
              id="btn-puzzle-verify"
              onClick={handleVerify}
              className="flex-1 py-2 bg-sky-500 hover:bg-sky-600 text-white font-black rounded-xl border-b-4 border-sky-700 transition text-xs shadow"
            >
              驗證拼裝結果 🏁
            </button>
          </div>
        </div>
      )}

      {gameState === 'result' && (
        <div className="space-y-6 text-center py-6 animate-fade-in">
          <div className="w-20 h-20 bg-sky-100 text-sky-600 rounded-full flex items-center justify-center mx-auto border-4 border-sky-300">
            <ShieldCheck className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-slate-800">
              {scorePercent === 100 ? '👑 完美復刻！100% 精準度！' : scorePercent >= 80 ? '💪 非常接近！優秀大腦拼接！' : '🧱 再接再厲，多加訓練！'}
            </h3>
            <p className="text-xs text-slate-500">積木弟弟Caden對您的拼接模型進行了驗證</p>
          </div>

          {/* Comparison grids */}
          <div className="flex justify-center gap-8 items-center py-2">
            <div>
              <p className="text-[10px] font-bold text-slate-400 mb-1">您的拼裝：</p>
              <div 
                className="grid gap-1 bg-slate-100 p-2 rounded-xl"
                style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 10px))` }}
              >
                {userPattern.map((color, idx) => {
                  const matchedCol = colorsList.find(c => c.key === color) || colorsList[0];
                  return (
                    <div key={idx} className={`w-3.5 h-3.5 rounded-sm border-[1px] ${matchedCol.bg}`} />
                  );
                })}
              </div>
            </div>

            <div className="text-xl font-bold text-slate-300">VS</div>

            <div>
              <p className="text-[10px] font-bold text-slate-400 mb-1">目標藍圖：</p>
              <div 
                className="grid gap-1 bg-slate-100 p-2 rounded-xl"
                style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 10px))` }}
              >
                {targetPattern.map((color, idx) => {
                  const matchedCol = colorsList.find(c => c.key === color) || colorsList[0];
                  return (
                    <div key={idx} className={`w-3.5 h-3.5 rounded-sm border-[1px] ${matchedCol.bg}`} />
                  );
                })}
              </div>
            </div>
          </div>

          <div className="max-w-xs mx-auto bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm space-y-2 text-left">
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">拼接精準度:</span>
              <span className="font-black text-sky-600">{scorePercent}%</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">規格難度:</span>
              <span className="font-bold text-slate-800">{level === 'easy' ? '基礎裝 (3x3)' : level === 'medium' ? '典藏版 (4x4)' : '極限大師 (5x5)'}</span>
            </div>
            <div className="flex justify-between font-medium border-t border-slate-200 pt-2">
              <span className="text-slate-500">解鎖獲得積木:</span>
              <span className="font-black text-amber-500">🧱 + {scorePercent === 100 ? (level === 'easy' ? 4 : level === 'medium' ? 6 : 8) : scorePercent >= 80 ? (level === 'easy' ? 2 : level === 'medium' ? 4 : 5) : 1} 塊</span>
            </div>
          </div>

          <div className="flex gap-2 justify-center">
            <button
              id="btn-puzzle-retry"
              onClick={() => {
                setGameState('config');
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition text-xs border border-slate-300 flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" /> 重新設定
            </button>

            <button
              id="btn-puzzle-back"
              onClick={() => {
                setGameState('config');
                if (onClose) onClose();
              }}
              className="px-6 py-2.5 bg-sky-500 hover:bg-sky-600 text-white font-black rounded-xl border-b-4 border-sky-700 transition text-xs flex items-center gap-1 shadow"
            >
              返回大廳
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
