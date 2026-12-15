import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

// Picks one image file and previews it. The parent uploads the file when the form is saved.
export function ImageUpload({ label, previewUrl, onSelect, readOnly = false }) {
  const [localUrl, setLocalUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => () => localUrl && URL.revokeObjectURL(localUrl), [localUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!TYPES.includes(file.type) || file.size > MAX_BYTES) {
      setError('Choose a JPG, PNG or WEBP image of 5 MB or less.');
      return;
    }
    setError('');
    setLocalUrl(URL.createObjectURL(file));
    onSelect(file);
  };

  const shown = localUrl || previewUrl;

  return (
    <div className="rounded-xl border border-border-warm bg-surface p-3.5 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-navy">{label}</span>
        {!readOnly && (
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-dark hover:text-navy cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Choose file</span>
            <input
              type="file"
              accept={TYPES.join(',')}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>
      <div className="h-40 rounded-lg border border-dashed border-border-warm bg-ivory flex items-center justify-center overflow-hidden">
        {shown ? (
          <img src={shown} alt={label} className="w-full h-full object-contain p-1" />
        ) : (
          <span className="text-xs text-slate-muted">No image selected</span>
        )}
      </div>
      {error && <p className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
