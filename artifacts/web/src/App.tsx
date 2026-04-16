import React from 'react';

export default function App() {
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>이음</h1>
        <p style={styles.subtitle}>TRACING YOUR LIFE</p>
        <p style={styles.desc}>모바일 앱에서 러닝 아트를 시작하세요.</p>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F7FA',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: '48px 56px',
    textAlign: 'center',
    boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
  },
  title: {
    fontSize: 64,
    fontWeight: 900,
    color: '#111424',
    margin: 0,
    letterSpacing: -2,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: 700,
    color: '#94A3B8',
    letterSpacing: 4,
    marginTop: 4,
    marginBottom: 24,
  },
  desc: {
    fontSize: 16,
    color: '#64748B',
    margin: 0,
  },
};
