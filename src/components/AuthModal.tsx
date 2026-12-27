import React, { useState, useEffect } from 'react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { MAX_NICKNAME_LENGTH, sanitizeNickname } from '../services/cloudSync';
import {
  X,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

export type AuthModalMode = 'login' | 'signup' | 'reset';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: AuthModalMode;
  defaultNickname?: string;
  onClose: () => void;
  onAuthSuccess: (user: User, isNewSignUp: boolean, customNickname?: string) => Promise<void>;
}

function mapFirebaseAuthError(code?: string): { message: string; isProviderDisabled?: boolean } {
  switch (code) {
    case 'auth/operation-not-allowed':
      return {
        message:
          '電子郵件登入尚未於 Firebase Console 啟用。請至 Firebase Console → Authentication → Sign-in method 開啟「電子郵件/密碼」，或直接點擊上方「使用 Google 帳號繼續」！',
        isProviderDisabled: true,
      };
    case 'auth/email-already-in-use':
      return { message: '這個電子郵件已經註冊過囉，請切換至「登入帳號」直接登入。' };
    case 'auth/invalid-email':
      return { message: '請輸入有效的電子郵件格式（例如 name@example.com）。' };
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return { message: '電子郵件或密碼不正確，請重新確認後再試一次。' };
    case 'auth/weak-password':
      return { message: '密碼強度不足，請設定至少 6 個字元的密碼。' };
    case 'auth/too-many-requests':
      return { message: '嘗試次數過多，請稍候幾分鐘再重新嘗試。' };
    case 'auth/popup-closed-by-user':
      return { message: '您已取消 Google 登入視窗，可隨時重新點擊登入。' };
    case 'auth/popup-blocked':
      return { message: '瀏覽器封鎖了彈出視窗，請允許此網站開啟彈窗後再試一次。' };
    case 'auth/network-request-failed':
      return { message: '網路連線不穩定，請確認網路狀態後再試。' };
    default:
      return { message: '認證過程發生錯誤，請稍後再試一次。' };
  }
}

