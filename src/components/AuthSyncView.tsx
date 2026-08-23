import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInAnonymously, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  query, 
  getDocs, 
  orderBy, 
  limit 
} from 'firebase/firestore';
import { UserProfile, Palace, SpacedCard, GameSession, LeaderboardEntry } from '../types';
import LegoAvatarView from './LegoAvatarView';
import { Cloud, CloudLightning, RefreshCw, LogIn, LogOut, User as UserIcon, Shield, Trophy } from 'lucide-react';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Cloud database save functions
export async function saveProfileToCloud(uid: string, profile: UserProfile) {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, {
      uid: profile.uid,
      nickname: profile.nickname,
      totalBricks: profile.totalBricks,
      stagesCleared: profile.stagesCleared,
      unlockedRooms: profile.unlockedRooms,
      avatar: profile.avatar,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (e) {
    console.error('Error saving profile to cloud:', e);
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}

export async function savePalacesToCloud(uid: string, palaces: Palace[]) {
  const path = `palaces/${uid}`;
  try {
    const docRef = doc(db, 'palaces', uid);
    await setDoc(docRef, { palaces, updatedAt: new Date().toISOString() });
  } catch (e) {
    console.error('Error saving palaces to cloud:', e);
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}

export async function saveCardsToCloud(uid: string, cards: SpacedCard[]) {
  const path = `spacedCards/${uid}`;
  try {
    const docRef = doc(db, 'spacedCards', uid);
    await setDoc(docRef, { cards, updatedAt: new Date().toISOString() });
  } catch (e) {
    console.error('Error saving cards to cloud:', e);
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}

export async function saveSessionToCloud(uid: string, session: GameSession) {
  const path = `sessions/${uid}_${session.id}`;
  try {
    const docRef = doc(db, 'sessions', `${uid}_${session.id}`);
    await setDoc(docRef, {
      ...session,
      uid,
      updatedAt: new Date().toISOString()
    });
  } catch (e) {
    console.error('Error saving game session to cloud:', e);
    handleFirestoreError(e, OperationType.WRITE, path);
  }
}

export async function fetchLeaderboardFromCloud(): Promise<LeaderboardEntry[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), orderBy('totalBricks', 'desc'), limit(15));
    const querySnapshot = await getDocs(q);
    const leaderboard: LeaderboardEntry[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      if (data.nickname) {
        leaderboard.push({
          uid: data.uid,
          nickname: data.nickname,
          totalBricks: data.totalBricks || 0,
          stagesCleared: data.stagesCleared || 0,
          avatar: data.avatar || { head: 'yellow', torso: 'red', legs: 'blue', accessory: 'none' },
          updatedAt: data.updatedAt || ''
        });
      }
    });
    return leaderboard;
  } catch (e) {
    console.error('Error fetching leaderboard:', e);
    handleFirestoreError(e, OperationType.LIST, path);
    return [];
  }
}

interface AuthSyncViewProps {
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  palaces: Palace[];
  setPalaces: React.Dispatch<React.SetStateAction<Palace[]>>;
  spacedCards: SpacedCard[];
  setSpacedCards: React.Dispatch<React.SetStateAction<SpacedCard[]>>;
  onSyncComplete: () => void;
}

