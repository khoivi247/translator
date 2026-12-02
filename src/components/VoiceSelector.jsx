import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { ChevronDown, Play, Star } from 'lucide-react';

export default function VoiceSelector({ voices = [], value, onChange, isVi }) {
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selected = voices.find(v => v.id === value);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (voice) => {
    onChange?.(voice.id);
    setOpen(false);
  };

  const handlePreview = (e, voice) => {
    e.stopPropagation();
    // voice preview - placeholder
  };

  const styles = {
    container: { position: 'relative', width: '100%' },
    trigger: {
      width: '100%',
      padding: '10px 14px',
      borderRadius: '10px',
      border: `1px solid ${isDark ? '#2d2d3d' : '#d1d5db'}`,
      background: isDark ? '#12121a' : '#ffffff',
      color: isDark ? '#e2e8f0' : '#1e293b',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      cursor: 'pointer',
      transition: 'border-color 0.2s',
    },
    triggerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      overflow: 'hidden',
    },
    flag: {
      width: 20,
      height: 14,
      borderRadius: 3,
      objectFit: 'cover',
      flexShrink: 0,
    },
    placeholder: {
      color: isDark ? '#64748b' : '#94a3b8',
    },
    chevron: {
      color: isDark ? '#64748b' : '#94a3b8',
      flexShrink: 0,
      transition: 'transform 0.2s',
    },
    dropdown: {
      position: 'absolute',
      top: 'calc(100% + 4px)',
      left: 0,
      right: 0,
      borderRadius: '10px',
      border: `1px solid ${isDark ? '#2d2d3d' : '#e5e7eb'}`,
      background: isDark ? '#1a1a2e' : '#ffffff',
      boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
      zIndex: 50,
      maxHeight: 280,
      overflow: 'auto',
    },
    listItem: {
      padding: '10px 14px',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      cursor: 'pointer',
      transition: 'background 0.15s',
      borderBottom: `1px solid ${isDark ? '#252535' : '#f1f5f9'}`,
    },
    voiceName: {
      flex: 1,
      fontSize: '14px',
      fontWeight: 500,
      color: isDark ? '#e2e8f0' : '#1e293b',
    },
    previewBtn: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: isDark ? '#64748b' : '#94a3b8',
      padding: 4,
      borderRadius: 6,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    starIcon: {
      color: '#f59e0b',
      fill: '#f59e0b',
    },
    starIconOff: {
      color: isDark ? '#2d2d3d' : '#d1d5db',
    },
    scrollbar: {},
  };

  // Scrollbar styles via pseudo - using inline style for webkit
  const scrollbarStyle = `
    .voice-dropdown::-webkit-scrollbar { width: 4px; }
    .voice-dropdown::-webkit-scrollbar-track { background: transparent; }
    .voice-dropdown::-webkit-scrollbar-thumb { background: ${isDark ? '#2d2d3d' : '#d1d5db'}; border-radius: 4px; }
  `;

  return (
    <div ref={containerRef} style={styles.container}>
      <style>{scrollbarStyle}</style>
      <div style={styles.trigger} onClick={() => setOpen(!open)}>
        <div style={styles.triggerLeft}>
          {selected ? (
            <>
              <span style={{ fontWeight: 500 }}>{selected.name}</span>
              {selected.favorite && <Star size={12} style={styles.starIcon} />}
            </>
          ) : (
            <span style={styles.placeholder}>{t('voice.selectVoice')}</span>
          )}
        </div>
        <ChevronDown size={16} style={{ ...styles.chevron, transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }} />
      </div>
      {open && (
        <div className="voice-dropdown" style={styles.dropdown}>
          {voices.length === 0 ? (
            <div style={{ padding: '16px 14px', color: isDark ? '#64748b' : '#94a3b8', fontSize: '13px', textAlign: 'center' }}>
              {t('voice.noVoices')}
            </div>
          ) : (
            voices.map((voice) => (
              <div
                key={voice.id}
                style={{
                  ...styles.listItem,
                  background: voice.id === value ? (isDark ? 'rgba(99,102,241,0.1)' : 'rgba(99,102,241,0.06)') : 'transparent',
                }}
                onClick={() => handleSelect(voice)}
              >
                {voice.flag && (
                  <img src={voice.flag} alt="" style={styles.flag} />
                )}
                <span style={styles.voiceName}>{voice.name}</span>
                {voice.favorite && <Star size={12} style={styles.starIcon} />}
                <button style={styles.previewBtn} onClick={(e) => handlePreview(e, voice)} title={t('voice.preview')}>
                  <Play size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
