const RISK_COLORS = {
    Red: '#ef4444',
    Yellow: '#f59e0b',
    Green: '#22c55e',
};

export default function ChildListPanel({ children, highlightedId, isGuest, onSelectChild }) {
    if (!children || children.length === 0) {
        return (
            <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
                <p style={{ fontSize: 12, color: '#475569' }}>Tidak ada data anak di zona ini.</p>
            </div>
        );
    }

    // Sort: Red first, then Yellow, then Green
    const sorted = [...children].sort((a, b) => {
        const order = { Red: 0, Yellow: 1, Green: 2 };
        return (order[a.riskCategory] ?? 3) - (order[b.riskCategory] ?? 3);
    });

    return (
        <div className="glass-card" style={styles.wrapper}>
            <p style={styles.title}>DAFTAR ANAK ({children.length})</p>
            <div style={styles.list}>
                {sorted.map((child) => {
                    const isHighlighted = highlightedId === child.id;
                    const color = RISK_COLORS[child.riskCategory] || '#22c55e';
                    return (
                        <div
                            key={child.id}
                            id={`child-${child.id}`}
                            onClick={() => onSelectChild(child.id)}
                            style={{
                                ...styles.row,
                                background: isHighlighted ? 'rgba(59,130,246,0.12)' : 'rgba(255,255,255,0.02)',
                                border: `1px solid ${isHighlighted ? 'rgba(59,130,246,0.35)' : 'rgba(255,255,255,0.05)'}`,
                                cursor: 'pointer',
                            }}
                        >
                            <span style={{ ...styles.dot, background: color, boxShadow: `0 0 6px ${color}` }} />
                            <div style={styles.info}>
                                <p style={styles.name}>{child.name}</p>
                                <p style={styles.id}>
                                    📌 {isGuest
                                        ? `NIA-${'*'.repeat(child.id?.length ?? 6)}`
                                        : child.id}
                                </p>
                            </div>
                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                <p style={{ ...styles.score, color }}>{child.cviScore}</p>
                                <p style={styles.scoreLabel}>CVI</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

const styles = {
    wrapper: { padding: '14px', overflow: 'hidden' },
    title: { fontSize: 10, fontWeight: 700, color: '#475569', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 },
    list: { display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 320, overflowY: 'auto' },
    row: { display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 8, transition: 'all 0.15s' },
    dot: { width: 8, height: 8, borderRadius: '50%', flexShrink: 0 },
    info: { flex: 1, minWidth: 0 },
    name: { fontSize: 12, fontWeight: 600, color: '#f1f5f9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    id: { fontSize: 10, color: '#475569', marginTop: 1 },
    score: { fontSize: 15, fontWeight: 800, lineHeight: 1 },
    scoreLabel: { fontSize: 9, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' },
};
