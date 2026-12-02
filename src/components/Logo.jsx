import { Sparkles } from 'lucide-react';

const sizes = {
  small: { icon: 18, iconBox: 30, text: '16px', gap: 6 },
  default: { icon: 26, iconBox: 40, text: '22px', gap: 8 },
  large: { icon: 34, iconBox: 50, text: '28px', gap: 10 },
};

export default function Logo({ size = 'default', showText = true }) {
  const s = sizes[size] || sizes.default;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: `${s.gap}px` }}>
      <div style={{
        width: `${s.iconBox}px`,
        height: `${s.iconBox}px`,
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #d946ef)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 4px 15px rgba(99,102,241,0.35)',
      }}>
        <Sparkles size={s.icon} color="#fff" strokeWidth={2.5} />
      </div>
      {showText && (
        <span style={{
          fontSize: s.text,
          fontWeight: 800,
          background: 'linear-gradient(135deg, #6366f1, #a855f7, #d946ef)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          letterSpacing: '-0.5px',
          fontFamily: 'Outfit, sans-serif',
          lineHeight: 1,
        }}>KhoiVidev</span>
      )}
    </div>
  );
}
