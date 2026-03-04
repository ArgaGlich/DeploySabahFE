import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';

const PILLAR_META = {
    1: { icon: '🪪', color: '#3b82f6', title: 'Identitas & Status Sipil', desc: 'Registrasi kelahiran & kewarganegaraan' },
    2: { icon: '📚', color: '#8b5cf6', title: 'Akses PAUD & Pendidikan', desc: 'Partisipasi PAUD & transisi ke SD' },
    3: { icon: '🏥', color: '#06b6d4', title: 'Kesehatan & Nutrisi', desc: 'Imunisasi & status gizi anak' },
    4: { icon: '🛡️', color: '#f59e0b', title: 'Perlindungan & Risiko Sosial', desc: 'Risiko pekerja anak & eksploitasi' },
    5: { icon: '🏛️', color: '#22c55e', title: 'Koordinasi Tata Kelola', desc: 'Monitoring kasus & integrasi data' },
};

export default function DashboardPage({ user, allStats }) {
    const [pillars, setPillars] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const total = (allStats?.red ?? 0) + (allStats?.yellow ?? 0) + (allStats?.green ?? 0);

    useEffect(() => {
        apiClient.get('/api/stats/pillars')
            .then(res => setPillars(res.data.pillars))
            .catch(err => setError(err.response?.data?.message || 'Gagal memuat data pilar.'))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div style={styles.wrapper}>
            {/* Summary Row */}
            <div style={styles.summaryRow}>
                {[
                    { label: 'Total Anak Terdata', value: total, color: '#3b82f6', icon: '👦' },
                    { label: 'Risiko Tinggi', value: allStats?.red ?? 0, color: '#ef4444', icon: '🔴' },
                    { label: 'Risiko Sedang', value: allStats?.yellow ?? 0, color: '#f59e0b', icon: '🟡' },
                    { label: 'Status Aman', value: allStats?.green ?? 0, color: '#22c55e', icon: '🟢' },
                ].map(s => (
                    <div key={s.label} className="glass-card" style={styles.summCard}>
                        <span style={styles.summIcon}>{s.icon}</span>
                        <div>
                            <p style={{ ...styles.summValue, color: s.color }}>{s.value}</p>
                            <p style={styles.summLabel}>{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Loading / Error */}
            {loading && (
                <div style={styles.center}>
                    <div style={styles.spinner} />
                    <p style={{ color: '#64748b', marginTop: 12, fontSize: 13 }}>Memuat data pilar dari Google Sheets...</p>
                </div>
            )}

            {error && !loading && (
                <div style={styles.errorBox}>{error}</div>
            )}

            {/* 5 Pillars Grid */}
            {!loading && !error && pillars && (
                <div style={styles.pillarsGrid}>
                    {Object.entries(PILLAR_META).map(([id, meta]) => {
                        const indicators = pillars[parseInt(id)] || [];
                        // Inject live CVI risk high count into Pilar 4
                        const displayIndicators = parseInt(id) === 4
                            ? [{ key: 'cvi_tinggi', value: allStats?.red ?? 0, label: 'Risiko Tinggi (CVI)', unit: 'anak', bar: false, danger: true }, ...indicators]
                            : indicators;

                        return (
                            <div key={id} className="glass-card" style={styles.pillarCard}>
                                <div style={styles.pillarHeader}>
                                    <span style={{ fontSize: 22 }}>{meta.icon}</span>
                                    <div>
                                        <p style={styles.pillarTitle}>
                                            <span style={{ color: meta.color }}>Pilar {id}</span> · {meta.title}
                                        </p>
                                        <p style={styles.pillarDesc}>{meta.desc}</p>
                                    </div>
                                </div>
                                <div style={styles.indicatorList}>
                                    {displayIndicators.map(ind => (
                                        <div key={ind.key} style={styles.indicator}>
                                            <div style={styles.indicatorTop}>
                                                <span style={{ fontSize: 12, color: ind.danger ? '#fca5a5' : '#94a3b8' }}>{ind.label}</span>
                                                <span style={{ fontSize: 14, fontWeight: 700, color: ind.danger ? '#ef4444' : meta.color }}>
                                                    {ind.value}<span style={{ fontSize: 10, marginLeft: 2, color: '#64748b' }}>{ind.unit}</span>
                                                </span>
                                            </div>
                                            {ind.bar && (
                                                <div style={styles.barTrack}>
                                                    <div style={{
                                                        ...styles.barFill,
                                                        width: `${Math.min(ind.value, 100)}%`,
                                                        background: ind.danger
                                                            ? 'linear-gradient(90deg,#ef4444,#f97316)'
                                                            : `linear-gradient(90deg,${meta.color},${meta.color}aa)`,
                                                    }} />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                    {displayIndicators.length === 0 && (
                                        <p style={{ fontSize: 12, color: '#475569' }}>Tidak ada indikator.</p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            <p style={styles.footer}>
                Data per {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} ·
                Sumber: Google Sheets (tab Stats) ·
                {user?.role === 'Admin' ? ' 🔑 Admin Mode' : ' 👤 Guest Mode'}
            </p>

            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        </div>
    );
}

const styles = {
    wrapper: { flex: 1, overflowY: 'auto', padding: '10px 12px 16px', display: 'flex', flexDirection: 'column', gap: 12 },
    summaryRow: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 },
    summCard: { padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 },
    summIcon: { fontSize: 24 },
    summValue: { fontSize: 28, fontWeight: 900, lineHeight: 1 },
    summLabel: { fontSize: 11, color: '#64748b', marginTop: 2 },
    pillarsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 },
    pillarCard: { padding: '16px' },
    pillarHeader: { display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 14 },
    pillarTitle: { fontSize: 13, fontWeight: 700, color: '#f1f5f9', lineHeight: 1.3 },
    pillarDesc: { fontSize: 11, color: '#475569', marginTop: 2 },
    indicatorList: { display: 'flex', flexDirection: 'column', gap: 10 },
    indicator: { display: 'flex', flexDirection: 'column', gap: 4 },
    indicatorTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    barTrack: { height: 5, background: 'rgba(255,255,255,0.06)', borderRadius: 999, overflow: 'hidden' },
    barFill: { height: '100%', borderRadius: 999, transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)' },
    center: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1 },
    spinner: { width: 32, height: 32, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite' },
    errorBox: { padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, fontSize: 13, color: '#fca5a5' },
    footer: { textAlign: 'center', fontSize: 11, color: '#334155', paddingTop: 4 },
};

