import { useState } from 'react';
import apiClient from '../api/apiClient';

export default function LoginPage({ onLogin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!username.trim()) { setError('Username tidak boleh kosong.'); return; }
        setLoading(true);
        setError('');

        try {
            const res = await apiClient.post('/auth/login', { username, password });
            const { token, role } = res.data;
            const userData = { username, role, token };
            localStorage.setItem('sipena_token', token);
            localStorage.setItem('sipena_user', JSON.stringify(userData));
            onLogin(userData);
        } catch (err) {
            setError(err.response?.data?.message || 'Login gagal. Periksa koneksi ke server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.wrapper}>
            {/* Animated Background Orbs */}
            <div style={styles.orb1} />
            <div style={styles.orb2} />
            <div style={styles.orb3} />

            <div style={styles.card} className="glass-card fade-in-up">
                {/* Logo / Header */}
                <div style={styles.header}>
                    <div style={styles.logoRing}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2L2 7l10 5 10-5-10-5z" />
                            <path d="M2 17l10 5 10-5" />
                            <path d="M2 12l10 5 10-5" />
                        </svg>
                    </div>
                    <div>
                        <h1 style={styles.title}>SIPENA SABAH</h1>
                        <p style={styles.subtitle}>Sistem Perlindungan Anak Sabah</p>
                    </div>
                </div>

                <div style={styles.divider} />

                {/* Form */}
                <form onSubmit={handleSubmit} style={styles.form}>
                    <div className="input-group">
                        <label>Username</label>
                        <input
                            id="username-input"
                            className="input"
                            type="text"
                            placeholder="Masukkan username..."
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            autoComplete="username"
                            autoFocus
                        />
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <input
                            id="password-input"
                            className="input"
                            type="password"
                            placeholder="Masukkan password..."
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="current-password"
                        />
                    </div>

                    {error && (
                        <div style={styles.errorBox}>
                            <span>⚠️ {error}</span>
                        </div>
                    )}

                    <button
                        id="login-btn"
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '13px', fontSize: '15px', marginTop: '4px' }}
                        disabled={loading}
                    >
                        {loading ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span style={styles.spinner} />
                                Masuk...
                            </span>
                        ) : 'Masuk ke Sistem'}
                    </button>
                </form>

                {/* Credential Hint */}
                <div style={styles.hintBox}>
                    <p style={styles.hintTitle}>🔑 Akun Demo</p>
                    <div style={styles.hintRow}>
                        <span style={styles.hintBadge('#8b5cf6')}>Admin</span>
                        <code style={styles.hintCode}>username: admin · password: (kosong)</code>
                    </div>
                    <div style={styles.hintRow}>
                        <span style={styles.hintBadge('#475569')}>Guest</span>
                        <code style={styles.hintCode}>username: (apapun) · password: (kosong)</code>
                    </div>
                </div>

                <p style={styles.hint}>
                    © 2026 KPPPA · SIPENA SABAH v2.0
                </p>
            </div>
        </div>
    );
}

const styles = {
    wrapper: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0a0f1e 0%, #0f1729 50%, #0a0f1e 100%)',
        position: 'relative',
        overflow: 'hidden',
        padding: '24px',
    },
    orb1: {
        position: 'absolute', top: '-10%', left: '-5%',
        width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
    },
    orb2: {
        position: 'absolute', bottom: '-10%', right: '-5%',
        width: 600, height: 600, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139,92,246,0.10) 0%, transparent 70%)',
        pointerEvents: 'none',
    },
    orb3: {
        position: 'absolute', top: '40%', left: '40%',
        width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
    },
    card: {
        width: '100%',
        maxWidth: 420,
        padding: '40px',
        position: 'relative',
        zIndex: 1,
    },
    header: {
        display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28,
    },
    logoRing: {
        width: 56, height: 56, borderRadius: 14,
        background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))',
        border: '1px solid rgba(59,130,246,0.3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#60a5fa', flexShrink: 0,
    },
    title: {
        fontSize: 20, fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.02em', lineHeight: 1.2,
    },
    subtitle: {
        fontSize: 12, color: '#64748b', marginTop: 3, fontWeight: 400,
    },
    divider: {
        height: 1, background: 'rgba(255,255,255,0.06)', marginBottom: 28,
    },
    form: {
        display: 'flex', flexDirection: 'column', gap: 18,
    },
    errorBox: {
        padding: '10px 14px',
        background: 'rgba(239,68,68,0.12)',
        border: '1px solid rgba(239,68,68,0.25)',
        borderRadius: 8, fontSize: 13, color: '#fca5a5',
    },
    spinner: {
        display: 'inline-block', width: 14, height: 14,
        borderRadius: '50%', border: '2px solid rgba(255,255,255,0.2)',
        borderTopColor: '#fff', animation: 'spin 0.7s linear infinite',
    },
    hint: {
        textAlign: 'center', marginTop: 24, fontSize: 11, color: '#334155',
    },
    hintBox: {
        marginTop: 20, padding: '12px 14px',
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: 10,
    },
    hintTitle: {
        fontSize: 11, fontWeight: 700, color: '#475569',
        letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8,
    },
    hintRow: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 },
    hintBadge: (color) => ({
        fontSize: 10, fontWeight: 700, padding: '2px 7px',
        borderRadius: 999, background: `${color}22`, color, border: `1px solid ${color}44`,
        flexShrink: 0,
    }),
    hintCode: {
        fontSize: 10, color: '#475569', fontFamily: 'monospace',
        background: 'rgba(255,255,255,0.04)', padding: '2px 6px', borderRadius: 4,
    },
};
