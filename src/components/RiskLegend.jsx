export default function RiskLegend({ stats }) {
    const items = [
        { color: '#ef4444', bg: 'rgba(239,68,68,0.12)', border: 'rgba(239,68,68,0.3)', label: 'Risiko Tinggi', desc: 'CVI < 40', count: stats?.red ?? 0 },
        { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)', label: 'Risiko Sedang', desc: 'CVI 40–75', count: stats?.yellow ?? 0 },
        { color: '#22c55e', bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.3)', label: 'Aman', desc: 'CVI > 75', count: stats?.green ?? 0 },
    ];

    return (
        <div style={styles.wrapper}>
            <p style={styles.title}>LEGENDA RISIKO</p>
            <div style={styles.list}>
                {items.map((item) => (
                    <div key={item.label} style={{ ...styles.item, background: item.bg, border: `1px solid ${item.border}` }}>
                        <span style={{ ...styles.dot, background: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                        <div style={styles.info}>
                            <span style={{ fontSize: 12, fontWeight: 600, color: '#f1f5f9' }}>{item.label}</span>
                            <span style={{ fontSize: 11, color: '#64748b' }}>{item.desc}</span>
                        </div>
                        <span style={{ ...styles.count, color: item.color }}>{item.count}</span>
                    </div>
                ))}
            </div>
            <p style={styles.total}>Total: <strong>{(stats?.red ?? 0) + (stats?.yellow ?? 0) + (stats?.green ?? 0)} anak</strong></p>
        </div>
    );
}

const styles = {
    wrapper: { display: 'flex', flexDirection: 'column', gap: 8 },
    title: { fontSize: 10, fontWeight: 700, color: '#475569', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 },
    list: { display: 'flex', flexDirection: 'column', gap: 6 },
    item: { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10 },
    dot: { width: 10, height: 10, borderRadius: '50%', flexShrink: 0 },
    info: { display: 'flex', flexDirection: 'column', flex: 1 },
    count: { fontSize: 20, fontWeight: 800, lineHeight: 1 },
    total: { fontSize: 12, color: '#64748b', textAlign: 'right', marginTop: 4 },
};
