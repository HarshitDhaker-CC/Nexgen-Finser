export default function Loading() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #070f1e 0%, #0B1F3A 100%)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 48, height: 48, border: '3px solid rgba(200,167,93,0.2)', borderTop: '3px solid #C8A75D', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1.25rem' }} />
        <p style={{ color: 'rgba(255,255,255,0.5)', fontFamily: "'Work Sans', sans-serif", fontSize: '0.875rem', letterSpacing: '0.04em' }}>Loading Wealth Studio…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}
