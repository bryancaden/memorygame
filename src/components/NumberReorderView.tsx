import React, { useState, useEffect } from 'react';
import { GameSession, DifficultyPreference } from '../types';
import { Play, RotateCw, RefreshCw, Eye, Check, Star, AlertCircle } from 'lucide-react';

interface NumberReorderViewProps {
  onGameComplete: (session: GameSession) => void;
  onBricksEarned: (count: number) => void;
  onClose?: () => void;
  defaultDifficulty?: DifficultyPreference;
}

type ReorderMode = 'ascending' | 'descending' | 'reverse';

export default function NumberReorderView({ onGameComplete, onBricksEarned, onClose, defaultDifficulty = 'easy' }: NumberReorderViewProps) {
  const [level, setLevel] = useState<'easy' | 'medium' | 'hard'>(defaultDifficulty);
  const [gameState, setGameState] = useState<'config' | 'show' | 'input' | 'result'>('config');
  const [sequence, setSequence] = useState<number[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [displayNumber, setDisplayNumber] = useState<number | null>(null);
  const [userSequence, setUserSequence] = useState<number[]>([]);
  const [mode, setMode] = useState<ReorderMode>('ascending');
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  const getSequenceLength = () => {
    if (level === 'easy') return 4;
    if (level === 'medium') return 6;
    return 8; // hard
  };

  const handleStartGame = () => {
    const length = getSequenceLength();
    const seq: number[] = [];
    
    // Generate distinct random single/double digit numbers (1-99)
    while (seq.length < length) {
      const num = Math.floor(Math.random() * 90) + 10; // 2 digit numbers
      if (!seq.includes(num)) {
        seq.push(num);
      }
    }

    // Pick random reordering mode
    const modes: ReorderMode[] = ['ascending', 'descending', 'reverse'];
    const selectedMode = modes[Math.floor(Math.random() * modes.length)];
    
    setSequence(seq);
    setMode(selectedMode);
    setUserSequence([]);
    setGameState('show');
    setCurrentIndex(0);
    setDisplayNumber(null);
  };

  // Showing numbers one-by-one animation
  useEffect(() => {
    if (gameState === 'show' && sequence.length > 0) {
      if (currentIndex < sequence.length) {
        // Show number
        setDisplayNumber(sequence[currentIndex]);
        
        // Timer to hide and go to next
        const showTimeout = setTimeout(() => {
          setDisplayNumber(null);
          
          const hideTimeout = setTimeout(() => {
            setCurrentIndex(prev => prev + 1);
          }, 400); // blank time between numbers

          return () => clearTimeout(hideTimeout);
        }, 1200); // show number time

        return () => clearTimeout(showTimeout);
      } else {
        // Done showing numbers, move to input phase
        setGameState('input');
      }
    }
  }, [gameState, currentIndex, sequence]);

  // Compute the correct answer based on sequence and mode
  const getCorrectAnswer = (): number[] => {
    if (mode === 'reverse') {
      return [...sequence].reverse();
    }
    if (mode === 'ascending') {
      return [...sequence].sort((a, b) => a - b);
    }
    // descending
    return [...sequence].sort((a, b) => b - a);
  };

  const handleNumberInput = (num: number) => {
    if (userSequence.includes(num)) {
      // Allow removal if clicked again
      setUserSequence(userSequence.filter(x => x !== num));
    } else {
      if (userSequence.length < sequence.length) {
        setUserSequence([...userSequence, num]);
      }
    }
  };

  const handleClear = () => {
    setUserSequence([]);
  };

  const handleSubmit = () => {
    const correctSeq = getCorrectAnswer();
    let matches = true;

    for (let i = 0; i < correctSeq.length; i++) {
      if (userSequence[i] !== correctSeq[i]) {
        matches = false;
        break;
      }
    }

    setIsSuccess(matches);
    setGameState('result');

    // Award bricks!
    let bricks = 1;
    if (matches) {
      bricks = level === 'easy' ? 4 : level === 'medium' ? 6 : 8;
    }
    onBricksEarned(bricks);

    const session: GameSession = {
      id: `num_reorder_${Date.now()}`,
      gameType: 'number-reorder',
      score: matches ? 100 : 0,
      timeSpent: sequence.length * 1.5,
      difficulty: level,
      bricksEarned: bricks,
      date: new Date().toISOString()
    };
    onGameComplete(session);
  };

  // Get user choices - standard randomized shuffle of original sequence plus 2 distractors as click options
  const [shuffledOptions, setShuffledOptions] = useState<number[]>([]);
  useEffect(() => {
    if (gameState === 'input') {
      const arr = [...sequence];
      const distractors: number[] = [];
      while (distractors.length < 2) {
        const d = Math.floor(Math.random() * 90) + 10;
        if (!sequence.includes(d) && !distractors.includes(d)) {
          distractors.push(d);
        }
      }
      const fullOptions = [...arr, ...distractors];
      for (let i = fullOptions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [fullOptions[i], fullOptions[j]] = [fullOptions[j], fullOptions[i]];
      }
      setShuffledOptions(fullOptions);
    }
  }, [gameState, sequence]);

  return (
    <div id="number-reorder-container" className="max-w-xl mx-auto bg-white p-6 rounded-2xl border-4 border-slate-900 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b-2 border-slate-100">
        <div>
          <span className="text-[10px] bg-emerald-500 text-white font-bold px-2.5 py-0.5 rounded-full uppercase">
            關卡 3：數字重組闖關系統 (Number Span)
          </span>
          <h2 className="text-xl font-black text-slate-800 mt-1">Caden 的積木密碼</h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400 font-bold">主題推薦：聽覺/視覺記憶工作寬度</p>
        </div>
      </div>

      {gameState === 'config' && (
        <div className="space-y-6 text-center py-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-500 leading-relaxed text-left space-y-2">
            <p className="font-bold text-slate-700">🎮 玩法說明：</p>
            <p>1. 遊戲開始後，中央會**逐一彈出多個二位數數字**。</p>
            <p>2. 請高度專注，記住這串數字出現的先後順序。</p>
            <p>3. 顯示完畢後，系統會隨機指定重組方式：</p>
            <p className="pl-4 text-emerald-600 font-bold">⚡ 正序：由小到大排列 (Ascending)</p>
            <p className="pl-4 text-emerald-600 font-bold">⚡ 逆序：由大到小排列 (Descending)</p>
            <p className="pl-4 text-emerald-600 font-bold">⚡ 反轉：倒過來輸入 (Reverse)</p>
            <p>4. 點擊按鈕重組數字。全對即可通關並解鎖樂高黃金積木！</p>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-black text-slate-700">選擇記憶容量規格：</p>
            <div className="flex justify-center gap-3">
              {[
                { key: 'easy', label: '基礎盒 (4 個數字) 🧱', diff: '簡易' },
                { key: 'medium', label: '雙倍盒 (6 個數字) 🏰', diff: '中等' },
                { key: 'hard', label: '大師套裝 (8 個數字) 🚀', diff: '大師' }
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
            id="btn-reorder-play"
            onClick={handleStartGame}
            className="w-full max-w-xs py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-xl border-b-4 border-emerald-700 shadow-lg hover:shadow-xl transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2 text-md mx-auto"
          >
            <Play className="w-5 h-5 fill-white" /> 開始挑戰密碼
          </button>
        </div>
      )}

      {gameState === 'show' && (
        <div className="py-12 flex flex-col items-center justify-center space-y-8">
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Eye className="w-4 h-4 animate-pulse text-red-500" /> 請專注記憶彈出的數字！ ({currentIndex + 1} / {sequence.length})
          </span>

          <div className="h-40 flex items-center justify-center relative">
            {displayNumber !== null ? (
              <div 
                id="reorder-popup-num"
                className="w-32 h-32 bg-amber-400 rounded-3xl border-4 border-slate-900 shadow-2xl flex flex-col items-center justify-center text-4xl font-black text-slate-950 animate-bounce"
              >
                {/* Lego studs */}
                <div className="flex gap-2 mb-2">
                  <div className="w-4 h-4 rounded-full bg-amber-300 border border-slate-900" />
                  <div className="w-4 h-4 rounded-full bg-amber-300 border border-slate-900" />
                </div>
                {displayNumber}
              </div>
            ) : (
              <div className="w-4 h-4 rounded-full bg-slate-300 animate-ping" />
            )}
          </div>

          <div className="w-48 h-2 bg-slate-100 rounded-full overflow-hidden border">
            <div 
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${((currentIndex) / sequence.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      {gameState === 'input' && (
        <div className="space-y-6">
          {/* Instructions panel */}
          <div className="bg-amber-100 p-4 rounded-xl border-2 border-amber-400 text-center space-y-1.5 animate-pulse">
            <span className="text-[10px] font-black uppercase text-amber-800 tracking-wider">Caden 密碼重組指示：</span>
            <p className="text-md font-black text-slate-900">
              請以{' '}
              <span className="text-red-600 underline font-black">
                {mode === 'ascending' ? '「由小到大 (正序)」' : mode === 'descending' ? '「由大到小 (逆序)」' : '「倒過來輸入 (反轉)」'}
              </span>{' '}
              排列剛才看見的數字！
            </p>
          </div>

          {/* User Input slots */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-500">您的重組序列：</p>
            <div id="reorder-input-slots" className="flex gap-2 flex-wrap justify-center min-h-[50px] bg-slate-50 p-3 rounded-xl border border-dashed border-slate-300">
              {userSequence.map((num, i) => (
                <div 
                  key={i}
                  className="px-3 py-2 bg-slate-900 text-amber-300 rounded-lg font-black text-sm border-b-2 border-slate-950 shadow flex items-center gap-1 animate-fade-in"
                >
                  {num}
                </div>
              ))}
              {userSequence.length < sequence.length && (
                <div className="px-3 py-2 bg-white text-slate-300 border border-dashed border-slate-300 rounded-lg text-xs font-medium flex items-center">
                  待輸入 ({sequence.length - userSequence.length})
                </div>
              )}
            </div>
          </div>

          {/* Choices Options block */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-500 text-center">請點擊下方零件輸入（重複點擊可取消）：</p>
            <div className="grid grid-cols-4 gap-2">
              {shuffledOptions.map((num, idx) => {
                const isSelected = userSequence.includes(num);
                const orderIndex = userSequence.indexOf(num);
                return (
                  <button
                    key={idx}
                    onClick={() => handleNumberInput(num)}
                    className={`p-3 rounded-xl border-2 font-black transition-all duration-150 relative ${
                      isSelected
                        ? 'border-slate-800 bg-emerald-500 text-white shadow-inner scale-95'
                        : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50 active:scale-95'
                    }`}
                  >
                    {num}

                    {isSelected && (
                      <span className="absolute top-1 right-1 text-[8px] bg-slate-900 text-white w-4 h-4 rounded-full flex items-center justify-center font-mono">
                        {orderIndex + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2 justify-center max-w-sm mx-auto pt-2">
            <button
              id="btn-reorder-clear"
              onClick={handleClear}
              className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl border border-slate-300 text-xs"
            >
              全部清除
            </button>
            <button
              id="btn-reorder-submit"
              onClick={handleSubmit}
              disabled={userSequence.length !== sequence.length}
              className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-200 text-white font-black rounded-xl border-b-4 border-emerald-700 shadow text-xs"
            >
              提交密碼 🏁
            </button>
          </div>
        </div>
      )}

      {gameState === 'result' && (
        <div className="space-y-6 text-center py-6 animate-fade-in">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto border-4 ${
            isSuccess ? 'bg-emerald-100 border-emerald-300 text-emerald-600' : 'bg-rose-100 border-rose-300 text-rose-600'
          }`}>
            {isSuccess ? <Check className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-slate-800">
              {isSuccess ? '🎉 密碼解鎖成功！100% 精準解重組！' : '❌ 密碼重組錯誤，核心鎖定！'}
            </h3>
            <p className="text-xs text-slate-500">Caden 的秘密寶箱被開啟了</p>
          </div>

          <div className="max-w-xs mx-auto bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs space-y-2 text-left">
            <div className="space-y-1">
              <span className="text-slate-400 font-bold block">原始出現順序：</span>
              <p className="font-mono text-slate-800 font-bold bg-white p-1.5 rounded border">{sequence.join(' ➔ ')}</p>
            </div>
            
            <div className="space-y-1">
              <span className="text-slate-400 font-bold block">
                指定重組排序 ({mode === 'ascending' ? '由小到大' : mode === 'descending' ? '由大到小' : '反轉順序'})：
              </span>
              <p className="font-mono text-emerald-600 font-bold bg-white p-1.5 rounded border">{getCorrectAnswer().join(' ➔ ')}</p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 font-bold block">您的輸入答案：</span>
              <p className={`font-mono font-bold bg-white p-1.5 rounded border ${isSuccess ? 'text-emerald-600' : 'text-rose-500'}`}>
                {userSequence.join(' ➔ ') || '(無)'}
              </p>
            </div>

            <div className="flex justify-between font-medium border-t border-slate-200 pt-2">
              <span className="text-slate-500">解鎖獲得積木:</span>
              <span className="font-bold text-amber-500">🧱 + {isSuccess ? (level === 'easy' ? 4 : level === 'medium' ? 6 : 8) : 1} 塊</span>
            </div>
          </div>

          <div className="flex gap-2 justify-center">
            <button
              id="btn-reorder-retry"
              onClick={() => {
                setGameState('config');
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition text-xs border border-slate-300 flex items-center gap-1"
            >
              <RotateCw className="w-3.5 h-3.5" /> 再試一次
            </button>

            <button
              id="btn-reorder-back"
              onClick={() => {
                setGameState('config');
                if (onClose) onClose();
              }}
              className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-black rounded-xl border-b-4 border-emerald-700 transition text-xs flex items-center gap-1 shadow"
            >
              返回大廳
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
