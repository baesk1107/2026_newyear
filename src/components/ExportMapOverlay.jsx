import { motion, AnimatePresence } from 'framer-motion'

// Approximate positions on a flat world-map projection (percentages)
// Based on a Mercator-like projection where Korea (Seoul) is the hub
const MARKERS = [
    {
        id: 'korea',
        label: '한국',
        x: 73.5,
        y: 38,
        type: 'symbol', // symbol.png with circular mask
        isHub: true,
    },
    {
        id: 'china',
        label: '중국',
        x: 65,
        y: 38,
        type: 'export', // white circle — current export
    },
    {
        id: 'japan',
        label: '일본',
        x: 79,
        y: 40,
        type: 'export',
    },
    {
        id: 'singapore',
        label: '싱가포르',
        x: 67,
        y: 60,
        type: 'export',
    },
    {
        id: 'hongkong',
        label: '홍콩',
        x: 70,
        y: 46,
        type: 'export',
    },
    {
        id: 'la',
        label: 'LA',
        subtitle: 'Future Market',
        x: 15,
        y: 37,
        type: 'future', // main color + dashed line
    },
]

export default function ExportMapOverlay({ active, onClose }) {
    if (!active) return null

    const hub = MARKERS.find(m => m.isHub)

    return (
        <AnimatePresence>
            {active && (
                <motion.div
                    className="export-map-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {/* Title */}
                    <motion.div
                        className="export-map-title"
                        initial={{ x: -40, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -40, opacity: 0 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                    >
                        <h2>글로벌 수출 현황</h2>
                        <button className="export-map-close" onClick={onClose}>✕</button>
                    </motion.div>

                    {/* Map container */}
                    <motion.div
                        className="export-map-container"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                    >
                        {/* Connection lines SVG */}
                        <svg className="export-map-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
                            {MARKERS.filter(m => !m.isHub).map((marker, i) => (
                                <motion.line
                                    key={marker.id}
                                    x1={hub.x}
                                    y1={hub.y}
                                    x2={marker.x}
                                    y2={marker.y}
                                    stroke={marker.type === 'future' ? '#ff5096' : 'rgba(255,255,255,0.5)'}
                                    strokeWidth="0.15"
                                    strokeDasharray={marker.type === 'future' ? '0.8 0.4' : 'none'}
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    animate={{ pathLength: 1, opacity: 1 }}
                                    transition={{ duration: 0.8, delay: 0.4 + i * 0.1, ease: 'easeOut' }}
                                />
                            ))}
                        </svg>

                        {/* Markers */}
                        {MARKERS.map((marker, i) => (
                            <motion.div
                                key={marker.id}
                                className={`export-marker ${marker.type}`}
                                style={{
                                    left: `${marker.x}%`,
                                    top: `${marker.y}%`,
                                }}
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{
                                    delay: marker.isHub ? 0.3 : 0.5 + i * 0.1,
                                    duration: 0.5,
                                    ease: 'backOut',
                                }}
                            >
                                {marker.type === 'symbol' ? (
                                    <div className="export-marker-symbol">
                                        <img src="/symbol.png" alt="O-Seven" />
                                    </div>
                                ) : (
                                    <div className="export-marker-dot" />
                                )}
                                <span className="export-marker-label">{marker.label}</span>
                                {marker.subtitle && (
                                    <span className="export-marker-subtitle">{marker.subtitle}</span>
                                )}

                                {/* Pulse ring */}
                                <div className={`export-marker-pulse ${marker.type}`} />
                            </motion.div>
                        ))}

                        {/* Legend */}
                        <motion.div
                            className="export-map-legend"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1.2, duration: 0.5 }}
                        >
                            <div className="legend-item">
                                <span className="legend-dot export" />
                                <span>현재 수출국</span>
                            </div>
                            <div className="legend-item">
                                <span className="legend-dot future" />
                                <span>미래 수출 시장</span>
                            </div>
                        </motion.div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
