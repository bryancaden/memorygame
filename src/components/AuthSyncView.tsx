import React, { useState, useEffect } from 'react';
import { User, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import {
  UserProfile,
  UserPreferences,
  DifficultyPreference,
  DEFAULT_USER_PREFERENCES,
} from '../types';
import {
  MAX_NICKNAME_LENGTH,
  MAX_BIO_LENGTH,
  sanitizeNickname,
  sanitizeBio,
  saveProfileToCloud,
  savePalacesToCloud,
  saveCardsToCloud,
  saveSessionToCloud,
  fetchLeaderboardFromCloud,
} from '../services/cloudSync';
import LegoAvatarView from './LegoAvatarView';
import { AuthModalMode } from './AuthModal';
import {
  Cloud,
  CloudOff,
  RefreshCw,
  LogIn,
  LogOut,
  User as UserIcon,
  UserPlus,
  Sliders,
  Volume2,
  VolumeX,
  CheckCircle2,
  Sparkles,
  Shield,
  KeyRound,
  Gauge,
  Save,
} from 'lucide-react';

// Re-export cloud functions for backwards compatibility with existing imports
export {
  saveProfileToCloud,
  savePalacesToCloud,
  saveCardsToCloud,
  saveSessionToCloud,
  fetchLeaderboardFromCloud,
};

type SettingsSection = 'profile' | 'preferences' | 'account';

interface AuthSyncViewProps {
  currentUser: User | null;
  userProfile: UserProfile;
  preferences: UserPreferences;
  palacesCount: number;
  cardsCount: number;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  onUpdateProfile: (updated: UserProfile) => Promise<void>;
  onUpdatePreferences: (updated: UserPreferences) => Promise<void>;
  onManualSync: () => Promise<void>;
  onOpenAuthModal: (mode: AuthModalMode) => void;
  onLogout: () => Promise<void>;
  onNotify: (message: string, tone?: 'success' | 'error' | 'info') => void;
}

const HEAD_OPTIONS = [
  { key: 'yellow', label: '經典黃', hex: '#FCD34D' },
  { key: 'orange', label: '暖陽橘', hex: '#F97316' },
  { key: 'white', label: '純淨白', hex: '#F3F4F6' },
];

const TORSO_OPTIONS = [
  { key: 'red', label: '積木紅', hex: '#EF4444' },
  { key: 'blue', label: '冒險藍', hex: '#3B82F6' },
  { key: 'green', label: '森林綠', hex: '#10B981' },
  { key: 'black', label: '酷炫黑', hex: '#1F2937' },
  { key: 'purple', label: '奇幻紫', hex: '#8B5CF6' },
];

const LEGS_OPTIONS = [
  { key: 'blue', label: '牛仔藍', hex: '#3B82F6' },
  { key: 'black', label: '極夜黑', hex: '#1F2937' },
  { key: 'brown', label: '探險棕', hex: '#78350F' },
  { key: 'green', label: '青草綠', hex: '#10B981' },
  { key: 'yellow', label: '積木黃', hex: '#FCD34D' },
];

const ACCESSORY_OPTIONS = [
  { key: 'none', label: '無頭飾' },
  { key: 'cap', label: 'Bryan 帽' },
  { key: 'helmet', label: 'Caden 盔' },
  { key: 'hair', label: '積木髮型' },
];

const DIFFICULTY_OPTIONS: {
  key: DifficultyPreference;
  title: string;
  subtitle: string;
  detail: string;
  accent: string;
}[] = [
  {
    key: 'easy',
    title: '輕鬆入門',
    subtitle: '簡單模式',
    detail: '3×3 方格、Lv.1 起步，適合每日暖身與專注力建立。',
    accent: 'border-[#00852B] bg-emerald-50 text-emerald-950',
  },
  {
    key: 'medium',
    title: '標準冒險',
    subtitle: '中等模式',
    detail: '4×4 方格、Lv.4 起步，兼顧記憶深度與反應節奏。',
    accent: 'border-[#0055BF] bg-blue-50 text-blue-950',
  },
  {
    key: 'hard',
    title: '極速挑戰',
    subtitle: '困難模式',
    detail: '5×5 方格、Lv.7 起步，高強度挑戰大腦極限反應！',
    accent: 'border-[#D0021B] bg-rose-50 text-rose-950',
  },
];

function playPreviewChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(0.14, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.18);
    });
  } catch {
    // Ignore browser audio autoplay restriction
  }
}

