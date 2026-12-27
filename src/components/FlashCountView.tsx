import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameSession, DifficultyPreference } from '../types';
import { CUTE_DRAWINGS, CuteDrawing, CuteDrawingItem } from './CuteDrawings';
import {
  Play,
  RotateCw,
  Check,
  X,
  Volume2,
  VolumeX,
  Eye,
  Zap,
  Award,
  ChevronRight,
  ArrowLeft,
  Star,
} from 'lucide-react';

interface FlashCountViewProps {
  onGameComplete: (session: GameSession) => void;
  onBricksEarned?: (count: number) => void;
  onClose?: () => void;
  defaultSoundEnabled?: boolean;
  defaultDifficulty?: DifficultyPreference;
}

interface LevelConfig {
  level: number;
  title: string;
  minCount: number;
  maxCount: number;
  flashMs: number;
  baseBricks: number;
}

const TOTAL_QUESTIONS = 10;

const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, title: '萌新啟蒙', minCount: 2, maxCount: 4, flashMs: 950, baseBricks: 3 },
  { level: 2, title: '輕鬆觀察', minCount: 3, maxCount: 6, flashMs: 900, baseBricks: 4 },
  { level: 3, title: '敏銳雙眼', minCount: 4, maxCount: 8, flashMs: 850, baseBricks: 5 },
  { level: 4, title: '快速掃描', minCount: 5, maxCount: 10, flashMs: 800, baseBricks: 6 },
  { level: 5, title: '視幅進階', minCount: 6, maxCount: 12, flashMs: 750, baseBricks: 7 },
  { level: 6, title: '閃電數感', minCount: 7, maxCount: 14, flashMs: 700, baseBricks: 8 },
  { level: 7, title: '瞬間印象', minCount: 8, maxCount: 16, flashMs: 650, baseBricks: 9 },
  { level: 8, title: '鷹眼大師', minCount: 10, maxCount: 18, flashMs: 600, baseBricks: 10 },
  { level: 9, title: '量子速算', minCount: 12, maxCount: 21, flashMs: 550, baseBricks: 12 },
  { level: 10, title: '照相記憶', minCount: 14, maxCount: 25, flashMs: 500, baseBricks: 15 },
];

interface PlacedItem {
  id: number;
  xPercent: number;
  yPercent: number;
  rotation: number;
}

interface FlashQuestion {
  index: number;
  drawing: CuteDrawingItem;
  count: number;
  items: PlacedItem[];
  itemSize: number;
  options: number[];
}

interface AnswerRecord {
  questionIndex: number;
  drawing: CuteDrawingItem;
  correctCount: number;
  selectedCount: number;
  isCorrect: boolean;
  responseMs: number;
}

type GamePhase = 'config' | 'ready' | 'flash' | 'answer' | 'feedback' | 'result';

function shuffleArray<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generatePlacedItems(count: number): { items: PlacedItem[]; itemSize: number } {
  let cols = 4;
  let rows = 3;
  let itemSize = 68;

  if (count <= 6) {
    cols = 4;
    rows = 2;
    itemSize = 74;
  } else if (count <= 12) {
    cols = 5;
    rows = 3;
    itemSize = 60;
  } else if (count <= 18) {
    cols = 6;
    rows = 4;
    itemSize = 52;
  } else {
    cols = 7;
    rows = 4;
    itemSize = 46;
  }

  const cells: Array<{ col: number; row: number }> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push({ col: c, row: r });
    }
  }

  const chosenCells = shuffleArray(cells).slice(0, count);
  const items: PlacedItem[] = chosenCells.map((cell, idx) => {
    const jitterX = (Math.random() - 0.5) * 0.28;
    const jitterY = (Math.random() - 0.5) * 0.28;
    const padX = 8;
    const padY = 12;
    const usableW = 100 - padX * 2;
    const usableH = 100 - padY * 2;
    const xPercent = padX + ((cell.col + 0.5 + jitterX) / cols) * usableW;
    const yPercent = padY + ((cell.row + 0.5 + jitterY) / rows) * usableH;
    const rotation = Math.round((Math.random() - 0.5) * 20);

    return {
      id: idx + 1,
      xPercent,
      yPercent,
      rotation,
    };
  });

  return { items, itemSize };
}

