import { useState, useEffect, useCallback } from 'react';
import MapView from '../components/MapView';
import RiskLegend from '../components/RiskLegend';
import AdminPanel from '../components/AdminPanel';
import ChildListPanel from '../components/ChildListPanel';
import DashboardPage from './DashboardPage';
import apiClient from '../api/apiClient';

const MOBILE_BP = 768;

export default function MapPage({ user, onLogout }) {
    const [isMobile, setIsMobile] = useState(window.innerWidth < MOBILE_BP);
    const [activeTab, setActiveTab] = useState('map');
    const [sheetOpen, setSheetOpen] = useState(false);    // mobile bottom sheet
    const [zones, setZones] = useState(null);
    const [geojson, setGeojson] = useState(null);
    const [selectedZone, setSelectedZone] = useState(null);
    const [zoneChildren, setZoneChildren] = useState([]);
    const [highlightedId, setHighlightedId] = useState(null);
    const [allStats, setAllStats] = useState({ red: 0, yellow: 0, green: 0 });
    const [zoneStats, setZoneStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        const onResize = () => setIsMobile(window.innerWidth < MOBILE_BP);
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    const fetchZones = useCallback(async () => {
        setLoading(true); setError('');
        try {
            const [zonesRes, mapRes] = await Promise.all([
                apiClient.get('/api/geojson/zones'),
                apiClient.get('/api/geojson/map'),
            ]);
            setZones(zonesRes.data);
            setGeojson(mapRes.data);
            const stats = { red: 0, yellow: 0, green: 0 };
            mapRes.data.features?.forEach(f => {
                const r = f.properties.riskCategory;
                if (r === 'Red') stats.red++;
                else if (r === 'Yellow') stats.yellow++;
                else stats.green++;
            });
            setAllStats(stats);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal memuat data.');
        } finally { setLoading(false); }
    }, [refreshKey]);

    useEffect(() => { fetchZones(); }, [fetchZones]);

    const handleZoneClick = (districtName) => {
        setSelectedZone(districtName);
        setHighlightedId(null);
        if (!geojson) return;
        const kids = geojson.features
            .filter(f => f.properties.district === districtName)
            .map(f => f.properties);
        setZoneChildren(kids);
        const s = { red: 0, yellow: 0, green: 0 };
        kids.forEach(k => {
            if (k.riskCategory === 'Red') s.red++;
            else if (k.riskCategory === 'Yellow') s.yellow++;
            else s.green++;
        });
        setZoneStats(s);
        if (isMobile) setSheetOpen(true); // auto-open sheet on mobile when zone clicked
    };

    const handleBackToZones = () => {
        setSelectedZone(null); setZoneChildren([]); setZoneStats(null); setHighlightedId(null);
        if (isMobile) setSheetOpen(false);
    };

    const currentStats = zoneStats || allStats;
    const total = allStats.red + allStats.yellow + allStats.green;

    // ─── MOBILE LAYOUT ────────────────────────────────────────────────────────
    if (isMobile) {
        return (
            <div style={m.shell}>
                {/* Top Bar */}
                <header style={m.topBar}>
                    <div style={m.topBarLeft}>
                        <div style={m.logoMini}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                            </svg>
                        </div>
                        <div>
                            <span style={m.topBarTitle}>SIPENA SABAH</span>
                            <span style={m.topBarSub}>Perlindungan Anak · Sabah</span>
                        </div>
                    </div>
                    <div style={m.topBarRight}>
                        <span className={`badge badge-${user.role === 'Admin' ? 'admin' : 'guest'}`} style={{ fontSize: 10 }}>{user.role}</span>
                        <button style={m.iconBtn} onClick={() => setRefreshKey(k => k + 1)} title="Refresh">↻</button>
                        <button className="btn btn-danger" style={{ padding: '5px 10px', fontSize: 11 }} onClick={onLogout}>Keluar</button>
                    </div>
                </header>

                {/* Map / Dashboard Content */}
                {activeTab === 'dashboard' ? (
                    <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 70 }}>
                        <DashboardPage user={user} allStats={allStats} />
                    </div>
                ) : (
                    <div style={{ flex: 1, position: 'relative' }}>
                        {/* Map fills screen */}
                        {loading && (
                            <div style={m.overlay}>
                                <div style={m.loadingBox}>
                                    <div style={m.spinner} />
                                    <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 12 }}>Memuat peta...</p>
                                </div>
                            </div>
                        )}
                        {error && !loading && (
                            <div style={m.overlay}>
                                <div style={m.loadingBox}>
                                    <p style={{ fontSize: 24, marginBottom: 8 }}>⚠️</p>
                                    <p style={{ color: '#fca5a5', fontSize: 12, textAlign: 'center' }}>{error}</p>
                                    <button className="btn btn-primary" style={{ marginTop: 12, fontSize: 12 }} onClick={() => setRefreshKey(k => k + 1)}>Coba Lagi</button>
                                </div>
                            </div>
                        )}
                        {!loading && !error && (
                            <MapView zones={zones} geojson={geojson} selectedZone={selectedZone}
                                highlightedId={highlightedId} onZoneClick={handleZoneClick} onStatsChange={setAllStats} />
                        )}

                        {/* Floating stat pills */}
                        {!loading && !error && (
                            <div style={m.statPills}>
                                <span style={m.pill('#ef4444')}>🔴 {allStats.red}</span>
                                <span style={m.pill('#f59e0b')}>🟡 {allStats.yellow}</span>
                                <span style={m.pill('#22c55e')}>🟢 {allStats.green}</span>
                                <span style={{ ...m.pill('#475569'), fontSize: 10 }}>Total {total}</span>
                            </div>
                        )}

                        {/* Floating legend toggle button */}
                        <button style={m.sheetToggleBtn} onClick={() => setSheetOpen(o => !o)}>
                            {sheetOpen ? '✕ Tutup' : (selectedZone ? `📍 ${selectedZone}` : '📋 Legenda')}
                        </button>

                        {/* Bottom Sheet */}
                        <div style={{ ...m.bottomSheet, transform: sheetOpen ? 'translateY(0)' : 'translateY(100%)' }}>
                            <div style={m.sheetHandle} onClick={() => setSheetOpen(o => !o)} />

                            {/* Sheet header */}
                            <div style={m.sheetHeader}>
                                {selectedZone ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <button onClick={handleBackToZones} style={m.backBtn}>← Kembali</button>
                                        <span style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9' }}>📍 {selectedZone}</span>
                                    </div>
                                ) : (
                                    <span style={{ fontSize: 13, fontWeight: 700, color: '#f1f5f9' }}>LEGENDA RISIKO</span>
                                )}
                            </div>

                            <div style={m.sheetBody}>
                                <RiskLegend stats={currentStats} />
                                {selectedZone && (
                                    <ChildListPanel
                                        children={zoneChildren}
                                        highlightedId={highlightedId}
                                        isGuest={user.role === 'Guest'}
                                        onSelectChild={(id) => setHighlightedId(id)}
                                    />
                                )}
                                {user.role === 'Admin' && !selectedZone && (
                                    <AdminPanel onWeightsUpdated={() => setRefreshKey(k => k + 1)} />
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Bottom Tab Bar */}
                <nav style={m.bottomNav}>
                    {[
                        { id: 'map', icon: '🗺️', label: 'Peta' },
                        { id: 'dashboard', icon: '📊', label: 'Dashboard' },
                    ].map(tab => (
                        <button key={tab.id} onClick={() => { setActiveTab(tab.id); setSheetOpen(false); }}
                            style={{ ...m.navBtn, ...(activeTab === tab.id ? m.navBtnActive : {}) }}>
                            <span style={{ fontSize: 20 }}>{tab.icon}</span>
                            <span style={{ fontSize: 10, fontWeight: 600 }}>{tab.label}</span>
                        </button>
                    ))}
                </nav>

                <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
            </div>
        );
    }

    // ─── DESKTOP LAYOUT ───────────────────────────────────────────────────────
    return (
        <div style={styles.shell}>
            <header style={styles.header} className="glass-card">
                <div style={styles.headerLeft}>
                    <div style={styles.logoMini}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                        </svg>
                    </div>
                    <div>
                        <span style={styles.headerTitle}>SIPENA SABAH</span>
                        <span style={styles.headerSub}>Sistem Perlindungan Anak · Sabah</span>
                    </div>
                </div>
                <div style={styles.tabNav}>
                    {[{ id: 'map', label: '🗺️  Peta' }, { id: 'dashboard', label: '📊  Dashboard' }].map(tab => (
                        <button key={tab.id} id={`tab-${tab.id}`} onClick={() => setActiveTab(tab.id)}
                            style={{ ...styles.tabBtn, ...(activeTab === tab.id ? styles.tabBtnActive : {}) }}>
                            {tab.label}
                        </button>
                    ))}
                </div>
                <div style={styles.headerRight}>
                    <div style={styles.userInfo}>
                        <span style={styles.username}>{user.username}</span>
                        <span className={`badge badge-${user.role === 'Admin' ? 'admin' : 'guest'}`}>{user.role}</span>
                    </div>
                    <button id="refresh-btn" className="btn btn-ghost" style={{ padding: '7px 13px', fontSize: 12 }} onClick={() => setRefreshKey(k => k + 1)}>↻</button>
                    <button id="logout-btn" className="btn btn-danger" style={{ padding: '7px 13px', fontSize: 12 }} onClick={onLogout}>Keluar</button>
                </div>
            </header>

            {activeTab === 'dashboard' ? (
                <DashboardPage user={user} allStats={allStats} />
            ) : (
                <div style={styles.body}>
                    <aside style={styles.sidebar}>
                        <div className="glass-card" style={styles.sideSection}>
                            {selectedZone && (
                                <div style={styles.zoneBreadcrumb}>
                                    <button onClick={handleBackToZones} style={styles.backBtn}>← Semua Zona</button>
                                    <span style={styles.zoneLabel}>📍 {selectedZone}</span>
                                </div>
                            )}
                            <RiskLegend stats={currentStats} />
                        </div>
                        {selectedZone ? (
                            <ChildListPanel children={zoneChildren} highlightedId={highlightedId}
                                isGuest={user.role === 'Guest'} onSelectChild={(id) => setHighlightedId(id)} />
                        ) : (
                            <div className="glass-card" style={styles.sideSection}>
                                <p style={styles.sectionLabel}>TENTANG SISTEM</p>
                                <p style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>
                                    Klik pada <strong style={{ color: '#94a3b8' }}>zona lingkaran</strong> di peta untuk melihat daftar anak dan statistik per daerah.
                                </p>
                            </div>
                        )}
                        {user.role === 'Admin' && (
                            <AdminPanel onWeightsUpdated={() => setRefreshKey(k => k + 1)} />
                        )}
                    </aside>
                    <main style={styles.mapWrapper}>
                        {loading && (
                            <div style={styles.overlay}>
                                <div style={styles.loadingCard} className="glass-card">
                                    <div style={styles.spinner} />
                                    <p style={{ color: '#94a3b8', marginTop: 14, fontSize: 14 }}>Memuat data peta...</p>
                                </div>
                            </div>
                        )}
                        {error && !loading && (
                            <div style={styles.overlay}>
                                <div style={{ ...styles.loadingCard, maxWidth: 340 }} className="glass-card">
                                    <p style={{ fontSize: 28 }}>⚠️</p>
                                    <p style={{ color: '#fca5a5', marginTop: 10, fontSize: 13, textAlign: 'center' }}>{error}</p>
                                    <button className="btn btn-primary" style={{ marginTop: 14 }} onClick={() => setRefreshKey(k => k + 1)}>Coba Lagi</button>
                                </div>
                            </div>
                        )}
                        {!loading && !error && (
                            <MapView zones={zones} geojson={geojson} selectedZone={selectedZone}
                                highlightedId={highlightedId} onZoneClick={handleZoneClick} onStatsChange={setAllStats} />
                        )}
                    </main>
                </div>
            )}
            <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        </div>
    );
}

