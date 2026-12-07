import { Download, Loader2, CheckCircle2, RefreshCw, AlertCircle } from 'lucide-react';

export interface UpdateStatus {
  currentVersion: string;
  launcherReady: boolean;
  available?: boolean;
  release?: { version: string; size: number; notes: string; publishedAt: string };
  state: { phase: string; message: string; progress?: number; version?: string; error?: string };
  error?: string;
}
export const UPDATE_ACTIVE = ['queued', 'downloading', 'verifying', 'installing', 'restarting', 'rolling-back'];

export function UpdateScreen({ info, error, disconnected, checking, onCheck, onInstall, vi }: {
  info: UpdateStatus | null; error: string | null; disconnected: boolean; checking: boolean;
  onCheck: () => void; onInstall: () => void; vi: boolean;
}) {
  const phase = info?.state.phase ?? 'idle';
  const busy = UPDATE_ACTIVE.includes(phase);
  const phases = [
    ['queued', vi ? 'Chuẩn bị' : 'Preparing'],
    ['downloading', vi ? 'Tải phiên bản mới' : 'Downloading'],
    ['verifying', vi ? 'Kiểm tra gói cài đặt' : 'Verifying package'],
    ['installing', vi ? 'Sao lưu và cài đặt thư viện' : 'Backing up and installing dependencies'],
    ['restarting', vi ? 'Khởi động lại Studio' : 'Restarting Studio'],
  ];
  const activeIndex = phases.findIndex(([key]) => key === phase);
  return <section className="mx-auto max-w-3xl space-y-6">
    <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <Download className="mb-4 h-9 w-9 text-violet-600" />
      <h1 className="text-2xl font-bold">{vi ? 'Cập nhật VDS Motion' : 'Update VDS Motion'}</h1>
      <p className="mt-2 text-sm text-slate-500">{vi ? 'Phiên bản hiện tại' : 'Current version'}: <strong>{info?.currentVersion ?? '…'}</strong></p>
      {info?.release && <div className="mt-5 rounded-2xl bg-violet-50 p-5 dark:bg-violet-950/40">
        <div className="font-semibold">{vi ? 'Phiên bản mới nhất' : 'Latest version'}: {info.release.version}</div>
        <div className="mt-1 text-xs text-slate-500">{(info.release.size / 1024 / 1024).toFixed(1)} MB</div>
        <p className="mt-3 whitespace-pre-wrap text-sm">{info.release.notes}</p>
      </div>}
      <p className="mt-5 text-sm text-slate-500">{vi ? 'Dự án, video, media và model giọng đọc của bạn được giữ lại. Studio sẽ tự khởi động lại khi cài xong.' : 'Your projects, videos, media and voice models are preserved. Studio restarts after installation.'}</p>
      {!info?.launcherReady && <p className="mt-3 text-sm text-amber-600">{vi ? 'Hãy mở app qua START.bat hoặc npm start để bật trình cập nhật.' : 'Open the app using START.bat or npm start to enable updates.'}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button disabled={busy || checking} onClick={onCheck} className="flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm disabled:opacity-50 dark:border-slate-700"><RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />{vi ? 'Kiểm tra phiên bản' : 'Check for updates'}</button>
        {info?.available && !busy && <button disabled={!info.launcherReady} onClick={onInstall} className="rounded-xl bg-violet-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{vi ? 'Thử cập nhật' : 'Install update'}</button>}
      </div>
      {!busy && info && !info.available && !error && phase === 'idle' && <p className="mt-5 text-sm text-emerald-600">{vi ? 'Bạn đang sử dụng phiên bản mới nhất.' : 'You are using the latest version.'}</p>}
    </div>
    {(busy || phase === 'completed' || phase === 'failed') && <div className="rounded-3xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900" aria-live="polite">
      <div className="flex items-center gap-2 font-semibold">{busy ? <Loader2 className="h-5 w-5 animate-spin text-violet-600" /> : phase === 'completed' ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <AlertCircle className="h-5 w-5 text-amber-500" />}{info?.state.message}</div>
      {phase === 'downloading' && <><progress className="mt-4 h-3 w-full accent-violet-600" max={100} value={info?.state.progress ?? 0} /><p className="mt-1 text-xs text-slate-500">{info?.state.progress ?? 0}%</p></>}
      <ol className="mt-5 space-y-3 text-sm">{phases.map(([key, label], index) => <li key={key} className={`flex gap-3 ${phase === 'completed' || index < activeIndex ? 'text-emerald-600' : index === activeIndex ? 'font-semibold text-violet-600' : 'text-slate-500'}`}><span>{phase === 'completed' || index < activeIndex ? '✓' : `${index + 1}.`}</span>{label}</li>)}</ol>
      {disconnected && <p className="mt-5 text-sm text-amber-600">{vi ? 'Studio đang tạm ngắt kết nối. Màn hình sẽ tự kết nối lại; vui lòng giữ cửa sổ khởi động mở.' : 'Studio is temporarily disconnected. This page reconnects automatically; keep the launcher window open.'}</p>}
      {phase === 'completed' && <button onClick={() => window.location.reload()} className="mt-5 rounded-xl bg-violet-700 px-4 py-2 text-sm text-white">{vi ? 'Mở phiên bản mới' : 'Open new version'}</button>}
    </div>}
    {(error || info?.state.error) && <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">{error || info?.state.error}</div>}
  </section>;
}
