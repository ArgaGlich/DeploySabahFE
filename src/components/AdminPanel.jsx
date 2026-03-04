import { useState } from 'react';
import apiClient from '../api/apiClient';

export default function AdminPanel({ onWeightsUpdated }) {
    const [weightHealth, setWeightHealth] = useState(0.5);
    const [weightEducation, setWeightEducation] = useState(0.5);
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null); // { type: 'success'|'error', text }

    const handleHealthChange = (val) => {
        const h = parseFloat(val);
        setWeightHealth(h);
        setWeightEducation(parseFloat((1 - h).toFixed(2)));
    };

    const handleSave = async () => {
        setLoading(true);
        setMsg(null);
        try {
            await apiClient.put('/api/settings', { weightHealth, weightEducation });
            setMsg({ type: 'success', text: `Bobot diperbarui: Kesehatan ${(weightHealth * 100).toFixed(0)}% · Pendidikan ${(weightEducation * 100).toFixed(0)}%` });
            if (onWeightsUpdated) onWeightsUpdated();
        } catch (err) {
            setMsg({ type: 'error', text: err.response?.data?.message || 'Gagal memperbarui bobot.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.wrapper} className="glass-card">
            <div style={styles.header}>
                <span style={styles.icon}>⚙️</span>
                <div>
                    <p style={styles.title}>Panel Admin</p>
                    <p style={styles.subtitle}>Atur bobot kalkulasi CVI</p>
                </div>
            </div>

            <div style={styles.sliderGroup}>
                <div style={styles.sliderRow}>
                    <label style={styles.label}>Kesehatan</label>
                    <span style={{ ...styles.val, color: '#ef4444' }}>{(weightHealth * 100).toFixed(0)}%</span>
                </div>
                <input
                    id="slider-health"
                    type="range" min="0.1" max="0.9" step="0.05"
                    value={weightHealth}
                    onChange={(e) => handleHealthChange(e.target.value)}
                    style={styles.slider}
                />
                <div style={styles.sliderRow}>
                    <label style={styles.label}>Pendidikan</label>
                    <span style={{ ...styles.val, color: '#3b82f6' }}>{(weightEducation * 100).toFixed(0)}%</span>
                </div>
                <input
                    id="slider-education"
                    type="range" min="0.1" max="0.9" step="0.05"
                    value={weightEducation}
                    onChange={(e) => handleHealthChange(1 - parseFloat(e.target.value))}
                    style={styles.slider}
                />

                <div style={styles.totalRow}>
                    <span style={{ fontSize: 12, color: '#64748b' }}>Total</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#22c55e' }}>
                        {((weightHealth + weightEducation) * 100).toFixed(0)}%
                    </span>
                </div>
            </div>

            {msg && (
                <div style={{
                    ...styles.msgBox,
                    background: msg.type === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                    border: `1px solid ${msg.type === 'success' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                    color: msg.type === 'success' ? '#86efac' : '#fca5a5',
                }}>
                    {msg.text}
                </div>
            )}

            <button
                id="save-weights-btn"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 4 }}
                onClick={handleSave}
                disabled={loading}
            >
                {loading ? 'Menyimpan...' : 'Simpan Bobot'}
            </button>
        </div>
    );
}

const styles = {
    wrapper: { padding: '20px' },
    header: { display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 18 },
    icon: { fontSize: 20 },
    title: { fontSize: 13, fontWeight: 700, color: '#f1f5f9' },
    subtitle: { fontSize: 11, color: '#64748b', marginTop: 1 },
    sliderGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
    sliderRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    label: { fontSize: 12, color: '#94a3b8', fontWeight: 500 },
    val: { fontSize: 14, fontWeight: 700 },
    slider: { width: '100%', accentColor: '#3b82f6', cursor: 'pointer', marginBottom: 8 },
    totalRow: {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '8px 10px', background: 'rgba(255,255,255,0.03)',
        borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)', marginTop: 4,
    },
    msgBox: { padding: '10px 12px', borderRadius: 8, fontSize: 12, marginTop: 8 },
};