export default function AuthModal({
  isOpen,
  initialMode = 'login',
  defaultNickname = '',
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [nickname, setNickname] = useState(defaultNickname);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isEmailProviderDisabled, setIsEmailProviderDisabled] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setNickname(defaultNickname && defaultNickname !== '樂高探險玩家' ? defaultNickname : '');
      setErrorMsg(null);
      setIsEmailProviderDisabled(false);
      setSuccessMsg(null);
      setPassword('');
      setConfirmPassword('');
    }
  }, [isOpen, initialMode, defaultNickname]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading && !googleLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, loading, googleLoading, onClose]);

  if (!isOpen) return null;

  const switchMode = (nextMode: AuthModalMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setIsEmailProviderDisabled(false);
    setSuccessMsg(null);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setIsEmailProviderDisabled(false);
    setSuccessMsg(null);
    setGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const isNewUser =
        result.user.metadata.creationTime === result.user.metadata.lastSignInTime;
      const suggestedName = result.user.displayName
        ? sanitizeNickname(result.user.displayName)
        : undefined;
      await onAuthSuccess(result.user, isNewUser, suggestedName);
      onClose();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      const mapped = mapFirebaseAuthError(code);
      setErrorMsg(mapped.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsEmailProviderDisabled(false);
    setSuccessMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('請輸入正確的電子郵件地址。');
      return;
    }

    if (mode === 'reset') {
      setLoading(true);
      try {
        await sendPasswordResetEmail(auth, trimmedEmail);
        setSuccessMsg('重設密碼信件已寄出！請至您的信箱查收並依指示重設密碼。');
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code;
        const mapped = mapFirebaseAuthError(code);
        setErrorMsg(mapped.message);
        setIsEmailProviderDisabled(Boolean(mapped.isProviderDisabled));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (password.length < 6) {
      setErrorMsg('密碼長度至少需要 6 個字元。');
      return;
    }

    if (mode === 'signup') {
      const cleanName = nickname.trim();
      if (!cleanName) {
        setErrorMsg('請輸入您的冒險家暱稱（將顯示在個人頁與排行榜）。');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('兩次輸入的密碼不相符，請重新確認。');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const cleanName = sanitizeNickname(nickname);
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        try {
          await updateProfile(cred.user, { displayName: cleanName });
        } catch {
          // Non-blocking displayName sync
        }
        await onAuthSuccess(cred.user, true, cleanName);
        onClose();
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        await onAuthSuccess(cred.user, false);
        onClose();
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      const mapped = mapFirebaseAuthError(code);
      setErrorMsg(mapped.message);
      setIsEmailProviderDisabled(Boolean(mapped.isProviderDisabled));
    } finally {
      setLoading(false);
    }
  };

  const isBusy = loading || googleLoading;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md bg-white rounded-3xl border-4 border-slate-900 shadow-[0_10px_0_0_#0f172a] overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Top Brand Banner */}
        <div className="bg-[#0055BF] text-white px-6 py-4 border-b-4 border-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#F5BB00] text-slate-950 font-black text-xs px-2.5 py-1.5 rounded-xl border-2 border-slate-900 shadow-[0_2px_0_0_#0f172a]">
              BRYAN & CADEN
            </div>
            <div>
              <h2 id="auth-modal-title" className="text-base font-black tracking-tight">
                {mode === 'login' && '歡迎回到記憶冒險'}
                {mode === 'signup' && '申請新冒險家帳號'}
                {mode === 'reset' && '重設帳號密碼'}
              </h2>
              <p className="text-[11px] text-blue-100 font-medium">
                {mode === 'reset'
                  ? '輸入註冊信箱以收取重設連結'
                  : '登入後自動同步積木、宮殿與偏好設定'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="w-9 h-9 rounded-xl bg-[#003a85] hover:bg-[#002d69] text-white flex items-center justify-center border-2 border-[#002354] transition disabled:opacity-50"
            aria-label="關閉登入視窗"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Mode Tabs (Login / Sign Up) */}
          {mode !== 'reset' ? (
            <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl border-2 border-slate-200">
              <button
                type="button"
                id="tab-auth-login"
                onClick={() => switchMode('login')}
                disabled={isBusy}
                className={`py-2.5 px-3 rounded-xl font-black text-sm flex items-center justify-center gap-1.5 transition ${
                  mode === 'login'
                    ? 'bg-[#F5BB00] text-slate-950 border-2 border-slate-900 shadow-[0_3px_0_0_#0f172a]'
                    : 'text-slate-600 hover:text-slate-900 border-2 border-transparent'
                }`}
              >
                <LogIn className="w-4 h-4" />
                登入帳號
              </button>
              <button
                type="button"
                id="tab-auth-signup"
                onClick={() => switchMode('signup')}
                disabled={isBusy}
                className={`py-2.5 px-3 rounded-xl font-black text-sm flex items-center justify-center gap-1.5 transition ${
                  mode === 'signup'
                    ? 'bg-[#00852B] text-white border-2 border-slate-900 shadow-[0_3px_0_0_#0f172a]'
                    : 'text-slate-600 hover:text-slate-900 border-2 border-transparent'
                }`}
              >
                <UserPlus className="w-4 h-4" />
                註冊新帳號
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('login')}
              disabled={isBusy}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0055BF] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              返回帳號登入
            </button>
          )}

          {/* Google One-Click Sign-In */}
          {mode !== 'reset' && (
            <div className="space-y-3">
              <button
                type="button"
                id="btn-auth-google"
                onClick={handleGoogleSignIn}
                disabled={isBusy}
                className="w-full min-h-[48px] px-4 py-3 bg-white hover:bg-slate-50 active:translate-y-0.5 text-slate-900 font-black text-sm rounded-2xl border-3 border-slate-900 shadow-[0_4px_0_0_#0f172a] active:shadow-[0_2px_0_0_#0f172a] transition flex items-center justify-center gap-3 disabled:opacity-60"
              >
                {googleLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-[#0055BF]" />
                ) : (
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.615 24 12.255 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.64 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                )}
                <span>
                  {googleLoading
                    ? '正在連線 Google...'
                    : mode === 'signup'
                      ? '使用 Google 帳號快速註冊'
                      : '使用 Google 帳號一鍵登入'}
                </span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t-2 border-slate-200" />
                <span className="mx-3 text-xs font-bold text-slate-400">
                  或使用電子郵件
                </span>
                <div className="flex-grow border-t-2 border-slate-200" />
              </div>
            </div>
          )}

          {/* Error / Success Alerts */}
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-800 text-xs font-bold space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{errorMsg}</p>
              </div>
              {isEmailProviderDisabled && (
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isBusy}
                  className="w-full py-2 px-3 bg-white hover:bg-rose-100 text-slate-900 border-2 border-slate-900 rounded-xl font-black text-xs transition"
                >
                  改用 Google 帳號立即登入
                </button>
              )}
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-800 text-xs font-bold flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">{successMsg}</p>
            </div>
          )}

          {/* Email Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-3.5" noValidate>
            {mode === 'signup' && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label
                    htmlFor="modal-auth-nickname"
                    className="text-xs font-black text-slate-700"
                  >
                    冒險家暱稱
                  </label>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {nickname.length}/{MAX_NICKNAME_LENGTH}
                  </span>
                </div>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="modal-auth-nickname"
                    type="text"
                    maxLength={MAX_NICKNAME_LENGTH}
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="例如：樂高小隊長 Bryan"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 focus:bg-white rounded-xl border-2 border-slate-300 focus:border-[#0055BF] focus:outline-none text-sm font-bold text-slate-900 transition"
                    disabled={isBusy}
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="modal-auth-email"
                className="block text-xs font-black text-slate-700 mb-1"
              >
                電子郵件 Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="modal-auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 focus:bg-white rounded-xl border-2 border-slate-300 focus:border-[#0055BF] focus:outline-none text-sm font-bold text-slate-900 transition"
                  disabled={isBusy}
                  required
                />
              </div>
            </div>

            {mode !== 'reset' && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label
                    htmlFor="modal-auth-password"
                    className="text-xs font-black text-slate-700"
                  >
                    密碼（至少 6 個字元）
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="text-[11px] font-bold text-[#0055BF] hover:underline"
                    >
                      忘記密碼？
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="modal-auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="請輸入密碼"
                    className="w-full pl-10 pr-11 py-2.5 bg-slate-50 focus:bg-white rounded-xl border-2 border-slate-300 focus:border-[#0055BF] focus:outline-none text-sm font-bold text-slate-900 transition"
                    disabled={isBusy}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="modal-auth-confirm"
                  className="block text-xs font-black text-slate-700 mb-1"
                >
                  確認密碼
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="modal-auth-confirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="請再次輸入相同密碼"
                    className="w-full pl-10 pr-11 py-2.5 bg-slate-50 focus:bg-white rounded-xl border-2 border-slate-300 focus:border-[#0055BF] focus:outline-none text-sm font-bold text-slate-900 transition"
                    disabled={isBusy}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700"
                    aria-label={showConfirmPassword ? '隱藏確認密碼' : '顯示確認密碼'}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              id="btn-modal-auth-submit"
              type="submit"
              disabled={isBusy}
              className={`w-full min-h-[48px] mt-2 py-3 rounded-2xl border-3 border-slate-900 font-black text-sm transition active:translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-60 ${
                mode === 'signup'
                  ? 'bg-[#00852B] hover:bg-[#009932] text-white shadow-[0_4px_0_0_#0f172a]'
                  : 'bg-[#0055BF] hover:bg-[#0066e3] text-white shadow-[0_4px_0_0_#0f172a]'
              }`}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === 'login' && (loading ? '登入中...' : '使用電子郵件登入')}
                {mode === 'signup' && (loading ? '建立帳號中...' : '完成註冊並同步進度')}
                {mode === 'reset' && (loading ? '寄送中...' : '寄送重設密碼信件')}
              </span>
            </button>
          </form>

          {/* Privacy Assurance */}
          <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#00852B] shrink-0" />
            <span>您的電子郵件僅用於登入驗證，絕不會公開於排行榜。</span>
          </div>
        </div>
      </div>
    </div>
  );
}