function generateOptions(correctCount: number): number[] {
  const candidates = new Set<number>([correctCount]);
  const deltas = correctCount <= 5 ? [-2, -1, 1, 2, 3] : [-3, -2, -1, 1, 2, 3, 4, -4];
  const shuffledDeltas = shuffleArray(deltas);

  for (const d of shuffledDeltas) {
    if (candidates.size >= 4) break;
    const val = correctCount + d;
    if (val >= 1) {
      candidates.add(val);
    }
  }

  let fallback = correctCount + 1;
  while (candidates.size < 4) {
    candidates.add(fallback);
    fallback++;
  }

  return Array.from(candidates).sort((a, b) => a - b);
}

function buildStageQuestions(config: LevelConfig): FlashQuestion[] {
  const drawings = shuffleArray(CUTE_DRAWINGS).slice(0, TOTAL_QUESTIONS);
  const questions: FlashQuestion[] = [];
  let lastCount = -1;

  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    const range = config.maxCount - config.minCount + 1;
    let count = config.minCount + Math.floor(Math.random() * range);
    if (range > 1 && count === lastCount) {
      count = config.minCount + ((count - config.minCount + 1) % range);
    }
    lastCount = count;

    const { items, itemSize } = generatePlacedItems(count);
    const options = generateOptions(count);

    questions.push({
      index: i,
      drawing: drawings[i],
      count,
      items,
      itemSize,
      options,
    });
  }

  return questions;
}

function playTone(type: 'flash' | 'correct' | 'wrong' | 'finish', enabled: boolean) {
  if (!enabled) return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const beep = (freq: number, start: number, duration: number, oscType: OscillatorType = 'sine', gainVal = 0.14) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(gainVal, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    if (type === 'flash') {
      beep(660, now, 0.06, 'sine', 0.08);
    } else if (type === 'correct') {
      beep(587.33, now, 0.1, 'sine', 0.14);
      beep(880, now + 0.08, 0.16, 'sine', 0.14);
    } else if (type === 'wrong') {
      beep(240, now, 0.16, 'triangle', 0.14);
      beep(190, now + 0.1, 0.18, 'triangle', 0.12);
    } else if (type === 'finish') {
      beep(523.25, now, 0.12, 'sine', 0.14);
      beep(659.25, now + 0.1, 0.12, 'sine', 0.14);
      beep(783.99, now + 0.2, 0.14, 'sine', 0.14);
      beep(1046.5, now + 0.32, 0.25, 'sine', 0.16);
    }
  } catch {
    // Audio playback blocked by browser policy
  }
}

