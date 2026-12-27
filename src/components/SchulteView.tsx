import React, { useState, useEffect, useRef } from 'react';
import { GameSession, DifficultyPreference } from '../types';
import { Play, RotateCw, HelpCircle, Award, CheckCircle } from 'lucide-react';

interface SchulteViewProps {
  onGameComplete: (session: GameSession) => void;
  onBricksEarned: (count: number) => void;
  onClose?: () => void;
  defaultDifficulty?: DifficultyPreference;
}

export default function SchulteView({ onGameComplete, onBricksEarned, onClose, defaultDifficulty = 'easy' }: SchulteViewProps) {
  const [gridSize, setGridSize] = useState<number>(() =>
    defaultDifficulty === 'hard' ? 5 : defaultDifficulty === 'medium' ? 4 : 3
  ); // 3x3, 4x4, 5x5
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [numbers, setNumbers] = useState<number[]>([]);
  const [nextTarget, setNextTarget] = useState<number>(1);
  const [timer, setTimer] = useState<number>(0);
  const [gameEnded, setGameEnded] = useState<boolean>(false);
  const [mistakes, setMistakes] = useState<number>(0);

  const intervalRef = useRef<any>(null);

  // Shuffle helper
  const shuffleArray = (arr: number[]) => {
    const newArr = [...arr];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  // Generate randomized numbers
  const generateGrid = (size: number) => {
    const total = size * size;
    const arr = Array.from({ length: total }, (_, i) => i + 1);
    
    setNumbers(shuffleArray(arr));
    setNextTarget(1);
    setTimer(0);
    setMistakes(0);
    setGameEnded(false);
  };

  const handleStartGame = () => {
    generateGrid(gridSize);
    setIsPlaying(true);
    setGameEnded(false);
  };

  // Timer effect
  useEffect(() => {
    if (isPlaying && !gameEnded) {
      intervalRef.current = setInterval(() => {
        setTimer(prev => prev + 0.1);
      }, 100);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, gameEnded]);

  const handleNumberClick = (num: number) => {
    if (!isPlaying || gameEnded) return;

    if (num === nextTarget) {
      // Correct click
      const maxNum = gridSize * gridSize;
      if (num === maxNum) {
        // Game complete!
        setGameEnded(true);
        setIsPlaying(false);
        
        // Calculate bricks based on size and speed
        let bricks = 3; // base award
        if (gridSize === 3 && timer < 10) bricks += 3;
        else if (gridSize === 4 && timer < 22) bricks += 4;
        else if (gridSize === 5 && timer < 35) bricks += 5;

        // Cap or subtract for mistakes
        bricks = Math.max(1, bricks - mistakes);

        onBricksEarned(bricks);

        const session: GameSession = {
          id: `schulte_${Date.now()}`,
          gameType: 'schulte',
          score: Math.round((gridSize * gridSize * 1000) / (timer + mistakes + 1)),
          timeSpent: Math.round(timer),
          difficulty: gridSize === 3 ? 'easy' : gridSize === 4 ? 'medium' : 'hard',
          bricksEarned: bricks,
          date: new Date().toISOString()
        };
        onGameComplete(session);
      } else {
        setNextTarget(prev => prev + 1);
        setNumbers(prev => shuffleArray(prev));
      }
    } else {
      // Mistake
      setMistakes(prev => prev + 1);
    }
  };

  // LEGO Revealed Bricks styling - different colors for pixel blocks revealed
  const getRevealedColor = (num: number) => {
    const colors = [
      'bg-red-500 border-red-600',
      'bg-blue-500 border-blue-600',
      'bg-yellow-400 border-yellow-500',
      'bg-green-500 border-green-600',
      'bg-purple-500 border-purple-600',
      'bg-orange-500 border-orange-600'
    ];
    return colors[num % colors.length];
  };

  return (
    <div id="schulte-game-container" className="max-w-xl mx-auto bg-white p-6 rounded-2xl border-4 border-slate-900 shadow-xl space-y-6">
      {/* Game Title */}
      <div className="flex justify-between items-center pb-4 border-b-2 border-slate-100">
        <div>
          <span className="text-[10px] bg-red-500 text-white font-bold px-2.5 py-0.5 rounded-full uppercase">
            關卡 1：舒爾特任務 (Schulte Table)
          </span>
          <h2 className="text-xl font-black text-slate-800 mt-1">積木哥哥Bryan的積木尋寶</h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400 font-bold">主題推薦：專注與視幅範圍</p>
        </div>
      </div>

      {!isPlaying && !gameEnded ? (
        /* Configuration Screen */
        <div className="space-y-6 text-center py-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-500 leading-relaxed text-left space-y-2">
            <p className="font-bold text-slate-700">🎮 玩法說明：</p>
            <p>1. 遊戲開始後，畫面上會出現隨機排列的數字方格。</p>
            <p>2. 請在最短時間內，**按順序由 1 點擊到最大值**（3x3 到 9，5x5 到 25）。</p>
            <p>3. 點擊順序正確時，格子會翻轉並顯露**隱藏的樂高積木**！</p>
            <p>4. 藉由舒爾特方格練習，能極大擴展您的周邊視野與視覺專注力速度！</p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-black text-slate-700">選擇關卡積木規格：</p>
            <div className="flex justify-center gap-3">
              {[
                { size: 3, label: '3 x 3 基礎裝 🧱', diff: '簡易' },
                { size: 4, label: '4 x 4 進階裝 🏰', diff: '中等' },
                { size: 5, label: '5 x 5 挑戰裝 🚀', diff: '困難' }
              ].map(opt => (
                <button
                  key={opt.size}
                  onClick={() => setGridSize(opt.size)}
                  className={`px-4 py-3 rounded-xl border-2 font-bold flex flex-col items-center transition ${
                    gridSize === opt.size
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
            id="btn-schulte-play"
            onClick={handleStartGame}
            className="w-full max-w-xs py-3.5 bg-red-500 hover:bg-red-600 text-white font-black rounded-xl border-b-4 border-red-700 shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2 text-md mx-auto"
          >
            <Play className="w-5 h-5 fill-white" /> 開始闖關
          </button>
        </div>
      ) : isPlaying ? (
        /* Game Screen */
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-700 text-xs">
            <div>
              <span>下一個目標：</span>
              <span className="text-red-500 text-sm font-black">{nextTarget}</span>
            </div>
            <div>
              <span>錯誤累計：</span>
              <span className="text-rose-500 text-sm font-black">{mistakes} 次</span>
            </div>
            <div>
              <span>計時秒數：</span>
              <span className="font-mono text-sm text-slate-800 font-black">{timer.toFixed(1)}s</span>
            </div>
          </div>

          {/* Grid Layout */}
          <div 
            id="schulte-game-grid"
            className="grid gap-2 bg-slate-100 p-3 rounded-xl border-2 border-slate-200 aspect-square"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          >
            {numbers.map((num, idx) => {
              const isCleared = num < nextTarget;
              return (
                <button
                  key={idx}
                  onClick={() => handleNumberClick(num)}
                  className={`relative select-none aspect-square rounded-xl border-2 transition-all duration-200 flex items-center justify-center font-black ${
                    isCleared
                      ? `${getRevealedColor(num)} text-white shadow-inner scale-95 border-b-0`
                      : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400 active:bg-slate-50'
                  }`}
                  style={{
                    fontSize: gridSize === 3 ? '1.75rem' : gridSize === 4 ? '1.25rem' : '1rem',
                  }}
                >
                  {/* Lego Stud decoration inside card */}
                  {isCleared ? (
                    <div className="absolute top-1 left-1 w-3 h-3 rounded-full bg-white/30 border border-white/25 flex items-center justify-center">
                      <span className="text-[5px] text-white/50 scale-75 font-mono">L</span>
                    </div>
                  ) : null}

                  {isCleared ? '🧱' : num}
                </button>
              );
            })}
          </div>

          <div className="text-center">
            <button
              id="btn-schulte-abort"
              onClick={() => {
                setIsPlaying(false);
                setGameEnded(false);
              }}
              className="text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              中斷遊戲重選關卡
            </button>
          </div>
        </div>
      ) : (
        /* Completion Screen */
        <div className="space-y-6 text-center py-6 animate-fade-in">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-300">
            <CheckCircle className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-slate-800">🎉 關卡挑戰成功！</h3>
            <p className="text-xs text-slate-500">Bryan與Caden的積木工作室成功解鎖了全新積木零件</p>
          </div>

          <div className="max-w-xs mx-auto bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm space-y-2 text-left">
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">花費時間:</span>
              <span className="font-bold text-slate-800 font-mono">{timer.toFixed(1)} 秒</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">錯誤次數:</span>
              <span className="font-bold text-rose-500">{mistakes} 次</span>
            </div>
            <div className="flex justify-between font-medium border-t border-slate-200 pt-2">
              <span className="text-slate-500">解鎖獲得積木:</span>
              <span className="font-bold text-amber-500">🧱 + {Math.max(1, (gridSize === 3 ? 6 : gridSize === 4 ? 8 : 10) - mistakes)} 塊</span>
            </div>
          </div>

          <div className="flex gap-2 justify-center">
            <button
              id="btn-schulte-retry"
              onClick={() => {
                setGameEnded(false);
                handleStartGame();
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition text-xs border border-slate-300 flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" /> 再玩一次
            </button>

            <button
              id="btn-schulte-back"
              onClick={() => {
                setGameEnded(false);
                setIsPlaying(false);
                if (onClose) onClose();
              }}
              className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white font-black rounded-xl border-b-4 border-red-700 transition text-xs flex items-center gap-1 shadow"
            >
              返回大廳
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
