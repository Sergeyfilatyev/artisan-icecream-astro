import React, { useState, useRef } from 'react';

interface Props {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  quickPresets?: { label: string; url: string }[];
}

export default function ImageUploader({
  value,
  onChange,
  label = 'Image / Media',
  quickPresets = [],
}: Props) {
  const [uploading, setUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file) return;

    // Check size (max 15MB)
    if (file.size > 15 * 1024 * 1024) {
      setError('File is too large (max 15MB)');
      return;
    }

    setError(null);
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        onChange(data.url);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (e: any) {
      setError(e.message || 'Upload error');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
        {label}
      </label>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/mp4"
        style={{ display: 'none' }}
        onChange={e => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
      />

      {/* Drag & Drop / Preview Box */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: isDragOver ? '2px dashed var(--accent-gold)' : '1px dashed var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          background: isDragOver ? 'rgba(245, 158, 11, 0.08)' : 'rgba(255, 255, 255, 0.02)',
          padding: '16px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          transition: 'all var(--transition-fast)',
        }}
      >
        {value ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', width: '100%' }}>
            <img
              src={value}
              alt="Preview"
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '8px',
                objectFit: 'cover',
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid var(--border-subtle)',
              }}
              onError={e => {
                // If broken link, show placeholder
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff', wordBreak: 'break-all' }}>
                {value.startsWith('/api/media/') ? '☁️ Cloudflare R2 Upload' : value}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                Click or drag another file to replace
              </div>
            </div>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                onChange('');
              }}
              style={{
                background: 'rgba(244,63,94,0.1)',
                border: '1px solid rgba(244,63,94,0.2)',
                color: '#fb7185',
                borderRadius: 'var(--radius-full)',
                padding: '4px 10px',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              Clear
            </button>
          </div>
        ) : (
          <div style={{ textAlign: 'center', width: '100%', padding: '12px 0' }}>
            <div style={{ fontSize: '28px', marginBottom: '6px' }}>☁️</div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff' }}>
              {uploading ? 'Uploading to Cloudflare R2...' : 'Click to Upload from Device or Drag & Drop'}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
              JPG, PNG, WebP, SVG, MP4 up to 15MB (Stored in Cloudflare R2)
            </div>
          </div>
        )}
      </div>

      {error && (
        <div style={{ fontSize: '12px', color: '#fb7185' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Manual URL fallback input */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="text"
          className="input-control"
          placeholder="Or paste direct image URL (https://...)"
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{ fontSize: '12px', padding: '6px 12px' }}
        />
      </div>

      {/* Quick Presets */}
      {quickPresets.length > 0 && (
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', marginTop: '2px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Quick assets:</span>
          {quickPresets.map(preset => (
            <button
              key={preset.url}
              type="button"
              onClick={() => onChange(preset.url)}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '4px',
                padding: '2px 8px',
                fontSize: '11px',
                color: value === preset.url ? 'var(--accent-gold)' : 'var(--text-secondary)',
                borderColor: value === preset.url ? 'var(--accent-gold)' : 'var(--border-subtle)',
                cursor: 'pointer',
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
