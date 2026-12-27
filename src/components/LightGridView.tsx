import React, { useState, useEffect, useRef } from 'react';
import { GameSession, DifficultyPreference } from '../types';
import { Play, RotateCw, Sparkles, Heart, Trophy, Music } from 'lucide-react';

interface LightGridViewProps {
  onGameComplete: (session: GameSession) => void;
  onBricksEarned: (count: number) => void;
  onClose?: () => void;
  defaultSoundEnabled?: boolean;
  defaultDifficulty?: DifficultyPreference;
}

export default function LightGridView({
  onGameComplete,
  onBricksEarned,
  onClose,
  defaultSoundEnabled = true,
  defaultDifficulty = 'easy',
}: LightGridViewProps) {
  const [gridSize, setGridSize] = useState<number>(() =>
    defaultDifficulty === 'hard' ? 8 : defaultDifficulty === 'medium' ? 6 : 5
  ); // 5 to 10 slider
  const [gameState, setGameState] = useState<'config' | 'playing' | 'showing' | 'user-input' | 'result'>('config');
  const [sequence, setSequence] = useState<number[]>([]);
  const [userSequence, setUserSequence] = useState<number[]>([]);
  const [round, setRound] = useState<number>(1);
  const [lives, setLives] = useState<number>(3);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(defaultSoundEnabled);

  const audioCtxRef = useRef<AudioContext | null>(null);

  // Play audio tone
  const playTone = (frequency: number, duration: number) => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Audio play failed:', e);
    }
  };

  const getFreqForCell = (idx: number) => {
    // Map cell index to a frequency
    const baseFreq = 220; // A3
    const step = 15;
    return baseFreq + (idx % 25) * step;
  };

  const handleStartGame = () => {
    setRound(1);
    setLives(3);
    setGameState('playing');
    generateSequence(1, 3); // round 1: length 3
  };

  const generateSequence = (currentRound: number, length: number) => {
    setGameState('showing');
    setUserSequence([]);
    
    const newSeq: number[] = [];
    const totalCells = gridSize * gridSize;
    for (let i = 0; i < length; i++) {
      newSeq.push(Math.floor(Math.random() * totalCells));
    }
    
    setSequence(newSeq);
    playSequence(newSeq);
  };

  const playSequence = async (seq: number[]) => {
    // Wait a brief moment before starting
    await new Promise(resolve => setTimeout(resolve, 800));

    for (let i = 0; i < seq.length; i++) {
      const cellIdx = seq[i];
      
      // Flash ON
      setActiveCell(cellIdx);
      playTone(getFreqForCell(cellIdx), 0.3);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Flash OFF
      setActiveCell(null);
      await new Promise(resolve => setTimeout(resolve, 250));
    }

    setGameState('user-input');
  };

  const handleCellClick = (idx: number) => {
    if (gameState !== 'user-input') return;

    // Visual & audio feedback for player tap
    setActiveCell(idx);
    playTone(getFreqForCell(idx), 0.15);
    setTimeout(() => setActiveCell(null), 150);

    const newUserSeq = [...userSequence, idx];
    setUserSequence(newUserSeq);

    // Validate the current step
    const stepIndex = newUserSeq.length - 1;
    if (newUserSeq[stepIndex] !== sequence[stepIndex]) {
      // Mistake!
      playTone(150, 0.5); // sad bass buzz
      const newLives = lives - 1;
      setLives(newLives);

      if (newLives <= 0) {
        // Game Over!
        endGame(false);
      } else {
        // Redo current sequence
        alert('⚠️ 記錯次序了！積木弟弟Caden幫你補回一個心心，再看一次！');
        generateSequence(round, sequence.length);
      }
      return;
    }

    // Check if full sequence completed
    if (newUserSeq.length === sequence.length) {
      playTone(880, 0.2); // high happy sound
      
      if (round >= 5) {
        // Won the game / maximum rounds cleared
        endGame(true);
      } else {
        // Go to next round
        const nextRound = round + 1;
        setRound(nextRound);
        // length is round + 2 (Round 2: 4 steps, Round 5: 7 steps)
        setTimeout(() => {
          generateSequence(nextRound, nextRound + 2);
        }, 1000);
      }
    }
  };

  const endGame = (success: boolean) => {
    setGameState('result');
    
    // Calculate bricks earned
    let bricks = 1; // base
    if (success) {
      bricks = gridSize - 1; // scale with grid size (up to 9 bricks!)
    } else if (round > 1) {
      bricks = Math.min(gridSize, round);
    }
    onBricksEarned(bricks);

    const score = round * 100 + gridSize * 15;

    const session: GameSession = {
      id: `light_grid_${Date.now()}`,
      gameType: 'light-grid',
      score: score,
      timeSpent: round * 10,
      difficulty: `${gridSize}x${gridSize}`,
      bricksEarned: bricks,
      date: new Date().toISOString()
    };
    onGameComplete(session);
  };

  return (
    <div id="light-grid-game" className="max-w-xl mx-auto bg-white p-6 rounded-2xl border-4 border-slate-900 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b-2 border-slate-100">
        <div>
          <span className="text-[10px] bg-indigo-500 text-white font-bold px-2.5 py-0.5 rounded-full uppercase">
            關卡 4：亮燈次序記憶測試 (Simon Grid)
          </span>
          <h2 className="text-xl font-black text-slate-800 mt-1">幻彩亮燈能量積木</h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400 font-bold">主題推薦：視覺空間瞬時容量</p>
        </div>
      </div>

      {gameState === 'config' && (
        <div className="space-y-6 text-center py-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-500 leading-relaxed text-left space-y-2">
            <p className="font-bold text-slate-700">🎮 玩法說明：</p>
            <p>1. 選擇樂高方格矩陣的大小（**5x5 至 10x10**）。格數越多，難度與刺激度越高！</p>
            <p>2. 遊戲開始後，方格中會有數塊積木**依次亮起並播放音樂旋律**。</p>
            <p>3. 請全神貫注，記住它們閃爍的**先後順序**。</p>
            <p>4. 播放完畢後，請**依相同次序點擊方格**。通關即可升級並加長序列，共有 5 關挑戰！</p>
            <p>5. 本測試具有實時音效反饋，考驗您的**視覺-聽覺聯覺空間定位記憶**！</p>
          </div>

          {/* Grid size slider */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex justify-between items-center font-bold text-sm text-slate-700">
              <span>設定方格矩陣大小:</span>
              <span className="text-indigo-600 font-black">{gridSize} x {gridSize} 方格</span>
            </div>
            
            <input 
              id="slider-grid-size"
              type="range" 
              min={5} 
              max={10} 
              value={gridSize}
              onChange={(e) => setGridSize(parseInt(e.target.value))}
              className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            
            <div className="flex justify-between text-[10px] text-slate-400 font-bold">
              <span>5x5 (基礎)</span>
              <span>7x7 (專業)</span>
              <span>10x10 (大師挑戰)</span>
            </div>
          </div>

          <div className="flex justify-center items-center gap-4">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-3 py-1.5 rounded-lg border-2 text-xs font-bold flex items-center gap-1.5 transition ${
                soundEnabled 
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50' 
                  : 'border-slate-300 text-slate-400 bg-slate-100'
              }`}
            >
              <Music className="w-4 h-4" />
              <span>音效反饋: {soundEnabled ? '開啟' : '關閉'}</span>
            </button>
          </div>

          <button
            id="btn-light-play"
            onClick={handleStartGame}
            className="w-full max-w-xs py-3.5 bg-indigo-500 hover:bg-indigo-600 text-white font-black rounded-xl border-b-4 border-indigo-700 shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2 text-md mx-auto"
          >
            <Play className="w-5 h-5 fill-white" /> 開始能量注入
          </button>
        </div>
      )}

      {(gameState === 'showing' || gameState === 'user-input' || gameState === 'playing') && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-700 text-xs">
            <div className="flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
              <span>目前關卡：</span>
              <span className="text-indigo-600 font-black">第 {round} / 5 關</span>
            </div>
            
            <div className="flex items-center gap-1">
              <span>大腦血量：</span>
              <div className="flex gap-0.5">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Heart 
                    key={i} 
                    className={`w-4 h-4 ${i < lives ? 'text-rose-500 fill-rose-500' : 'text-slate-300'}`} 
                  />
                ))}
              </div>
            </div>

            <div>
              <span>
                {gameState === 'showing' ? (
                  <span className="text-amber-500 animate-pulse font-black">⚡ 播記憶中...</span>
                ) : (
                  <span className="text-emerald-500 font-black">✍️ 請順序點擊 ({userSequence.length} / {sequence.length})</span>
                )}
              </span>
            </div>
          </div>

          {/* Grid display */}
          <div 
            id="light-sequence-grid"
            className="grid gap-1 bg-slate-100 p-2 rounded-xl border-2 border-slate-200 w-full aspect-square max-w-[360px] mx-auto select-none"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
              const isActive = activeCell === idx;
              return (
                <button
                  key={idx}
                  disabled={gameState !== 'user-input'}
                  onClick={() => handleCellClick(idx)}
                  className={`aspect-square rounded-sm border transition-all duration-100 relative ${
                    isActive
                      ? 'bg-amber-400 border-amber-500 shadow-lg scale-105 z-20 ring-2 ring-yellow-300'
                      : 'bg-white border-slate-200/60 hover:bg-slate-50'
                  }`}
                >
                  {/* Small Lego stud in centers */}
                  <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none ${
                    isActive ? 'w-2 h-2 bg-amber-200' : 'w-1.5 h-1.5 bg-slate-200'
                  }`} />
                </button>
              );
            })}
          </div>

          <div className="text-center">
            <button
              id="btn-light-abort"
              onClick={() => {
                setGameState('config');
              }}
              className="text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              中斷能量注入
            </button>
          </div>
        </div>
      )}

      {gameState === 'result' && (
        <div className="space-y-6 text-center py-6 animate-fade-in">
          <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto border-4 border-indigo-300">
            <Trophy className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-slate-800">
              {round >= 5 ? '👑 完美通關！大腦能量完全覺醒！' : `💪 能量重組中！完成了第 ${round - 1} 關！`}
            </h3>
            <p className="text-xs text-slate-500">大腦在 {gridSize}x{gridSize} 的巨型能量矩陣中獲得了成長</p>
          </div>

          <div className="max-w-xs mx-auto bg-slate-50 p-4 rounded-xl border border-slate-100 text-sm space-y-2 text-left">
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">設定規格:</span>
              <span className="font-bold text-slate-800">{gridSize} x {gridSize} 矩陣</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-slate-500">完成關卡:</span>
              <span className="font-bold text-indigo-600">{round >= 5 ? '通關 5 關 (滿分)' : `第 ${round - 1} 關`}</span>
            </div>
            <div className="flex justify-between font-medium border-t border-slate-200 pt-2">
              <span className="text-slate-500">解鎖獲得積木:</span>
              <span className="font-bold text-amber-500">🧱 + {round >= 5 ? gridSize - 1 : Math.max(1, round - 1)} 塊</span>
            </div>
          </div>

          <div className="flex gap-2 justify-center">
            <button
              id="btn-light-retry"
              onClick={() => {
                setGameState('config');
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition text-xs border border-slate-300 flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" /> 重新設定
            </button>

            <button
              id="btn-light-back"
              onClick={() => {
                setGameState('config');
                if (onClose) onClose();
              }}
              className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-black rounded-xl border-b-4 border-indigo-700 transition text-xs flex items-center gap-1 shadow"
            >
              返回大廳
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
