import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const RISK_COLORS = {
    Red: { stroke: '#ef4444', fill: '#ef4444' },
    Yellow: { stroke: '#f59e0b', fill: '#f59e0b' },
    Green: { stroke: '#22c55e', fill: '#22c55e' },
};

export default function MapView({ zones, geojson, selectedZone, highlightedId, onZoneClick, onStatsChange }) {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const zoneLayerRef = useRef(null);
    const childLayerRef = useRef(null);

    // Init map
    useEffect(() => {
        if (mapInstanceRef.current) return;
        mapInstanceRef.current = L.map(mapRef.current, {
            center: [5.5, 117.0],
            zoom: 7,
            zoomControl: false,
        });
        L.control.zoom({ position: 'topright' }).addTo(mapInstanceRef.current);
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '© OpenStreetMap contributors © CARTO',
            subdomains: 'abcd', maxZoom: 19,
        }).addTo(mapInstanceRef.current);

        return () => { mapInstanceRef.current?.remove(); mapInstanceRef.current = null; };
    }, []);

    // Draw ZONE circles when no zone selected
    useEffect(() => {
        if (!mapInstanceRef.current || !zones?.features?.length) return;
        if (selectedZone) return; // in drill-down mode, hide zone layer

        if (zoneLayerRef.current) mapInstanceRef.current.removeLayer(zoneLayerRef.current);
        if (childLayerRef.current) mapInstanceRef.current.removeLayer(childLayerRef.current);

        const group = L.layerGroup();

        zones.features.forEach(f => {
            const { district, total, avgCVI, red, yellow, green, dominantRisk } = f.properties;
            const [lng, lat] = f.geometry.coordinates;
            const palette = RISK_COLORS[dominantRisk] || RISK_COLORS.Green;

            // Large zone circle
            const circle = L.circle([lat, lng], {
                radius: 45000, // 45km radius
                color: palette.stroke,
                fillColor: palette.fill,
                fillOpacity: 0.12,
                weight: 2,
                dashArray: '6 4',
            });

            // Center marker (pulse dot)
            const centerMarker = L.circleMarker([lat, lng], {
                radius: 14,
                color: palette.stroke,
                fillColor: palette.fill,
                fillOpacity: 0.9,
                weight: 3,
            });

            // Label div icon
            const labelIcon = L.divIcon({
                html: `<div style="
          background:rgba(10,15,30,0.88);
          border:1px solid ${palette.stroke};
          color:${palette.stroke};
          padding:5px 10px;
          border-radius:8px;
          font-family:Inter,sans-serif;
          font-size:11px;
          font-weight:700;
          white-space:nowrap;
          box-shadow:0 2px 12px rgba(0,0,0,0.5);
          margin-top:-38px;
        ">${district}<br/><span style="font-size:13px;font-weight:800;color:#f1f5f9">${total} anak</span> · avg ${avgCVI}</div>`,
                className: '',
                iconAnchor: [0, 0],
            });
            const label = L.marker([lat, lng], { icon: labelIcon });

            // Tooltip
            circle.bindTooltip(
                `<b>${district}</b><br/>🔴 ${red} · 🟡 ${yellow} · 🟢 ${green}<br/>Avg CVI: ${avgCVI}`,
                { className: 'sipena-tooltip', sticky: true }
            );

            // Click on circle or center marker → drill down
            [circle, centerMarker, label].forEach(layer => {
                layer.on('click', () => onZoneClick(district));
            });

            // Hover effects
            circle.on('mouseover', function () { this.setStyle({ fillOpacity: 0.25, weight: 3 }); });
            circle.on('mouseout', function () { this.setStyle({ fillOpacity: 0.12, weight: 2 }); });

            group.addLayer(circle);
            group.addLayer(centerMarker);
            group.addLayer(label);
        });

        group.addTo(mapInstanceRef.current);
        zoneLayerRef.current = group;
    }, [zones, selectedZone]);

    // Draw individual child markers when zone IS selected (drill-down)
    useEffect(() => {
        if (!mapInstanceRef.current || !geojson?.features?.length) return;

        // Remove old child layer
        if (childLayerRef.current) mapInstanceRef.current.removeLayer(childLayerRef.current);

        if (!selectedZone) {
            // Show zone circles again
            if (zoneLayerRef.current) mapInstanceRef.current.addLayer(zoneLayerRef.current);
            return;
        }

        // Hide zone circles
        if (zoneLayerRef.current) mapInstanceRef.current.removeLayer(zoneLayerRef.current);

        const group = L.layerGroup();
        const filtered = geojson.features.filter(f => f.properties.district === selectedZone);

        filtered.forEach(f => {
            const { id, name, cviScore, riskCategory } = f.properties;
            const [lng, lat] = f.geometry.coordinates;
            const palette = RISK_COLORS[riskCategory] || RISK_COLORS.Green;
            const isHighlighted = highlightedId === id;

            const marker = L.circleMarker([lat, lng], {
                radius: isHighlighted ? 13 : 9,
                color: palette.stroke,
                fillColor: palette.fill,
                fillOpacity: 0.85,
                weight: isHighlighted ? 3 : 2,
            });

            marker.bindTooltip(
                `<b>${name}</b><br/>📌 ${id}<br/>CVI: ${cviScore}`,
                { className: 'sipena-tooltip', direction: 'top', offset: [0, -8] }
            );

            marker.on('mouseover', function () { this.setStyle({ radius: 12 }); });
            marker.on('mouseout', function () { if (highlightedId !== id) this.setStyle({ radius: 9 }); });

            group.addLayer(marker);
        });

        group.addTo(mapInstanceRef.current);
        childLayerRef.current = group;

        // Fit bounds to filtered children
        if (filtered.length) {
            const bounds = filtered.map(f => [f.geometry.coordinates[1], f.geometry.coordinates[0]]);
            mapInstanceRef.current.fitBounds(bounds, { padding: [60, 60], maxZoom: 12 });
        }
    }, [selectedZone, geojson, highlightedId]);

    return (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
            <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

            {/* Zone mode hint */}
            {!selectedZone && (
                <div style={styles.hint}>
                    Klik zona untuk melihat detail anak
                </div>
            )}

            <style>{`
        .sipena-tooltip {
          background:rgba(15,23,42,0.95)!important;border:1px solid rgba(255,255,255,0.1)!important;
          border-radius:8px!important;color:#f1f5f9!important;font-family:Inter,sans-serif!important;
          font-size:12px!important;padding:6px 10px!important;box-shadow:0 4px 20px rgba(0,0,0,0.4)!important;
        }
        .sipena-tooltip::before{border-top-color:rgba(255,255,255,0.1)!important}
        .leaflet-control-zoom a{background:rgba(15,23,42,0.9)!important;color:#94a3b8!important;border-color:rgba(255,255,255,0.08)!important}
        .leaflet-control-zoom a:hover{color:#f1f5f9!important}
      `}</style>
        </div>
    );
}

const styles = {
    hint: {
        position: 'absolute', bottom: 16, right: 16, zIndex: 900,
        background: 'rgba(15,23,42,0.88)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 8, padding: '6px 12px', fontSize: 11, color: '#64748b',
        fontFamily: 'Inter, sans-serif', pointerEvents: 'none',
    },
};
