import { motion, AnimatePresence } from 'framer-motion'

export default function LandingOverlay({ isLanding, onEnter }) {
    return (
        <AnimatePresence>
            {isLanding && (
                <motion.div
                    className="landing-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: 1.1 }}
                    transition={{ duration: 0.8, ease: 'easeInOut' }}
                >
                    <motion.div
                        className="landing-title"
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3, duration: 1, ease: 'easeOut' }}
                    >
                        <img
                            src="/logo.svg"
                            alt="OHSEVEN"
                            className="landing-logo"
                        />
                        <div className="landing-year">2026</div>
                    </motion.div>

                    <motion.button
                        className="landing-enter"
                        onClick={onEnter}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.8, duration: 0.6, ease: 'backOut' }}
                        whileHover={{ scale: 1.15 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <img src="/symbol.png" alt="Enter" />
                    </motion.button>

                    <motion.div
                        className="landing-hint"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.2, duration: 0.8 }}
                    >
                        CLICK TO EXPLORE
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
