import { useEffect, useState } from 'react';
import { REFERENCE_LIMITS } from '../../shared/reference-images';

export function ReferenceImageInput({ files, onChange, disabled, vi }: {
  files: File[]; onChange: (files: File[]) => void; disabled: boolean; vi: boolean;
}) {
  const [previews, setPreviews] = useState<{ name: string; src: string }[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const result: { name: string; src: string }[] = [];
      for (const file of files) {
        try {
          const bitmap = await createImageBitmap(file, { resizeWidth: 240, resizeQuality: 'low' });
          const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
          canvas.getContext('2d')?.drawImage(bitmap, 0, 0); bitmap.close();
          result.push({ name: file.name, src: canvas.toDataURL('image/jpeg', .75) });
        } catch { result.push({ name: file.name, src: '' }); }
        if (cancelled) return;
      }
      setPreviews(result);
    })();
    return () => { cancelled = true; };
  }, [files]);
  return <div>
    <label htmlFor="reference-images" className="mb-2 block text-sm font-semibold text-slate-900 dark:text-slate-100">{vi ? 'Ảnh tham chiếu (tùy chọn)' : 'Reference images (optional)'}</label>
    <p className="mb-3 text-xs text-slate-500">{vi ? 'Ảnh nhân vật, chủ thể, bối cảnh hoặc phong cách để Agent tham khảo. Tối đa 8 ảnh PNG/JPEG/WebP, 10 MB/ảnh, tổng 40 MB.' : 'Character, subject, setting or style references for your Agent. Up to 8 PNG/JPEG/WebP images, 10 MB each, 40 MB total.'}</p>
    <input id="reference-images" type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={disabled} className="block w-full rounded-xl border border-dashed border-slate-300 p-3 text-sm dark:border-slate-700" onChange={event => {
      const selected = [...files, ...Array.from(event.target.files ?? [])]; event.target.value = '';
      if (selected.some(file => !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))) { setError(vi ? 'Chỉ chọn PNG, JPEG hoặc WebP.' : 'Select PNG, JPEG or WebP files.'); return; }
      if (selected.length > REFERENCE_LIMITS.count || selected.some(file => file.size > REFERENCE_LIMITS.fileBytes) || selected.reduce((total, file) => total + file.size, 0) > REFERENCE_LIMITS.totalBytes) {
        setError(vi ? 'Tối đa 8 ảnh, 10 MB/ảnh và tổng 40 MB.' : 'Maximum 8 images, 10 MB each and 40 MB total.'); return;
      }
      setError(''); onChange(selected);
    }} />
    {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{files.map((file, index) => <figure key={`${index}-${file.name}`} className="overflow-hidden rounded-xl border border-slate-200 p-2 dark:border-slate-700">
      {previews[index]?.name === file.name && previews[index]?.src ? <img src={previews[index].src} alt={file.name} className="h-24 w-full rounded-lg object-contain" /> : <div className="flex h-24 items-center justify-center text-xs text-slate-500">{vi ? 'Ảnh tham chiếu' : 'Reference image'}</div>}
      <figcaption className="mt-1 truncate text-xs" title={file.name}>{file.name}</figcaption>
      <button type="button" disabled={disabled} aria-label={`${vi ? 'Bỏ ảnh' : 'Remove image'} ${file.name}`} onClick={() => { onChange(files.filter((_, i) => i !== index)); setError(''); }} className="mt-1 text-xs text-rose-600">{vi ? 'Bỏ ảnh' : 'Remove'}</button>
    </figure>)}</div>
  </div>;
}
