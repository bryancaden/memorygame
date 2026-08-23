import React, { useState, useEffect } from 'react';
import { UserProfile, Palace, SpacedCard, GameSession, GameType } from './types';
import LegoAvatarView from './components/LegoAvatarView';
import MemoryPalaceView from './components/MemoryPalaceView';
import SpacedRepetitionView from './components/SpacedRepetitionView';
import SchulteView from './components/SchulteView';
import FocusPuzzleView from './components/FocusPuzzleView';
import NumberReorderView from './components/NumberReorderView';
import LightGridView from './components/LightGridView';
import CardMemoryView from './components/CardMemoryView';
import LegoCastleView from './components/LegoCastleView';
import LeaderboardView from './components/LeaderboardView';
import AnalyticsView from './components/AnalyticsView';
import AuthSyncView, { saveProfileToCloud, savePalacesToCloud, saveCardsToCloud } from './components/AuthSyncView';
import { 
  Map, 
  Home, 
  BookOpen, 
  Layers, 
  Trophy, 
  TrendingUp, 
  Cloud, 
  Volume2, 
  X, 
  Sparkles, 
  Award,
  Zap,
  Info
} from 'lucide-react';

const defaultPalace: Palace = {
  id: 'palace_default',
  name: '大腦樂高智慧之城',
  theme: 'castle',
  rooms: [
    {
      id: 'room_default',
      name: 'Bryan & Caden 中央大廳',
      description: 'Bryan 與 Caden 為你準備的記憶基地。在這裡埋藏你的第一個記憶點！',
      items: [
        {
          id: 'item_1',
          name: '哥哥 Bryan',
          associationText: '穿著紅色上衣、戴著紅色棒球帽的 Bryan，在大廳角落認真搭建著記憶宮殿。代表了空間想像力！',
          locationX: 25,
          locationY: 45,
          legoPart: 'minifig-leo'
        },
        {
          id: 'item_2',
          name: '弟弟 Caden',
          associationText: '戴著綠色探險盔甲的 Caden，拿著一張複習時程日曆紙指手畫腳。代表了艾賓浩斯間隔重複複習規劃！',
          locationX: 75,
          locationY: 55,
          legoPart: 'crown'
        }
      ]
    }
  ]
};

