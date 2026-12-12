import { useState } from 'react';

export default function SafeImage({ src, alt, className = '', style = {} }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={className}
        role="img"
        aria-label={alt}
        style={{
          width: '100%',
          height: '100%',
          background:
            'linear-gradient(135deg, #101D38 0%, #1C325B 55%, #147D78 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#E5CA83',
          fontFamily: 'Manrope, sans-serif',
          fontSize: '13px',
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          padding: '16px',
          textAlign: 'center',
          ...style,
        }}
      >
        {alt || 'Kenchain Global Forces'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