// ─── MOBILE STYLES ─────────────────────────────────────────────────────────
const m = {
    shell: { display: 'flex', flexDirection: 'column', height: '100dvh', background: '#0a0f1e', overflow: 'hidden' },
    topBar: {
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 14px', flexShrink: 0,
        background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
    },
    topBarLeft: { display: 'flex', alignItems: 'center', gap: 9 },
    logoMini: {
        width: 30, height: 30, borderRadius: 8,
        background: 'linear-gradient(135deg,rgba(59,130,246,0.25),rgba(139,92,246,0.25))',
        border: '1px solid rgba(59,130,246,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa', flexShrink: 0,
    },
    topBarTitle: { display: 'block', fontSize: 13, fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.02em' },
    topBarSub: { display: 'block', fontSize: 9, color: '#64748b' },
    topBarRight: { display: 'flex', alignItems: 'center', gap: 8 },
    iconBtn: { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#94a3b8', fontSize: 16, padding: '4px 8px', cursor: 'pointer', fontFamily: 'Inter,sans-serif' },

    overlay: { position: 'absolute', inset: 0, zIndex: 1000, background: 'rgba(10,15,30,0.85)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    loadingBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '28px 32px', background: 'rgba(15,23,42,0.95)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.08)' },
    spinner: { width: 32, height: 32, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite' },

    statPills: { position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6, zIndex: 900, pointerEvents: 'none' },
    pill: (c) => ({ background: `${c}22`, border: `1px solid ${c}55`, color: '#f1f5f9', fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 999, backdropFilter: 'blur(8px)' }),

    sheetToggleBtn: {
        position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 900,
        background: 'rgba(15,23,42,0.92)', backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255,255,255,0.12)', color: '#f1f5f9',
        fontSize: 13, fontWeight: 700, padding: '10px 22px', borderRadius: 999,
        cursor: 'pointer', fontFamily: 'Inter,sans-serif',
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
    },

    bottomSheet: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: '65%', zIndex: 950,
        background: 'rgba(10,15,30,0.97)', backdropFilter: 'blur(16px)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '20px 20px 0 0',
        transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
        display: 'flex', flexDirection: 'column',
    },
    sheetHandle: { width: 36, height: 4, background: 'rgba(255,255,255,0.15)', borderRadius: 2, margin: '10px auto 0', cursor: 'pointer', flexShrink: 0 },
    sheetHeader: { padding: '10px 16px 8px', flexShrink: 0, borderBottom: '1px solid rgba(255,255,255,0.05)' },
    sheetBody: { flex: 1, overflowY: 'auto', padding: '8px 12px 16px', display: 'flex', flexDirection: 'column', gap: 8 },
    backBtn: { background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)', color: '#60a5fa', fontSize: 11, fontWeight: 700, padding: '5px 12px', borderRadius: 8, cursor: 'pointer', fontFamily: 'Inter,sans-serif' },

    bottomNav: {
        display: 'flex', height: 62, flexShrink: 0,
        background: 'rgba(10,15,30,0.97)', backdropFilter: 'blur(12px)',
        borderTop: '1px solid rgba(255,255,255,0.07)',
    },
    navBtn: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, background: 'transparent', border: 'none', color: '#475569', cursor: 'pointer', fontFamily: 'Inter,sans-serif', transition: 'color 0.15s' },
    navBtnActive: { color: '#60a5fa' },
};