export default function AuthSyncView({
  userProfile,
  setUserProfile,
  palaces,
  setPalaces,
  spacedCards,
  setSpacedCards,
  onSyncComplete
}: AuthSyncViewProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nicknameInput, setNicknameInput] = useState(userProfile.nickname);
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Avatar Creator state
  const [headColor, setHeadColor] = useState(userProfile.avatar.head);
  const [torsoColor, setTorsoColor] = useState(userProfile.avatar.torso);
  const [legsColor, setLegsColor] = useState(userProfile.avatar.legs);
  const [accessory, setAccessory] = useState(userProfile.avatar.accessory);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        // Load cloud data
        loadCloudData(user.uid);
      }
    });
    return () => unsubscribe();
  }, []);

  const loadCloudData = async (uid: string) => {
    setSyncing(true);
    try {
      // 1. Load profile
      const profileRef = doc(db, 'users', uid);
      const profileSnap = await getDoc(profileRef);
      let cloudProfile: UserProfile | null = null;
      if (profileSnap.exists()) {
        const data = profileSnap.data();
        cloudProfile = {
          uid: data.uid,
          nickname: data.nickname || '樂高玩家',
          totalBricks: data.totalBricks || 0,
          stagesCleared: data.stagesCleared || 0,
          unlockedRooms: data.unlockedRooms || 1,
          avatar: data.avatar || { head: 'yellow', torso: 'red', legs: 'blue', accessory: 'none' }
        };
        setUserProfile(cloudProfile);
        setHeadColor(cloudProfile.avatar.head);
        setTorsoColor(cloudProfile.avatar.torso);
        setLegsColor(cloudProfile.avatar.legs);
        setAccessory(cloudProfile.avatar.accessory);
        setNicknameInput(cloudProfile.nickname);
      }

      // 2. Load palaces
      const palacesRef = doc(db, 'palaces', uid);
      const palacesSnap = await getDoc(palacesRef);
      if (palacesSnap.exists()) {
        setPalaces(palacesSnap.data().palaces || []);
      } else if (palaces.length > 0) {
        // Sync local to cloud
        await savePalacesToCloud(uid, palaces);
      }

      // 3. Load spaced cards
      const cardsRef = doc(db, 'spacedCards', uid);
      const cardsSnap = await getDoc(cardsRef);
      if (cardsSnap.exists()) {
        setSpacedCards(cardsSnap.data().cards || []);
      } else if (spacedCards.length > 0) {
        // Sync local to cloud
        await saveCardsToCloud(uid, spacedCards);
      }

      // If no profile in cloud, save local profile
      if (!cloudProfile) {
        const localProfile = { ...userProfile, uid };
        await saveProfileToCloud(uid, localProfile);
        setUserProfile(localProfile);
      }

      setSuccessMsg('雲端數據同步完成！');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e) {
      console.error('Error syncing cloud data:', e);
      setError('同步雲端數據失敗，將繼續使用本地存儲。');
      handleFirestoreError(e, OperationType.GET, `users/${uid}`);
    } finally {
      setSyncing(false);
      onSyncComplete();
    }
  };

  const handleManualSync = async () => {
    if (!currentUser) return;
    setSyncing(true);
    try {
      await saveProfileToCloud(currentUser.uid, userProfile);
      await savePalacesToCloud(currentUser.uid, palaces);
      await saveCardsToCloud(currentUser.uid, spacedCards);
      setSuccessMsg('手動同步成功！所有數據已保存至雲端。');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e) {
      setError('手動同步失敗。');
    } finally {
      setSyncing(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('請填寫電子郵件與密碼');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;
        const newProfile = {
          ...userProfile,
          uid,
          nickname: nicknameInput || '新樂高學員'
        };
        await saveProfileToCloud(uid, newProfile);
        setUserProfile(newProfile);
        await savePalacesToCloud(uid, palaces);
        await saveCardsToCloud(uid, spacedCards);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setSuccessMsg(isSignUp ? '註冊並同步成功！' : '登入並同步成功！');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('該電子郵件已被註冊。');
      } else if (err.code === 'auth/invalid-credential') {
        setError('帳號或密碼錯誤。');
      } else {
        setError(err.message || '認證失敗，請再試一次。');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAnonymousSync = async () => {
    setLoading(true);
    setError(null);
    try {
      const userCredential = await signInAnonymously(auth);
      const uid = userCredential.user.uid;
      const newProfile = {
        ...userProfile,
        uid,
        nickname: nicknameInput || '遊客學員'
      };
      await saveProfileToCloud(uid, newProfile);
      setUserProfile(newProfile);
      await savePalacesToCloud(uid, palaces);
      await saveCardsToCloud(uid, spacedCards);
      setSuccessMsg('遊客帳號創建成功！數據已暫時備份至雲端。');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      console.error(err);
      setError('遊客備份失敗。');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      // Reset profile uid to local
      setUserProfile(prev => ({ ...prev, uid: 'local_guest' }));
      setSuccessMsg('已安全登出！數據切換回本地臨時模式。');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e) {
      setError('登出失敗。');
    }
  };

  const updateAvatarAndNickname = async () => {
    const updatedProfile: UserProfile = {
      ...userProfile,
      nickname: nicknameInput || '樂高探險家',
      avatar: {
        head: headColor,
        torso: torsoColor,
        legs: legsColor,
        accessory
      }
    };
    setUserProfile(updatedProfile);
    setSuccessMsg('個人樂高形象與暱稱已更新！');
    setTimeout(() => setSuccessMsg(null), 3000);

    if (currentUser) {
      await saveProfileToCloud(currentUser.uid, updatedProfile);
    }
  };

  return (
    <div id="auth-sync-section" className="bg-slate-50 p-6 rounded-2xl border-4 border-amber-400 max-w-4xl mx-auto shadow-xl">
      {/* App Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 pb-6 border-b-2 border-slate-200 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-amber-400 p-2 rounded-xl text-slate-900 font-bold border-2 border-slate-900 shadow">
            LEGO BROS
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">雲端存檔與跨裝置同步</h2>
            <p className="text-xs text-slate-500">保護您的樂高積木進度與大腦訓練成果</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {currentUser ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
              <Cloud className="w-4 h-4" /> 雲端連線中 ({currentUser.isAnonymous ? '遊客模式' : '電子信箱'})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
              <CloudLightning className="w-4 h-4" /> 本地離線存檔 (未同步)
            </span>
          )}

          {currentUser && (
            <button 
              id="btn-sync-now"
              onClick={handleManualSync}
              disabled={syncing}
              className="p-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition"
              title="立即手動同步"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-rose-100 text-rose-800 text-sm font-medium rounded-xl border border-rose-300">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3 bg-emerald-100 text-emerald-800 text-sm font-medium rounded-xl border border-emerald-300">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left column: LEGO Avatar Customizer & Nickname */}
        <div className="bg-white p-5 rounded-xl border-2 border-slate-200">
          <h3 className="text-md font-bold text-slate-700 mb-4 flex items-center gap-1.5">
            <Trophy className="w-5 h-5 text-amber-500" />
            1. 設計你的樂高學員形象
          </h3>
          
          <div className="flex flex-col items-center sm:flex-row gap-6 mb-4">
            <div className="bg-slate-100 p-4 rounded-xl border-2 border-slate-300 flex items-center justify-center">
              <LegoAvatarView 
                avatar={{ head: headColor, torso: torsoColor, legs: legsColor, accessory }} 
                size="lg" 
              />
            </div>
            
            <div className="flex-1 space-y-3 w-full">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">大腦學員暱稱 (會顯示在好友排行榜)</label>
                <input 
                  id="input-nickname"
                  type="text" 
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="請輸入暱稱..."
                  className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-amber-400 text-sm font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">頭部零件 (LEGO Head)</label>
                <div className="flex gap-1.5 flex-wrap">
                  {['yellow', 'orange', 'white'].map(col => (
                    <button
                      key={col}
                      onClick={() => setHeadColor(col)}
                      className={`w-6 h-6 rounded-full border-2 ${headColor === col ? 'border-slate-800 ring-2 ring-amber-300' : 'border-slate-300'}`}
                      style={{ backgroundColor: col === 'yellow' ? '#FCD34D' : col === 'orange' ? '#F97316' : '#F3F4F6' }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">上衣零件 (LEGO Torso)</label>
                <div className="flex gap-1.5 flex-wrap">
                  {['red', 'blue', 'green', 'black', 'purple'].map(col => (
                    <button
                      key={col}
                      onClick={() => setTorsoColor(col)}
                      className={`w-6 h-6 rounded border-2 ${torsoColor === col ? 'border-slate-800 ring-2 ring-amber-300' : 'border-slate-300'}`}
                      style={{ backgroundColor: col === 'red' ? '#EF4444' : col === 'blue' ? '#3B82F6' : col === 'green' ? '#10B981' : col === 'black' ? '#1F2937' : '#8B5CF6' }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">褲子零件 (LEGO Legs)</label>
                <div className="flex gap-1.5 flex-wrap">
                  {['blue', 'black', 'brown', 'green', 'yellow'].map(col => (
                    <button
                      key={col}
                      onClick={() => setLegsColor(col)}
                      className={`w-6 h-6 rounded border-2 ${legsColor === col ? 'border-slate-800 ring-2 ring-amber-300' : 'border-slate-300'}`}
                      style={{ backgroundColor: col === 'blue' ? '#3B82F6' : col === 'black' ? '#1F2937' : col === 'brown' ? '#78350F' : col === 'green' ? '#10B981' : '#FCD34D' }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">頭飾/髮型 (LEGO Accessory)</label>
                <div className="flex gap-1 flex-wrap">
                  {[
                    { key: 'none', label: '無' },
                    { key: 'cap', label: 'Bryan帽' },
                    { key: 'helmet', label: 'Caden盔' },
                    { key: 'hair', label: '積木髮型' }
                  ].map(acc => (
                    <button
                      key={acc.key}
                      onClick={() => setAccessory(acc.key as any)}
                      className={`px-2 py-1 text-xs rounded border-2 font-bold ${accessory === acc.key ? 'bg-amber-400 border-slate-800 text-slate-900 shadow-sm' : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'}`}
                    >
                      {acc.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button 
            id="btn-update-avatar"
            onClick={updateAvatarAndNickname}
            className="w-full mt-2 py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold rounded-lg border-2 border-slate-900 shadow hover:shadow-md transition text-sm"
          >
            更新形象及暱稱
          </button>
        </div>

        {/* Right column: Auth Sync Form or Active user info */}
        <div className="bg-white p-5 rounded-xl border-2 border-slate-200 flex flex-col justify-between">
          {!currentUser ? (
            <div>
              <h3 className="text-md font-bold text-slate-700 mb-4 flex items-center gap-1.5">
                <Shield className="w-5 h-5 text-indigo-500" />
                2. 註冊 / 登入雲端存檔
              </h3>

              <form onSubmit={handleAuth} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">電子郵件 Email</label>
                  <input 
                    id="input-auth-email"
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="example@mail.com"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-indigo-400 text-sm text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">安全密碼 (密碼長度需 6 碼以上)</label>
                  <input 
                    id="input-auth-password"
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="請輸入密碼"
                    className="w-full px-3 py-2 border-2 border-slate-300 rounded-lg focus:outline-none focus:border-indigo-400 text-sm text-slate-800"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button 
                    id="btn-auth-submit"
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition text-xs shadow disabled:opacity-50"
                  >
                    {loading ? '載入中...' : isSignUp ? '完成電子信箱註冊' : '電子信箱登入'}
                  </button>
                  
                  <button 
                    id="btn-toggle-signup"
                    type="button"
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-lg transition text-xs border border-slate-300"
                  >
                    {isSignUp ? '切換為登入' : '切換為註冊'}
                  </button>
                </div>
              </form>

              <div className="relative flex py-3 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-3 text-slate-400 text-xs font-bold">或</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <button 
                id="btn-guest-backup"
                onClick={handleAnonymousSync}
                disabled={loading}
                className="w-full py-2 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-lg transition text-xs shadow hover:shadow-md border-b-4 border-teal-700"
              >
                使用遊客免註冊雲端備份
              </button>
              <p className="text-[10px] text-slate-400 mt-2 text-center">
                註：遊客備份會在瀏覽器清除快取或更換裝置時遺失，推薦使用電子信箱註冊以永久同步。
              </p>
            </div>
          ) : (
            <div className="h-full flex flex-col justify-between">
              <div>
                <h3 className="text-md font-bold text-slate-700 mb-4 flex items-center gap-1.5">
                  <UserIcon className="w-5 h-5 text-indigo-500" />
                  已登入的樂高帳戶資訊
                </h3>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 mb-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">連線狀態:</span>
                    <span className="font-bold text-emerald-600">已連線到雲端</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">帳戶類型:</span>
                    <span className="font-bold text-slate-700">
                      {currentUser.isAnonymous ? '遊客帳戶 (Anonymous)' : currentUser.email}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">大腦積木存量:</span>
                    <span className="font-bold text-amber-600">{userProfile.totalBricks} 塊 🧱</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">闖關地圖進度:</span>
                    <span className="font-bold text-indigo-600">已完成 {userProfile.stagesCleared} 關</span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 bg-amber-50 p-3 rounded-lg border border-amber-200">
                  💡 您的記憶宮殿設計、間隔重複記憶卡片、遊戲歷史分數，皆已透過該帳戶實時進行雲端加密備份，隨時在電腦、平板與手機間自由切換。
                </p>
              </div>

              <button 
                id="btn-auth-logout"
                onClick={handleLogout}
                className="w-full mt-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-lg transition text-xs shadow flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-4 h-4" /> 登出目前帳號
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