export default function FlashCountView({
  onGameComplete,
  onClose,
  defaultSoundEnabled = true,
  defaultDifficulty = 'easy',
}: FlashCountViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<number>(() =>
    defaultDifficulty === 'hard' ? 7 : defaultDifficulty === 'medium' ? 4 : 1
  );
  const [phase, setPhase] = useState<GamePhase>('config');
  const [questions, setQuestions] = useState<FlashQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(defaultSoundEnabled);
  const [clearedLevels, setClearedLevels] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('flash_count_cleared_levels');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [finalSummary, setFinalSummary] = useState<{
    correctCount: number;
    score: number;
    bricksEarned: number;
    totalSeconds: number;
    avgResponseSec: number;
    passed: boolean;
  } | null>(null);

  const timerRef = useRef<number | null>(null);
  const answerStartRef = useRef<number>(0);
  const stageStartRef = useRef<number>(0);

  const levelConfig = LEVEL_CONFIGS[selectedLevel - 1] || LEVEL_CONFIGS[0];
  const currentQuestion = questions[currentIdx] || null;

  const clearActiveTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearActiveTimer();
  }, [clearActiveTimer]);

  const startQuestionFlow = useCallback(
    (qIndex: number, activeConfig: LevelConfig) => {
      clearActiveTimer();
      setCurrentIdx(qIndex);
      setSelectedChoice(null);
      setPhase('ready');

      timerRef.current = window.setTimeout(() => {
        setPhase('flash');
        playTone('flash', soundEnabled);

        timerRef.current = window.setTimeout(() => {
          setPhase('answer');
          answerStartRef.current = performance.now();
        }, activeConfig.flashMs);
      }, 650);
    },
    [clearActiveTimer, soundEnabled]
  );

  const handleStartLevel = (lvl: number = selectedLevel) => {
    const config = LEVEL_CONFIGS[lvl - 1] || LEVEL_CONFIGS[0];
    setSelectedLevel(lvl);
    const stageQuestions = buildStageQuestions(config);
    setQuestions(stageQuestions);
    setRecords([]);
    setFinalSummary(null);
    stageStartRef.current = performance.now();
    startQuestionFlow(0, config);
  };

  const finishStage = useCallback(
    (allRecords: AnswerRecord[]) => {
      clearActiveTimer();
      const correctCount = allRecords.filter((r) => r.isCorrect).length;
      const totalMs = Math.max(1000, performance.now() - stageStartRef.current);
      const totalSeconds = Math.round(totalMs / 1000);
      const avgResponseMs =
        allRecords.length > 0
          ? allRecords.reduce((sum, r) => sum + r.responseMs, 0) / allRecords.length
          : 0;
      const avgResponseSec = Number((avgResponseMs / 1000).toFixed(2));
      const passed = correctCount >= 8;

      const accuracyScore = correctCount * 100;
      const levelBonus = selectedLevel * 20;
      const speedBonus = Math.max(0, Math.round(150 - avgResponseSec * 25));
      const score = correctCount === 0 ? 0 : accuracyScore + levelBonus + speedBonus;

      let bricksEarned = 1;
      if (correctCount === TOTAL_QUESTIONS) {
        bricksEarned = levelConfig.baseBricks + 3;
      } else if (passed) {
        bricksEarned = levelConfig.baseBricks;
      } else if (correctCount >= 5) {
        bricksEarned = Math.max(2, Math.floor(levelConfig.baseBricks / 2));
      }

      if (passed) {
        setClearedLevels((prev) => {
          if (prev.includes(selectedLevel)) return prev;
          const next = [...prev, selectedLevel].sort((a, b) => a - b);
          try {
            localStorage.setItem('flash_count_cleared_levels', JSON.stringify(next));
          } catch {
            // ignore storage errors
          }
          return next;
        });
      }

      setFinalSummary({
        correctCount,
        score,
        bricksEarned,
        totalSeconds,
        avgResponseSec,
        passed,
      });
      setPhase('result');
      playTone('finish', soundEnabled);

      const session: GameSession = {
        id: `flash_count_${Date.now()}`,
        gameType: 'flash-count',
        score,
        timeSpent: totalSeconds,
        difficulty: `Lv.${selectedLevel}`,
        bricksEarned,
        date: new Date().toISOString(),
      };
      onGameComplete(session);
    },
    [clearActiveTimer, levelConfig.baseBricks, onGameComplete, selectedLevel, soundEnabled]
  );

  const advanceNext = useCallback(
    (latestRecords: AnswerRecord[]) => {
      clearActiveTimer();
      if (currentIdx + 1 < TOTAL_QUESTIONS) {
        startQuestionFlow(currentIdx + 1, levelConfig);
      } else {
        finishStage(latestRecords);
      }
    },
    [clearActiveTimer, currentIdx, finishStage, levelConfig, startQuestionFlow]
  );

  const handleSelectOption = useCallback(
    (choice: number) => {
      if (phase !== 'answer' || !currentQuestion) return;
      const responseMs = Math.max(100, performance.now() - answerStartRef.current);
      const isCorrect = choice === currentQuestion.count;

      setSelectedChoice(choice);
      playTone(isCorrect ? 'correct' : 'wrong', soundEnabled);

      const newRecord: AnswerRecord = {
        questionIndex: currentIdx,
        drawing: currentQuestion.drawing,
        correctCount: currentQuestion.count,
        selectedCount: choice,
        isCorrect,
        responseMs,
      };
      const updatedRecords = [...records, newRecord];
      setRecords(updatedRecords);
      setPhase('feedback');

      clearActiveTimer();
      timerRef.current = window.setTimeout(() => {
        advanceNext(updatedRecords);
      }, 1250);
    },
    [advanceNext, clearActiveTimer, currentIdx, currentQuestion, phase, records, soundEnabled]
  );

  // Keyboard shortcuts for snappy play (1-4 or A-D for choices, Enter/Space for next)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'answer' && currentQuestion) {
        const keyMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined && currentQuestion.options[idx] !== undefined) {
          e.preventDefault();
          handleSelectOption(currentQuestion.options[idx]);
        }
      } else if (phase === 'feedback' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        advanceNext(records);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advanceNext, currentQuestion, handleSelectOption, phase, records]);

  const correctSoFar = records.filter((r) => r.isCorrect).length;
  const choiceLetters = ['A', 'B', 'C', 'D'];

  return (
    <div
      id="flash-count-container"
      className="max-w-3xl mx-auto bg-white p-6 rounded-2xl border-4 border-slate-900 shadow-xl space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 pb-4 border-b-2 border-slate-100">
        <div>
          <p className="text-xs font-bold text-[#0055BF] tracking-wide">
            關卡 6 · 閃視看圖數數量 · 共 10 級
          </p>
          <h2 className="text-2xl font-black text-slate-900 mt-0.5">
            Bryan &amp; Caden 瞬目數感挑戰
          </h2>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            已通關 {clearedLevels.length} / 10 級
          </span>
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            title={soundEnabled ? '關閉音效' : '開啟音效'}
            aria-label={soundEnabled ? '關閉音效' : '開啟音效'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* CONFIG / LEVEL SELECT SCREEN */}
      {phase === 'config' && (
        <div className="space-y-6">
          {/* Concise rule explanation */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-xs text-slate-600 leading-relaxed">
              <p className="font-black text-slate-800 text-sm">遊戲規則</p>
              <p>
                每關共有 <strong className="text-slate-900">10 題</strong>，每題顯示不同可愛圖畫並在{' '}
                <strong className="text-[#D0021B]">1 秒內快速閃完</strong>。閃過後從 4 個選項中選出正確數量，答對 8 題以上即通關！
              </p>
            </div>
            {/* Mini preview of cute drawings */}
            <div className="flex items-center gap-1 shrink-0 bg-white px-3 py-2 rounded-xl border border-slate-200">
              <CuteDrawing id="shiba" size={34} />
              <CuteDrawing id="bunny" size={34} />
              <CuteDrawing id="panda" size={34} />
              <CuteDrawing id="dino" size={34} />
            </div>
          </div>

          {/* 10-Level Selector Grid */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-800">選擇挑戰等級（1 至 10 級）</h3>
              <span className="text-xs text-slate-500 tabular-nums">
                目前選擇：Lv.{levelConfig.level} {levelConfig.title} · {levelConfig.minCount}–{levelConfig.maxCount} 個 ·{' '}
                {(levelConfig.flashMs / 1000).toFixed(2)} 秒閃視
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {LEVEL_CONFIGS.map((cfg) => {
                const isSelected = selectedLevel === cfg.level;
                const isCleared = clearedLevels.includes(cfg.level);
                return (
                  <button
                    key={cfg.level}
                    type="button"
                    onClick={() => setSelectedLevel(cfg.level)}
                    className={`p-3 rounded-xl border-2 text-left transition-all duration-150 cursor-pointer flex flex-col justify-between min-h-[92px] ${
                      isSelected
                        ? 'border-slate-900 bg-[#F5BB00] text-slate-950 shadow-md -translate-y-0.5'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-sm font-black tabular-nums">Lv.{cfg.level}</span>
                      {isCleared && (
                        <Star
                          className={`w-4 h-4 ${
                            isSelected ? 'text-slate-950 fill-slate-950' : 'text-amber-500 fill-amber-400'
                          }`}
                        />
                      )}
                    </div>
                    <div className="mt-1">
                      <p className="text-xs font-black truncate">{cfg.title}</p>
                      <p
                        className={`text-[11px] tabular-nums mt-0.5 ${
                          isSelected ? 'text-slate-900 font-bold' : 'text-slate-500'
                        }`}
                      >
                        {cfg.minCount}–{cfg.maxCount} 個 · {(cfg.flashMs / 1000).toFixed(2)}s
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Start Action */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <div className="text-xs text-slate-500 tabular-nums">
              過關獎勵：<strong className="text-amber-600">+{levelConfig.baseBricks} 塊積木</strong>（滿分 10/10 額外 +3 塊）
            </div>
            <button
              id="btn-flash-start"
              type="button"
              onClick={() => handleStartLevel(selectedLevel)}
              className="w-full sm:w-auto px-8 py-3 bg-[#0055BF] hover:bg-[#0066e3] text-white font-black rounded-xl border-b-4 border-[#003a85] shadow-md transition-all duration-150 active:translate-y-0.5 flex items-center justify-center gap-2 text-sm cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-white" />
              開始 Lv.{levelConfig.level} 挑戰（10 題）
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE PLAY SCREEN (READY / FLASH / ANSWER / FEEDBACK) */}
      {(phase === 'ready' || phase === 'flash' || phase === 'answer' || phase === 'feedback') &&
        currentQuestion && (
          <div className="space-y-5">
            {/* Compact HUD */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-600 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 tabular-nums">
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900">
                  Lv.{levelConfig.level} {levelConfig.title}
                </span>
                <span aria-hidden="true">·</span>
                <span>閃視 {(levelConfig.flashMs / 1000).toFixed(2)} 秒</span>
              </div>
              <div className="flex items-center gap-3">
                <span>
                  第 <strong className="text-slate-900">{currentIdx + 1}</strong> / {TOTAL_QUESTIONS} 題
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700">答對 {correctSoFar} 題</span>
              </div>
            </div>

            {/* Question progress bar */}
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#0055BF] transition-all duration-200"
                style={{ width: `${((currentIdx + (phase === 'feedback' ? 1 : 0)) / TOTAL_QUESTIONS) * 100}%` }}
              />
            </div>

            {/* Central Visual Flash Canvas */}
            <div
              className={`relative w-full h-[300px] sm:h-[340px] rounded-2xl border-4 overflow-hidden select-none transition-colors duration-150 ${
                phase === 'flash' || phase === 'feedback'
                  ? `${currentQuestion.drawing.accentBg} ${currentQuestion.drawing.accentBorder}`
                  : 'bg-slate-900 border-slate-950'
              }`}
            >
              {/* Phase 1: READY CROSSHAIR */}
              {phase === 'ready' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white space-y-4">
                  <div className="w-14 h-14 rounded-full border-2 border-amber-400/60 flex items-center justify-center">
                    <Eye className="w-7 h-7 text-[#F5BB00]" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-lg font-black tracking-wide">
                      第 {currentIdx + 1} 題 · 準備閃視！
                    </p>
                    <p className="text-xs text-slate-300">
                      眼睛專注螢幕中央，圖案將閃現 {(levelConfig.flashMs / 1000).toFixed(2)} 秒
                    </p>
                  </div>
                </div>
              )}

              {/* Phase 2: FLASHING CUTE DRAWINGS */}
              {phase === 'flash' && (
                <div className="absolute inset-0">
                  {currentQuestion.items.map((item) => (
                    <div
                      key={item.id}
                      className="absolute"
                      style={{
                        left: `${item.xPercent}%`,
                        top: `${item.yPercent}%`,
                        transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
                      }}
                    >
                      <CuteDrawing id={currentQuestion.drawing.id} size={currentQuestion.itemSize} />
                    </div>
                  ))}
                </div>
              )}

              {/* Phase 3: ANSWER SHUTTER */}
              {phase === 'answer' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-6 text-center space-y-4">
                  <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
                    <CuteDrawing id={currentQuestion.drawing.id} size={58} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-lg sm:text-xl font-black text-white">
                      剛才閃過幾{currentQuestion.drawing.unit}可愛的「{currentQuestion.drawing.name}」？
                    </p>
                    <p className="text-xs text-slate-300">
                      請快速點選下方 A / B / C / D 答案（也可用鍵盤 1–4 作答）
                    </p>
                  </div>
                </div>
              )}

              {/* Phase 4: INSTANT VISUAL VERIFICATION FEEDBACK */}
              {phase === 'feedback' && (
                <div className="absolute inset-0">
                  {currentQuestion.items.map((item) => (
                    <div
                      key={item.id}
                      className="absolute"
                      style={{
                        left: `${item.xPercent}%`,
                        top: `${item.yPercent}%`,
                        transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
                      }}
                    >
                      <div className="relative">
                        <CuteDrawing id={currentQuestion.drawing.id} size={currentQuestion.itemSize} />
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] font-black flex items-center justify-center tabular-nums shadow">
                          {item.id}
                        </span>
                      </div>
                    </div>
                  ))}

                  {/* Verification Banner at Bottom */}
                  <div
                    className={`absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl border-2 shadow-lg flex items-center gap-2 text-xs font-black whitespace-nowrap ${
                      selectedChoice === currentQuestion.count
                        ? 'bg-emerald-600 border-emerald-800 text-white'
                        : 'bg-[#D0021B] border-red-900 text-white'
                    }`}
                  >
                    {selectedChoice === currentQuestion.count ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>答對了！共有 {currentQuestion.count} {currentQuestion.drawing.unit}{currentQuestion.drawing.name}</span>
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4" />
                        <span>
                          差一點！正確數量是 {currentQuestion.count} {currentQuestion.drawing.unit}（你選了 {selectedChoice}）
                        </span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* MC 4-Choice Buttons Area */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isChosen = selectedChoice === opt;
                  const isCorrectOpt = opt === currentQuestion.count;
                  let btnStyle =
                    'bg-white border-slate-300 text-slate-900 hover:border-[#0055BF] hover:bg-blue-50';

                  if (phase === 'ready' || phase === 'flash') {
                    btnStyle = 'bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed';
                  } else if (phase === 'feedback') {
                    if (isCorrectOpt) {
                      btnStyle = 'bg-emerald-500 border-emerald-700 text-white shadow-md';
                    } else if (isChosen && !isCorrectOpt) {
                      btnStyle = 'bg-[#D0021B] border-red-900 text-white';
                    } else {
                      btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={phase !== 'answer'}
                      onClick={() => handleSelectOption(opt)}
                      className={`min-h-[60px] px-4 py-3 rounded-xl border-2 border-b-4 font-black transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer active:translate-y-0.5 ${btnStyle}`}
                    >
                      <span className="text-xs opacity-70 font-mono">{choiceLetters[idx]}.</span>
                      <span className="text-xl tabular-nums">
                        {phase === 'ready' || phase === 'flash' ? '？' : `${opt}`}
                      </span>
                      {phase !== 'ready' && phase !== 'flash' && (
                        <span className="text-xs font-bold opacity-80">{currentQuestion.drawing.unit}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Bottom utility row */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    clearActiveTimer();
                    setPhase('config');
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  中止並重選等級
                </button>

                {phase === 'feedback' && (
                  <button
                    type="button"
                    onClick={() => advanceNext(records)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {currentIdx + 1 < TOTAL_QUESTIONS ? '立即下一題' : '查看總成績'}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

      {/* RESULT SCREEN (STAYS UNTIL USER CLICKS RETURN OR RETRY) */}
      {phase === 'result' && finalSummary && (
        <div className="space-y-6 py-2">
          <div className="text-center space-y-2">
            <div
              className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center border-4 ${
                finalSummary.passed
                  ? 'bg-amber-100 border-[#F5BB00] text-amber-700'
                  : 'bg-slate-100 border-slate-300 text-slate-600'
              }`}
            >
              {finalSummary.passed ? <Award className="w-9 h-9" /> : <Zap className="w-9 h-9" />}
            </div>

            <h3 className="text-2xl font-black text-slate-900">
              {finalSummary.correctCount === TOTAL_QUESTIONS
                ? `滿分通關！Lv.${levelConfig.level} 照相級眼力！`
                : finalSummary.passed
                  ? `挑戰成功！通過 Lv.${levelConfig.level} ${levelConfig.title}`
                  : `完成 Lv.${levelConfig.level} 練習，再加把勁！`}
            </h3>
            <p className="text-xs text-slate-500">
              {finalSummary.passed
                ? `Bryan 與 Caden 為你歡呼！在 ${(levelConfig.flashMs / 1000).toFixed(2)} 秒極速閃視下依然穩健準確！`
                : '答對 8 題以上即可點亮本級星星，多看幾次圖案分組會更輕鬆喔！'}
            </p>
          </div>

          {/* 4 Key Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
              <p className="text-[11px] font-bold text-slate-500">答對題數</p>
              <p className="text-xl font-black text-slate-900 tabular-nums mt-0.5">
                {finalSummary.correctCount} / {TOTAL_QUESTIONS}
              </p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
              <p className="text-[11px] font-bold text-slate-500">本關得分</p>
              <p className="text-xl font-black text-[#0055BF] tabular-nums mt-0.5">{finalSummary.score}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-center">
              <p className="text-[11px] font-bold text-slate-500">平均作答</p>
              <p className="text-xl font-black text-slate-900 tabular-nums mt-0.5">
                {finalSummary.avgResponseSec}s
              </p>
            </div>
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 text-center">
              <p className="text-[11px] font-bold text-amber-800">獲得積木</p>
              <p className="text-xl font-black text-amber-600 tabular-nums mt-0.5">
                🧱 +{finalSummary.bricksEarned}
              </p>
            </div>
          </div>

          {/* 10-Question Cute Visual Breakdown */}
          <div className="space-y-2">
            <p className="text-xs font-black text-slate-700">本關 10 題作答紀錄</p>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {records.map((rec, i) => (
                <div
                  key={i}
                  className={`p-2 rounded-xl border-2 flex flex-col items-center justify-center gap-1 ${
                    rec.isCorrect
                      ? 'bg-emerald-50 border-emerald-300'
                      : 'bg-rose-50 border-rose-300'
                  }`}
                  title={`第 ${i + 1} 題 ${rec.drawing.name}：正確 ${rec.correctCount}，你選 ${rec.selectedCount}`}
                >
                  <CuteDrawing id={rec.drawing.id} size={30} />
                  <span className="text-[11px] font-black text-slate-800 tabular-nums">
                    {rec.correctCount}
                  </span>
                  <span
                    className={`text-[10px] font-black ${
                      rec.isCorrect ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {rec.isCorrect ? '✓' : `✗(${rec.selectedCount})`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Explicit User Navigation Buttons (No auto-redirect!) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 border-t border-slate-100">
            <button
              id="btn-flash-retry"
              type="button"
              onClick={() => handleStartLevel(selectedLevel)}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-300 text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5" />
              再玩 Lv.{selectedLevel}
            </button>

            {selectedLevel < 10 && (
              <button
                id="btn-flash-next-level"
                type="button"
                onClick={() => handleStartLevel(selectedLevel + 1)}
                className="px-5 py-2.5 bg-[#F5BB00] hover:bg-[#ffc812] text-slate-950 font-black rounded-xl border-b-4 border-[#c49600] text-xs flex items-center gap-1.5 shadow transition-all active:translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                挑戰下一級 Lv.{selectedLevel + 1}
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            <button
              id="btn-flash-levels"
              type="button"
              onClick={() => setPhase('config')}
              className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-xl border border-slate-300 text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              選擇其他等級
            </button>

            <button
              id="btn-flash-back"
              type="button"
              onClick={() => {
                setPhase('config');
                if (onClose) onClose();
              }}
              className="px-6 py-2.5 bg-[#0055BF] hover:bg-[#0066e3] text-white font-black rounded-xl border-b-4 border-[#003a85] text-xs shadow transition-all active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              返回大廳
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
