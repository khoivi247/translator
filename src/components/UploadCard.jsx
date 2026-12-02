import { useState, useRef, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { Upload, File, X, CheckCircle2 } from 'lucide-react';

export default function UploadCard({ onFileSelect, accept, maxSize, label }) {
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const validateFile = (f) => {
    if (maxSize && f.size > maxSize) {
      alert(t('upload.fileTooLarge', { max: formatSize(maxSize) }));
      return false;
    }
    return true;
  };

  const handleFile = useCallback((f) => {
    if (!f) return;
    if (!validateFile(f)) return;
    setFile(f);
    onFileSelect?.(f);
  }, [maxSize, onFileSelect, t]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  }, [handleFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleInputChange = (e) => {
    const f = e.target.files[0];
    handleFile(f);
    e.target.value = '';
  };

  const removeFile = () => {
    setFile(null);
    onFileSelect?.(null);
  };

  const styles = {
    container: {
      width: '100%',
    },
    dropzone: {
      border: `2px dashed ${dragOver ? '#6366f1' : isDark ? '#2d2d3d' : '#d1d5db'}`,
      borderRadius: '16px',
      padding: '40px 24px',
      textAlign: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s',
      background: dragOver
        ? (isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.05)')
        : (isDark ? '#12121a' : '#fafbfc'),
      '&:hover': {
        borderColor: '#6366f1',
        background: isDark ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.04)',
      },
    },
    iconWrap: {
      width: 56,
      height: 56,
      borderRadius: '14px',
      background: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 16px',
    },
    title: {
      color: isDark ? '#e2e8f0' : '#1e293b',
      fontSize: '16px',
      fontWeight: 600,
      marginBottom: 8,
    },
    subtitle: {
      color: isDark ? '#94a3b8' : '#64748b',
      fontSize: '13px',
      lineHeight: 1.5,
    },
    browseBtn: {
      display: 'inline-block',
      marginTop: 16,
      padding: '8px 24px',
      borderRadius: '10px',
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      color: '#fff',
      fontSize: '14px',
      fontWeight: 600,
      border: 'none',
      cursor: 'pointer',
      transition: 'opacity 0.2s',
    },
    fileCard: {
      marginTop: 16,
      padding: '14px 18px',
      borderRadius: '12px',
      background: isDark ? '#1a1a2e' : '#f1f5f9',
      display: 'flex',
      alignItems: 'center',
      gap: 12,
    },
    fileIcon: {
      width: 40,
      height: 40,
      borderRadius: 10,
      background: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    fileInfo: { flex: 1, minWidth: 0 },
    fileName: {
      color: isDark ? '#e2e8f0' : '#1e293b',
      fontSize: '14px',
      fontWeight: 600,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    fileSize: {
      color: isDark ? '#94a3b8' : '#64748b',
      fontSize: '12px',
      marginTop: 2,
    },
    checkIcon: { color: '#22c55e' },
    removeBtn: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: isDark ? '#64748b' : '#94a3b8',
      padding: 4,
      borderRadius: 6,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    hiddenInput: { display: 'none' },
  };

  return (
    <div style={styles.container}>
      {label && (
        <p style={{
          color: isDark ? '#cbd5e1' : '#334155',
          fontSize: '14px',
          fontWeight: 600,
          marginBottom: 8,
        }}>{label}</p>
      )}
      {!file ? (
        <div
          style={styles.dropzone}
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div style={styles.iconWrap}>
            <Upload size={24} color="#6366f1" />
          </div>
          <div style={styles.title}>{t('upload.dropTitle')}</div>
          <div style={styles.subtitle}>
            {t('upload.dropSubtitle')}
            {maxSize && <span> &mdash; {t('upload.maxSize', { size: formatSize(maxSize) })}</span>}
          </div>
          <button
            style={styles.browseBtn}
            onClick={(e) => { e.stopPropagation(); handleClick(); }}
          >
            {t('upload.browse')}
          </button>
        </div>
      ) : (
        <div style={styles.fileCard}>
          <div style={styles.fileIcon}>
            <File size={20} color="#6366f1" />
          </div>
          <div style={styles.fileInfo}>
            <div style={styles.fileName}>{file.name}</div>
            <div style={styles.fileSize}>{formatSize(file.size)}</div>
          </div>
          <CheckCircle2 size={18} style={styles.checkIcon} />
          <button style={styles.removeBtn} onClick={removeFile} title={t('upload.remove')}>
            <X size={16} />
          </button>
        </div>
      )}
      <input ref={inputRef} type="file" accept={accept} onChange={handleInputChange} style={styles.hiddenInput} />
    </div>
  );
}