const defaultCards: SpacedCard[] = [
  {
    id: 'card_init_1',
    front: '【記憶之門】什麼是「記憶宮殿法 (Memory Palace)」？',
    back: '🧱 樂高口訣：\n在腦海中想像一間熟悉的樂高房間，將需要記憶的詞彙（如化學元素）幻化為搞笑荒謬的「樂高玩具擺飾」，並放在特定的位置。等需要提取時，在腦海中走進這個房間，即可一秒看見！',
    interval: 1,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: new Date().toISOString()
  },
  {
    id: 'card_init_2',
    front: '【記憶之門】什麼是「間隔重複練習 (Spaced Repetition)」？',
    back: '📅 樂高口訣：\n根據遺忘曲線，在快要忘記的那一秒複習，效率是平時的 10 倍！評分為「簡單」的字卡下次隔 5 天出現；評分「忘記」的卡片立刻重新排隊複習。以此極限提升永久記憶突觸！',
    interval: 1,
    easeFactor: 2.5,
    repetitions: 0,
    nextReviewDate: new Date().toISOString()
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'map' | 'palace' | 'spaced' | 'castle' | 'analytics' | 'ranking' | 'sync'>('map');
  const [activeGame, setActiveGame] = useState<GameType | null>(null);

  // User Profile state
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('lego_bros_profile');
    if (saved) return JSON.parse(saved);
    return {
      uid: 'local_guest',
      nickname: '樂高探險玩家',
      totalBricks: 10, // Starting bricks
      stagesCleared: 0,
      unlockedRooms: 1,
      avatar: { head: 'yellow', torso: 'red', legs: 'blue', accessory: 'cap' }
    };
  });

  // Palaces state
  const [palaces, setPalaces] = useState<Palace[]>(() => {
    const saved = localStorage.getItem('lego_bros_palaces');
    if (saved) return JSON.parse(saved);
    return [defaultPalace];
  });

  // Spaced cards state
  const [spacedCards, setSpacedCards] = useState<SpacedCard[]>(() => {
    const saved = localStorage.getItem('lego_bros_cards');
    if (saved) return JSON.parse(saved);
    return defaultCards;
  });

  // Game session history state
  const [gameHistory, setGameHistory] = useState<GameSession[]>(() => {
    const saved = localStorage.getItem('lego_bros_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Local backups on save
  useEffect(() => {
    localStorage.setItem('lego_bros_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('lego_bros_palaces', JSON.stringify(palaces));
  }, [palaces]);

  useEffect(() => {
    localStorage.setItem('lego_bros_cards', JSON.stringify(spacedCards));
  }, [spacedCards]);

  useEffect(() => {
    localStorage.setItem('lego_bros_history', JSON.stringify(gameHistory));
  }, [gameHistory]);

  // Sync to Cloud function when state updates and user is authenticated
  const syncProfileToCloud = async (updatedProfile: UserProfile) => {
    if (updatedProfile.uid !== 'local_guest') {
      await saveProfileToCloud(updatedProfile.uid, updatedProfile);
    }
  };

  const syncPalacesToCloud = async (updatedPalaces: Palace[]) => {
    if (userProfile.uid !== 'local_guest') {
      await savePalacesToCloud(userProfile.uid, updatedPalaces);
    }
  };

  const syncCardsToCloud = async (updatedCards: SpacedCard[]) => {
    if (userProfile.uid !== 'local_guest') {
      await saveCardsToCloud(userProfile.uid, updatedCards);
    }
  };

  const earnBricks = (count: number) => {
    setUserProfile(prev => {
      const updated = {
        ...prev,
        totalBricks: prev.totalBricks + count
      };
      syncProfileToCloud(updated);
      return updated;
    });
  };

  const handleGameComplete = (session: GameSession) => {
    setGameHistory(prev => [session, ...prev]);
    
    // Increment cleared stages and profile bricks
    setUserProfile(prev => {
      const updated = {
        ...prev,
        totalBricks: prev.totalBricks + session.bricksEarned,
        stagesCleared: prev.stagesCleared + 1
      };
      syncProfileToCloud(updated);
      return updated;
    });

    // Sync history to cloud if signed in
    if (userProfile.uid !== 'local_guest') {
      // Lazy save
      import('./components/AuthSyncView').then(m => {
        m.saveSessionToCloud(userProfile.uid, session);
      });
    }
  };

  // Map checklist checkpoint details
  const checkpoints = [
    {
      id: 'schulte',
      level: 1,
      name: '舒爾特視幅任務 (Schulte Grid)',
      description: '擴展視野寬度與注意力切換速度。',
      color: 'border-[#D0021B] bg-white text-slate-800',
      badgeColor: 'bg-[#D0021B] text-white',
      btnClass: 'bg-[#D0021B] hover:bg-[#e60220] text-white shadow-[0_4px_0_0_#8b0012] active:shadow-[0_2px_0_0_#8b0012]',
      instructor: 'Bryan',
      instructions: '「由 1 點擊至最大。順序正確時，格子下將浮出隱藏積木！」'
    },
    {
      id: 'focus-puzzle',
      level: 2,
      name: '專注力積木還原 (Focus Pattern)',
      description: '挑戰大腦的短期視覺工作編碼記憶。',
      color: 'border-[#0055BF] bg-white text-slate-800',
      badgeColor: 'bg-[#0055BF] text-white',
      btnClass: 'bg-[#0055BF] hover:bg-[#0066e3] text-white shadow-[0_4px_0_0_#003a85] active:shadow-[0_2px_0_0_#003a85]',
      instructor: 'Caden',
      instructions: '「記下樂高彩色拼圖，倒數後請完美翻轉還原顏色位置！」'
    },
    {
      id: 'number-reorder',
      level: 3,
      name: '數字重組關卡 (Number Sequence)',
      description: '大腦數字跨度重構與雙向翻轉運作。',
      color: 'border-[#F5BB00] bg-white text-slate-800',
      badgeColor: 'bg-[#F5BB00] text-slate-950 font-black',
      btnClass: 'bg-[#F5BB00] hover:bg-[#ffc812] text-slate-950 shadow-[0_4px_0_0_#c49600] active:shadow-[0_2px_0_0_#c49600]',
      instructor: 'Caden',
      instructions: '「彈出多位數密碼，依正序、逆序或反向規則拼出答案！」'
    },
    {
      id: 'light-grid',
      level: 4,
      name: '亮燈次序記憶測試 (Simon Lights)',
      description: '5x5至10x10高階空間軌跡聯想考驗。',
      color: 'border-[#00852B] bg-white text-slate-800',
      badgeColor: 'bg-[#00852B] text-white',
      btnClass: 'bg-[#00852B] hover:bg-[#00a134] text-white shadow-[0_4px_0_0_#005c1e] active:shadow-[0_2px_0_0_#005c1e]',
      instructor: 'Bryan',
      instructions: '「能量軌跡亮起，請在巨型亮燈格盤中依序點按復刻旋律！」'
    },
    {
      id: 'card-memory',
      level: 5,
      name: '卡片雙胞胎配對 (Card Concentration)',
      description: '鍛鍊大腦瞬時位置關聯，減少認知遺忘。',
      color: 'border-[#D0021B] bg-white text-slate-800',
      badgeColor: 'bg-[#D0021B] text-white',
      btnClass: 'bg-[#D0021B] hover:bg-[#e60220] text-white shadow-[0_4px_0_0_#8b0012] active:shadow-[0_2px_0_0_#8b0012]',
      instructor: 'Bryan & Caden',
      instructions: '「翻轉尋找一模一樣的樂高特製玩具。消耗最少步數通關！」'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-100 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] flex flex-col antialiased text-slate-800">
      {/* Upper Global Navigation Bar */}
      <header className="bg-[#0055BF] text-white border-b-4 border-[#003a85] sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-3">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => { setActiveTab('map'); setActiveGame(null); }}>
            <div className="bg-[#F5BB00] p-2 rounded-xl text-slate-950 font-black border-2 border-slate-900 shadow">
              BRYAN & CADEN
            </div>
            <div>
              <h1 className="text-lg font-black text-white tracking-tight flex items-center gap-1.5">
                Bryan & Caden 記憶冒險
                <span className="text-[10px] bg-[#003a85] px-2 py-0.5 rounded border border-[#00255c] font-mono font-bold text-slate-100">
                  v2.0.4-sync
                </span>
              </h1>
              <p className="text-[10px] text-slate-200 font-semibold opacity-90">空間記憶宮殿與間隔重複學習系統</p>
            </div>
          </div>

          {/* Quick Profile Indicators */}
          <div className="flex items-center gap-3">
            <div className="bg-[#003a85] px-3 py-1.5 rounded-xl border border-[#00285c] text-xs font-bold flex items-center gap-2 shadow-inner text-slate-100">
              <span className="text-[#F5BB00] text-sm">🧱</span>
              <span className="text-slate-200">積木：</span>
              <span className="text-white font-black">{userProfile.totalBricks} 塊</span>
            </div>

            <div className="bg-[#003a85] px-3 py-1.5 rounded-xl border border-[#00285c] text-xs font-bold flex items-center gap-2 shadow-inner text-slate-100">
              <span className="text-[#F5BB00] text-sm">★</span>
              <span className="text-slate-200">已闖：</span>
              <span className="text-white font-black">{userProfile.stagesCleared} 關</span>
            </div>

            {/* Micro avatar view */}
            <div 
              onClick={() => setActiveTab('sync')}
              className="bg-[#F5BB00] p-1 rounded-full border-2 border-white hover:border-[#F5BB00] cursor-pointer transition shrink-0"
              title="個人樂高形象與同步"
            >
              <LegoAvatarView avatar={userProfile.avatar} size="sm" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Core Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:py-6 flex flex-col gap-6">
        {/* LEGO Brothers Speech Greeting Bubble */}
        {activeTab === 'map' && !activeGame && (
          <div className="bg-white p-5 rounded-2xl border-4 border-slate-900 shadow-lg relative flex flex-col md:flex-row items-center gap-5 overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl pointer-events-none select-none font-black">LEGO</div>
            
            {/* Lego Brothers avatars */}
            <div className="flex gap-2 shrink-0">
              <div className="bg-red-50 p-3 rounded-2xl border-2 border-red-200 relative">
                <LegoAvatarView avatar={{ head: 'yellow', torso: 'red', legs: 'blue', accessory: 'cap' }} size="md" />
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-500 text-white font-black text-[9px] px-2 py-0.2 rounded shadow whitespace-nowrap">
                  Bryan
                </span>
              </div>
              <div className="bg-yellow-50 p-3 rounded-2xl border-2 border-yellow-200 relative">
                <LegoAvatarView avatar={{ head: 'yellow', torso: 'green', legs: 'black', accessory: 'helmet' }} size="md" />
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-emerald-500 text-white font-black text-[9px] px-2 py-0.2 rounded shadow whitespace-nowrap">
                  Caden
                </span>
              </div>
            </div>

            {/* Speech Bubble content */}
            <div className="flex-1 space-y-1.5 text-center md:text-left relative z-10">
              <h3 className="text-sm font-black text-slate-800">
                💬 Bryan & Caden 的大腦建造任務：
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                「哈囉！我是負責城堡拼裝的哥哥 **Bryan**，這是我專職規劃表日程的弟弟 **Caden**！歡迎來到大腦訓練營！
                在這裡，你可以透過我們精心準備的五大專注力挑戰賺取 **樂高大腦積木 (Bricks)**。接著，去解鎖並建立專屬你的 **樂高記憶宮殿**
                與 **間隔記憶字卡**，並拿多餘的積木去工坊搭建**大腦智慧城堡**。與全球好友一起登上大腦排行榜吧！🧱🚀」
              </p>
            </div>
          </div>
        )}

        {/* Tab Controls Navigation */}
        <div className="flex gap-1.5 border-b-2 border-slate-200 overflow-x-auto pb-1.5 scrollbar-thin">
          {[
            { id: 'map', label: '冒險地圖 🗺️', activeColor: 'bg-[#F5BB00] text-slate-950 border-[#c49600]' },
            { id: 'palace', label: '記憶宮殿 🏰', activeColor: 'bg-[#D0021B] text-white border-[#8b0012]' },
            { id: 'spaced', label: '間隔記憶 🗂️', activeColor: 'bg-[#0055BF] text-white border-[#003a85]' },
            { id: 'castle', label: '積木工坊 🧱', activeColor: 'bg-[#F5BB00] text-slate-950 border-[#c49600]' },
            { id: 'analytics', label: '大腦數據 📊', activeColor: 'bg-[#00852B] text-white border-[#005c1e]' },
            { id: 'ranking', label: '全球排行 🏆', activeColor: 'bg-slate-950 text-white border-slate-800' },
            { id: 'sync', label: '雲端同步 ⚙️', activeColor: 'bg-sky-500 text-slate-950 border-sky-700' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id as any);
                setActiveGame(null);
              }}
              className={`px-4 py-2.5 rounded-xl border-b-4 font-black text-xs transition duration-150 shrink-0 select-none ${
                activeTab === tab.id
                  ? `${tab.activeColor} shadow-md scale-102`
                  : 'bg-white hover:bg-slate-100 text-slate-600 border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content renderer */}
        <div className="flex-1">
          {activeGame ? (
            /* Focus active game overlay mode */
            <div className="relative">
              {/* Abort button upper-right */}
              <button
                onClick={() => setActiveGame(null)}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:bg-rose-100 hover:text-rose-600 border transition z-30 font-bold flex items-center gap-1 text-xs"
                title="返回冒險地圖"
              >
                <X className="w-4 h-4" />
                <span>離開</span>
              </button>

              {activeGame === 'schulte' && (
                <SchulteView 
                  onGameComplete={handleGameComplete} 
                  onBricksEarned={earnBricks} 
                  onClose={() => { setActiveGame(null); setActiveTab('map'); }}
                />
              )}
              {activeGame === 'focus-puzzle' && (
                <FocusPuzzleView 
                  onGameComplete={handleGameComplete} 
                  onBricksEarned={earnBricks} 
                  onClose={() => { setActiveGame(null); setActiveTab('map'); }}
                />
              )}
              {activeGame === 'number-reorder' && (
                <NumberReorderView 
                  onGameComplete={handleGameComplete} 
                  onBricksEarned={earnBricks} 
                  onClose={() => { setActiveGame(null); setActiveTab('map'); }}
                />
              )}
              {activeGame === 'light-grid' && (
                <LightGridView 
                  onGameComplete={handleGameComplete} 
                  onBricksEarned={earnBricks} 
                  onClose={() => { setActiveGame(null); setActiveTab('map'); }}
                />
              )}
              {activeGame === 'card-memory' && (
                <CardMemoryView 
                  onGameComplete={handleGameComplete} 
                  onBricksEarned={earnBricks} 
                  onClose={() => { setActiveGame(null); setActiveTab('map'); }}
                />
              )}
            </div>
          ) : (
            /* Standard Tabs */
            <>
              {activeTab === 'map' && (
                /* Adventure Roadmap view */
                <div id="adventure-map-container" className="space-y-6">
                  <div className="bg-white p-5 rounded-xl border-2 border-slate-200">
                    <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5 mb-2">
                      <Map className="w-4 h-4 text-amber-500" />
                      Bryan & Caden 闖關訓練路徑圖
                    </h3>
                    <p className="text-xs text-slate-500">
                      點擊下方任何一個積木關卡，即可解密大腦專注力挑戰，獲得黃金積木！
                    </p>
                  </div>

                  {/* 2D Grid Roadmap */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {checkpoints.map(cp => (
                      <div 
                        key={cp.id}
                        className={`p-5 rounded-2xl border-4 shadow hover:shadow-lg transition transform hover:-translate-y-1 flex flex-col justify-between ${cp.color}`}
                      >
                        <div className="space-y-3">
                          {/* Round Badge */}
                          <div className="flex justify-between items-center">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase ${cp.badgeColor}`}>
                              Stage {cp.level}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold">由 {cp.instructor} 指導</span>
                          </div>

                          <div className="space-y-1">
                            <h4 className="text-xs font-black text-slate-800">{cp.name}</h4>
                            <p className="text-[10px] text-slate-500 leading-normal">{cp.description}</p>
                          </div>

                          {/* Captions bubble */}
                          <div className="p-2 bg-white/70 rounded-lg border text-[9px] leading-relaxed text-slate-600 font-semibold italic">
                            💬 {cp.instructions}
                          </div>
                        </div>

                        <button
                          id={`btn-map-launch-${cp.id}`}
                          onClick={() => setActiveGame(cp.id as any)}
                          className={`w-full mt-4 py-2 text-[10px] font-black rounded-lg text-center transition-all duration-150 active:translate-y-0.5 ${cp.btnClass}`}
                        >
                          啟動本關挑戰 🧱
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Quick summary metrics */}
                  <div className="bg-slate-100 border border-slate-200 p-4 rounded-xl flex items-center gap-3 text-xs text-slate-500">
                    <Info className="w-5 h-5 text-slate-400 shrink-0" />
                    <p className="leading-relaxed">
                      💡 **進度秘籍：** 闖關完成後獲得的大腦積木，可以前往「**記憶宮殿**」新增您想背誦的事物，或前往「**積木工坊**」建設專屬的大腦城堡。我們承諾所有大腦數據均支持跨平台安全同步！
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'palace' && (
                <MemoryPalaceView 
                  palaces={palaces} 
                  setPalaces={(val) => {
                    setPalaces(val);
                    syncPalacesToCloud(typeof val === 'function' ? val(palaces) : val);
                  }}
                  spacedCards={spacedCards}
                  setSpacedCards={(val) => {
                    setSpacedCards(val);
                    syncCardsToCloud(typeof val === 'function' ? val(spacedCards) : val);
                  }}
                  onBricksEarned={earnBricks}
                />
              )}

              {activeTab === 'spaced' && (
                <SpacedRepetitionView 
                  spacedCards={spacedCards} 
                  setSpacedCards={(val) => {
                    setSpacedCards(val);
                    syncCardsToCloud(typeof val === 'function' ? val(spacedCards) : val);
                  }}
                  onBricksEarned={earnBricks}
                />
              )}

              {activeTab === 'castle' && (
                <LegoCastleView 
                  userProfile={userProfile} 
                  setUserProfile={setUserProfile}
                  onUnlockRoom={(updated) => syncProfileToCloud(updated || userProfile)}
                />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsView 
                  gameHistory={gameHistory} 
                  palaces={palaces} 
                  spacedCards={spacedCards} 
                />
              )}

              {activeTab === 'ranking' && (
                <LeaderboardView 
                  currentUserId={userProfile.uid} 
                />
              )}

              {activeTab === 'sync' && (
                <AuthSyncView 
                  userProfile={userProfile} 
                  setUserProfile={setUserProfile}
                  palaces={palaces}
                  setPalaces={setPalaces}
                  spacedCards={spacedCards}
                  setSpacedCards={setSpacedCards}
                  onSyncComplete={() => {
                    // Sync callback
                  }}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="bg-slate-900 text-slate-400 text-center py-4 border-t-2 border-slate-950 mt-12 text-[10px] font-mono">
        &copy; {new Date().getFullYear()} Bryan & Caden Memory Academy. Powered by Google AI Studio. 
        <br />
        <span className="text-slate-600">本應用程式採用 Server-side Firebase 雲端加密同步。非樂高官方合作產品。</span>
      </footer>
    </div>
  );
}
