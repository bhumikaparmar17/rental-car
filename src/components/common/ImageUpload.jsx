import { Upload } from 'lucide-react';

// Local UI-only preview; does not send or retain real personal documents.
export function ImageUpload({ label, previewUrl, onSelect }) {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSelect(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-xl border border-border-warm bg-surface p-3.5 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-navy">{label}</span>
        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-gold-dark hover:text-navy cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>Choose file (demo)</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>
      <div className="h-40 rounded-lg border border-dashed border-border-warm bg-ivory flex items-center justify-center overflow-hidden">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={label}
            className="w-full h-full object-contain p-1"
          />
        ) : (
          <span className="text-xs text-slate-muted">No image selected</span>
        )}
      </div>
    </div>
  );
}