export default function AuthSyncView({
  currentUser,
  userProfile,
  preferences,
  palacesCount,
  cardsCount,
  isSyncing,
  lastSyncedAt,
  onUpdateProfile,
  onUpdatePreferences,
  onManualSync,
  onOpenAuthModal,
  onLogout,
  onNotify,
}: AuthSyncViewProps) {
  const [activeSection, setActiveSection] = useState<SettingsSection>('profile');

  // Profile & Avatar form drafts
  const [nicknameInput, setNicknameInput] = useState(userProfile.nickname);
  const [bioInput, setBioInput] = useState(userProfile.bio || '');
  const [headColor, setHeadColor] = useState(userProfile.avatar.head);
  const [torsoColor, setTorsoColor] = useState(userProfile.avatar.torso);
  const [legsColor, setLegsColor] = useState(userProfile.avatar.legs);
  const [accessory, setAccessory] = useState(userProfile.avatar.accessory);
  const [savingProfile, setSavingProfile] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  // Sync draft state when cloud profile hydrates
  useEffect(() => {
    setNicknameInput(userProfile.nickname);
    setBioInput(userProfile.bio || '');
    setHeadColor(userProfile.avatar.head);
    setTorsoColor(userProfile.avatar.torso);
    setLegsColor(userProfile.avatar.legs);
    setAccessory(userProfile.avatar.accessory);
  }, [userProfile]);

  const currentPrefs = preferences || DEFAULT_USER_PREFERENCES;

  const isPasswordProvider = Boolean(
    currentUser?.providerData?.some((p) => p.providerId === 'password')
  );
  const isGoogleProvider = Boolean(
    currentUser?.providerData?.some((p) => p.providerId === 'google.com')
  );

  const providerLabel = !currentUser
    ? '訪客模式（本機存檔）'
    : isGoogleProvider
      ? 'Google 帳號'
      : isPasswordProvider
        ? '電子郵件帳號'
        : '雲端帳號';

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updatedProfile: UserProfile = {
        ...userProfile,
        nickname: sanitizeNickname(nicknameInput),
        bio: sanitizeBio(bioInput),
        avatar: {
          head: headColor,
          torso: torsoColor,
          legs: legsColor,
          accessory,
        },
        preferences: currentPrefs,
      };
      await onUpdateProfile(updatedProfile);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleSound = async () => {
    const nextEnabled = !currentPrefs.soundEnabled;
    if (nextEnabled) {
      playPreviewChime();
    }
    await onUpdatePreferences({
      ...currentPrefs,
      soundEnabled: nextEnabled,
    });
  };

  const handleSelectDifficulty = async (difficulty: DifficultyPreference) => {
    await onUpdatePreferences({
      ...currentPrefs,
      defaultDifficulty: difficulty,
    });
  };

  const handleSendPasswordReset = async () => {
    if (!currentUser?.email) return;
    setSendingReset(true);
    try {
      await sendPasswordResetEmail(auth, currentUser.email);
      onNotify(`重設密碼信件已寄至 ${currentUser.email}`, 'success');
    } catch {
      onNotify('寄送重設密碼信件失敗，請稍後再試。', 'error');
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <div
      id="auth-sync-section"
      className="bg-white rounded-3xl border-4 border-slate-900 shadow-[0_8px_0_0_#0f172a] max-w-4xl mx-auto overflow-hidden"
    >
      {/* Settings Header Banner */}
      <div className="bg-[#0055BF] text-white p-6 border-b-4 border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-[#F5BB00] p-2 rounded-2xl border-3 border-slate-900 shadow-[0_3px_0_0_#0f172a] shrink-0">
            <LegoAvatarView
              avatar={{ head: headColor, torso: torsoColor, legs: legsColor, accessory }}
              size="sm"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-slate-950/30 border border-white/25 px-2 py-0.5 rounded-md text-[10px] font-black tracking-wider">
                BRYAN & CADEN
              </span>
              <h2 className="text-xl font-black tracking-tight">個人設定與帳號中心</h2>
            </div>
            <p className="text-xs text-blue-100 mt-1 font-medium">
              {currentUser
                ? `${userProfile.nickname} ・ ${providerLabel}`
                : '目前為訪客模式，隨時可登入帳號永久保存冒險進度'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          {currentUser ? (
            <button
              id="btn-sync-now"
              type="button"
              onClick={onManualSync}
              disabled={isSyncing}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl bg-[#00852B] hover:bg-[#009c33] text-white border-2 border-slate-900 shadow-[0_3px_0_0_#0f172a] active:translate-y-0.5 font-black text-xs flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? '同步中...' : '立即同步'}</span>
            </button>
          ) : (
            <button
              id="btn-settings-open-login"
              type="button"
              onClick={() => onOpenAuthModal('login')}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl bg-[#F5BB00] hover:bg-[#ffc812] text-slate-950 border-2 border-slate-900 shadow-[0_3px_0_0_#0f172a] active:translate-y-0.5 font-black text-xs flex items-center justify-center gap-2 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>登入 / 註冊帳號</span>
            </button>
          )}
        </div>
      </div>

      {/* Section Switcher Tabs */}
      <div className="bg-slate-100 px-4 sm:px-6 pt-4 pb-3 border-b-2 border-slate-200 flex gap-2 overflow-x-auto">
        {[
          {
            id: 'profile' as SettingsSection,
            label: '個人資料與頭像',
            icon: UserIcon,
          },
          {
            id: 'preferences' as SettingsSection,
            label: '遊戲偏好設定',
            icon: Sliders,
          },
          {
            id: 'account' as SettingsSection,
            label: '帳號與雲端同步',
            icon: Shield,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              id={`tab-settings-${tab.id}`}
              onClick={() => setActiveSection(tab.id)}
              className={`min-h-[44px] px-4 py-2 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shrink-0 transition ${
                isActive
                  ? 'bg-white text-slate-950 border-2 border-slate-900 shadow-[0_3px_0_0_#0f172a]'
                  : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200 border-2 border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="p-5 sm:p-6">
        {/* SECTION 1: PROFILE & LEGO AVATAR */}
        {activeSection === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Live LEGO Preview Card */}
              <div className="md:col-span-5 bg-slate-50 rounded-2xl border-3 border-slate-900 p-6 flex flex-col items-center text-center space-y-4">
                <div className="w-full flex items-center justify-between text-xs font-black text-slate-500">
                  <span>即時人偶預覽</span>
                  <span className="text-[#0055BF] font-mono tabular-nums">
                    🧱 {userProfile.totalBricks} 塊
                  </span>
                </div>

                <div className="w-36 h-36 rounded-2xl bg-white border-3 border-slate-200 flex items-center justify-center shadow-inner">
                  <LegoAvatarView
                    avatar={{ head: headColor, torso: torsoColor, legs: legsColor, accessory }}
                    size="lg"
                  />
                </div>

                <div className="space-y-1 w-full">
                  <p className="text-base font-black text-slate-900 truncate">
                    {nicknameInput.trim() || '樂高探險玩家'}
                  </p>
                  <p className="text-xs text-slate-500 min-h-[2rem] leading-relaxed">
                    {bioInput.trim() || '在右側寫下你的冒險宣言吧！'}
                  </p>
                </div>
              </div>

              {/* Editable Profile & Avatar Controls */}
              <div className="md:col-span-7 space-y-5">
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label
                        htmlFor="input-nickname"
                        className="text-xs font-black text-slate-700"
                      >
                        冒險家暱稱（顯示於主頁與排行榜）
                      </label>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {nicknameInput.length}/{MAX_NICKNAME_LENGTH}
                      </span>
                    </div>
                    <input
                      id="input-nickname"
                      type="text"
                      maxLength={MAX_NICKNAME_LENGTH}
                      value={nicknameInput}
                      onChange={(e) => setNicknameInput(e.target.value)}
                      placeholder="輸入你的樂高冒險家暱稱..."
                      className="w-full px-4 py-2.5 bg-slate-50 focus:bg-white rounded-xl border-2 border-slate-300 focus:border-[#0055BF] focus:outline-none text-sm font-bold text-slate-900 transition"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="input-bio" className="text-xs font-black text-slate-700">
                        冒險宣言 / 自我介紹（選填）
                      </label>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {bioInput.length}/{MAX_BIO_LENGTH}
                      </span>
                    </div>
                    <input
                      id="input-bio"
                      type="text"
                      maxLength={MAX_BIO_LENGTH}
                      value={bioInput}
                      onChange={(e) => setBioInput(e.target.value)}
                      placeholder="例如：每天挑戰記憶力，目標拼出 300 塊夢幻大城堡！"
                      className="w-full px-4 py-2.5 bg-slate-50 focus:bg-white rounded-xl border-2 border-slate-300 focus:border-[#0055BF] focus:outline-none text-sm font-medium text-slate-800 transition"
                    />
                  </div>
                </div>

                {/* Avatar Parts Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t-2 border-slate-100">
                  <div>
                    <span className="block text-xs font-black text-slate-700 mb-2">
                      頭部配色
                    </span>
                    <div className="flex gap-2.5 flex-wrap">
                      {HEAD_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setHeadColor(opt.key)}
                          title={opt.label}
                          aria-label={`頭部配色：${opt.label}`}
                          className={`w-10 h-10 rounded-full border-3 transition flex items-center justify-center ${
                            headColor === opt.key
                              ? 'border-slate-900 ring-3 ring-[#F5BB00] scale-105'
                              : 'border-slate-300 hover:scale-105'
                          }`}
                          style={{ backgroundColor: opt.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-black text-slate-700 mb-2">
                      上衣積木
                    </span>
                    <div className="flex gap-2 flex-wrap">
                      {TORSO_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setTorsoColor(opt.key)}
                          title={opt.label}
                          aria-label={`上衣配色：${opt.label}`}
                          className={`w-10 h-10 rounded-xl border-3 transition ${
                            torsoColor === opt.key
                              ? 'border-slate-900 ring-3 ring-[#F5BB00] scale-105'
                              : 'border-slate-300 hover:scale-105'
                          }`}
                          style={{ backgroundColor: opt.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-black text-slate-700 mb-2">
                      褲子積木
                    </span>
                    <div className="flex gap-2 flex-wrap">
                      {LEGS_OPTIONS.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setLegsColor(opt.key)}
                          title={opt.label}
                          aria-label={`褲子配色：${opt.label}`}
                          className={`w-10 h-10 rounded-xl border-3 transition ${
                            legsColor === opt.key
                              ? 'border-slate-900 ring-3 ring-[#F5BB00] scale-105'
                              : 'border-slate-300 hover:scale-105'
                          }`}
                          style={{ backgroundColor: opt.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-black text-slate-700 mb-2">
                      頭飾 / 髮型
                    </span>
                    <div className="flex gap-1.5 flex-wrap">
                      {ACCESSORY_OPTIONS.map((acc) => (
                        <button
                          key={acc.key}
                          type="button"
                          onClick={() => setAccessory(acc.key)}
                          className={`min-h-[38px] px-3 py-1.5 text-xs rounded-xl border-2 font-black transition ${
                            accessory === acc.key
                              ? 'bg-[#F5BB00] border-slate-900 text-slate-950 shadow-[0_2px_0_0_#0f172a]'
                              : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {acc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  id="btn-update-avatar"
                  type="submit"
                  disabled={savingProfile}
                  className="w-full min-h-[48px] py-3 bg-[#F5BB00] hover:bg-[#ffc812] active:translate-y-0.5 text-slate-950 font-black rounded-2xl border-3 border-slate-900 shadow-[0_4px_0_0_#0f172a] active:shadow-[0_2px_0_0_#0f172a] transition text-sm flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingProfile ? '儲存中...' : '儲存個人資料與樂高頭像'}</span>
                </button>
              </div>
            </div>
          </form>
        )}

        {/* SECTION 2: GAME PREFERENCES */}
        {activeSection === 'preferences' && (
          <div className="space-y-6">
            {/* Global Sound Toggle */}
            <div className="p-5 rounded-2xl border-3 border-slate-900 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl border-2 border-slate-900 flex items-center justify-center shrink-0 ${
                    currentPrefs.soundEnabled
                      ? 'bg-[#00852B] text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {currentPrefs.soundEnabled ? (
                    <Volume2 className="w-6 h-6" />
                  ) : (
                    <VolumeX className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">全域遊戲音效</h3>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    控制所有小遊戲（閃視數數、四角餘光、亮燈記憶、積木工坊拼裝音效）的預設聲音回饋。
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 self-end sm:self-center">
                {currentPrefs.soundEnabled && (
                  <button
                    type="button"
                    onClick={playPreviewChime}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-300 text-xs font-black text-slate-700 transition"
                  >
                    試聽音效
                  </button>
                )}
                <button
                  id="btn-toggle-global-sound"
                  type="button"
                  role="switch"
                  aria-checked={currentPrefs.soundEnabled}
                  onClick={handleToggleSound}
                  className={`min-h-[44px] px-5 py-2 rounded-xl border-2 border-slate-900 font-black text-xs shadow-[0_3px_0_0_#0f172a] active:translate-y-0.5 transition ${
                    currentPrefs.soundEnabled
                      ? 'bg-[#00852B] text-white'
                      : 'bg-slate-300 text-slate-800'
                  }`}
                >
                  {currentPrefs.soundEnabled ? '已開啟音效' : '已靜音'}
                </button>
              </div>
            </div>

            {/* Default Difficulty Picker */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Gauge className="w-5 h-5 text-[#0055BF]" />
                <div>
                  <h3 className="text-base font-black text-slate-900">預設關卡難度</h3>
                  <p className="text-xs text-slate-500">
                    進入各個訓練關卡時的初始難度（遊玩時仍可於關卡內自由調整）。
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const selected = currentPrefs.defaultDifficulty === opt.key;
                  return (
                    <button
                      key={opt.key}
                      id={`btn-pref-diff-${opt.key}`}
                      type="button"
                      onClick={() => handleSelectDifficulty(opt.key)}
                      className={`p-4 rounded-2xl border-3 text-left transition active:translate-y-0.5 flex flex-col justify-between gap-2 ${
                        selected
                          ? `${opt.accent} shadow-[0_4px_0_0_#0f172a]`
                          : 'bg-white border-slate-200 hover:border-slate-400 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-black">{opt.title}</div>
                          <div className="text-[11px] font-bold opacity-75">{opt.subtitle}</div>
                        </div>
                        {selected && (
                          <CheckCircle2 className="w-5 h-5 shrink-0 text-slate-900" />
                        )}
                      </div>
                      <p className="text-xs opacity-85 leading-relaxed">{opt.detail}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50 border-2 border-blue-200 text-xs text-blue-900 font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0055BF] shrink-0" />
              <span>
                偏好設定會即時生效並自動儲存在本機
                {currentUser ? '，同時已同步至您的雲端帳號。' : '；登入帳號後可跨裝置同步。'}
              </span>
            </div>
          </div>
        )}

        {/* SECTION 3: ACCOUNT & CLOUD SYNC */}
        {activeSection === 'account' && (
          <div className="space-y-6">
            {!currentUser ? (
              /* Guest Mode Panel */
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                <div className="md:col-span-7 p-6 rounded-2xl border-3 border-slate-900 bg-amber-50/70 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-amber-200 text-amber-950 text-xs font-black">
                      <CloudOff className="w-4 h-4" />
                      目前使用訪客模式（本機暫存）
                    </div>
                    <h3 className="text-lg font-black text-slate-900">
                      登入或申請帳號，永久守護你的樂高冒險進度！
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      透過 Google 一鍵登入或電子郵件註冊後，系統會自動把你目前累積的{' '}
                      <strong className="font-black text-slate-950 tabular-nums">
                        {userProfile.totalBricks} 塊積木
                      </strong>
                      、記憶宮殿與間隔字卡備份到雲端，在手機、平板與電腦都能無縫銜接。
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      id="btn-account-login"
                      type="button"
                      onClick={() => onOpenAuthModal('login')}
                      className="flex-1 min-h-[48px] px-4 py-3 rounded-2xl bg-[#0055BF] hover:bg-[#0066e3] text-white border-3 border-slate-900 shadow-[0_4px_0_0_#0f172a] active:translate-y-0.5 font-black text-sm flex items-center justify-center gap-2 transition"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>立即登入</span>
                    </button>
                    <button
                      id="btn-account-signup"
                      type="button"
                      onClick={() => onOpenAuthModal('signup')}
                      className="flex-1 min-h-[48px] px-4 py-3 rounded-2xl bg-[#F5BB00] hover:bg-[#ffc812] text-slate-950 border-3 border-slate-900 shadow-[0_4px_0_0_#0f172a] active:translate-y-0.5 font-black text-sm flex items-center justify-center gap-2 transition"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>註冊新帳號</span>
                    </button>
                  </div>
                </div>

                {/* Local Progress Snapshot */}
                <div className="md:col-span-5 p-5 rounded-2xl border-2 border-slate-200 bg-slate-50 space-y-3">
                  <h4 className="text-xs font-black text-slate-500 uppercase tracking-wider">
                    目前本機進度摘要
                  </h4>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
                      <span className="text-slate-600 font-bold">累積樂高積木</span>
                      <span className="font-black text-slate-900 tabular-nums">
                        🧱 {userProfile.totalBricks} 塊
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
                      <span className="text-slate-600 font-bold">完成挑戰關卡</span>
                      <span className="font-black text-slate-900 tabular-nums">
                        {userProfile.stagesCleared} 關
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
                      <span className="text-slate-600 font-bold">記憶宮殿數量</span>
                      <span className="font-black text-slate-900 tabular-nums">
                        {palacesCount} 座
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-1.5">
                      <span className="text-slate-600 font-bold">間隔複習字卡</span>
                      <span className="font-black text-slate-900 tabular-nums">
                        {cardsCount} 張
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Signed-In Account Management */
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                  {/* Account Details Card */}
                  <div className="md:col-span-7 p-5 rounded-2xl border-3 border-slate-900 bg-slate-50 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-black">
                        <Cloud className="w-4 h-4 text-[#00852B]" />
                        雲端同步已啟用
                      </div>
                      {lastSyncedAt && (
                        <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                          最後同步：{lastSyncedAt}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2.5 text-sm">
                      <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
                        <span className="text-slate-500 font-bold">登入方式</span>
                        <span className="font-black text-slate-900">{providerLabel}</span>
                      </div>
                      <div className="flex justify-between items-center py-1.5 border-b border-slate-200 gap-3">
                        <span className="text-slate-500 font-bold shrink-0">綁定信箱</span>
                        <span className="font-bold text-slate-800 truncate">
                          {currentUser.email || '（未提供信箱）'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1.5 border-b border-slate-200">
                        <span className="text-slate-500 font-bold">冒險家暱稱</span>
                        <span className="font-black text-slate-900">{userProfile.nickname}</span>
                      </div>
                      <div className="flex justify-between items-center py-1.5">
                        <span className="text-slate-500 font-bold">同步內容</span>
                        <span className="font-bold text-slate-700 tabular-nums">
                          {palacesCount} 座宮殿・{cardsCount} 張字卡
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stats & Quick Actions Card */}
                  <div className="md:col-span-5 p-5 rounded-2xl border-2 border-slate-200 bg-white flex flex-col justify-between gap-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-center">
                        <div className="text-[11px] font-bold text-amber-800">累積積木</div>
                        <div className="text-xl font-black text-slate-900 tabular-nums mt-0.5">
                          {userProfile.totalBricks}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-blue-50 border-2 border-blue-200 text-center">
                        <div className="text-[11px] font-bold text-blue-800">已闖關數</div>
                        <div className="text-xl font-black text-slate-900 tabular-nums mt-0.5">
                          {userProfile.stagesCleared}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={onManualSync}
                        disabled={isSyncing}
                        className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#0055BF] hover:bg-[#0066e3] text-white border-2 border-slate-900 shadow-[0_3px_0_0_#0f172a] active:translate-y-0.5 font-black text-xs flex items-center justify-center gap-2 transition disabled:opacity-60"
                      >
                        <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                        <span>{isSyncing ? '正在同步至雲端...' : '立即同步所有資料至雲端'}</span>
                      </button>

                      {isPasswordProvider && currentUser.email && (
                        <button
                          type="button"
                          onClick={handleSendPasswordReset}
                          disabled={sendingReset}
                          className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border-2 border-slate-300 font-black text-xs flex items-center justify-center gap-2 transition disabled:opacity-60"
                        >
                          <KeyRound className="w-4 h-4" />
                          <span>{sendingReset ? '寄送中...' : '寄送重設密碼信件'}</span>
                        </button>
                      )}

                      <button
                        id="btn-auth-logout"
                        type="button"
                        onClick={onLogout}
                        className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#D0021B] hover:bg-[#e60220] text-white border-2 border-slate-900 shadow-[0_3px_0_0_#0f172a] active:translate-y-0.5 font-black text-xs flex items-center justify-center gap-2 transition"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>登出目前帳號</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