// ─── DESKTOP STYLES ────────────────────────────────────────────────────────
const styles = {
    shell: { display: 'flex', flexDirection: 'column', height: '100vh', background: '#0a0f1e', overflow: 'hidden' },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 18px', margin: '10px 10px 0 10px', borderRadius: 12, flexShrink: 0 },
    headerLeft: { display: 'flex', alignItems: 'center', gap: 10 },
    logoMini: { width: 34, height: 34, borderRadius: 9, background: 'linear-gradient(135deg,rgba(59,130,246,0.2),rgba(139,92,246,0.2))', border: '1px solid rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#60a5fa' },
    headerTitle: { display: 'block', fontSize: 14, fontWeight: 800, color: '#f1f5f9', letterSpacing: '-0.02em' },
    headerSub: { display: 'block', fontSize: 10, color: '#64748b' },
    tabNav: { display: 'flex', gap: 4, background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 4, border: '1px solid rgba(255,255,255,0.06)' },
    tabBtn: { padding: '7px 16px', borderRadius: 7, border: 'none', background: 'transparent', color: '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif', transition: 'all 0.15s' },
    tabBtnActive: { background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', color: '#fff', boxShadow: '0 2px 8px rgba(59,130,246,0.3)' },
    headerRight: { display: 'flex', alignItems: 'center', gap: 8 },
    userInfo: { display: 'flex', alignItems: 'center', gap: 8 },
    username: { fontSize: 12, fontWeight: 600, color: '#94a3b8' },
    body: { display: 'flex', flex: 1, gap: 10, padding: 10, overflow: 'hidden' },
    sidebar: { width: 255, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8, overflowY: 'auto' },
    sideSection: { padding: '14px' },
    sectionLabel: { fontSize: 10, fontWeight: 700, color: '#475569', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 },
    zoneBreadcrumb: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
    backBtn: { background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: '#60a5fa', fontSize: 11, fontWeight: 600, padding: '4px 10px', borderRadius: 6, cursor: 'pointer', fontFamily: 'Inter,sans-serif' },
    zoneLabel: { fontSize: 12, fontWeight: 700, color: '#f1f5f9' },
    mapWrapper: { flex: 1, borderRadius: 12, overflow: 'hidden', position: 'relative', border: '1px solid rgba(255,255,255,0.06)' },
    overlay: { position: 'absolute', inset: 0, zIndex: 1000, background: 'rgba(10,15,30,0.85)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    loadingCard: { padding: '28px 36px', display: 'flex', flexDirection: 'column', alignItems: 'center' },
    spinner: { width: 36, height: 36, borderRadius: '50%', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#3b82f6', animation: 'spin 0.8s linear infinite' },
};
