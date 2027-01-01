import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

/** Timing shared by every animation, in seconds. */
export const DURATION = { fast: 0.15, base: 0.2, slow: 0.25 };

const container: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: 'easeOut', staggerChildren: 0.06 } },
};

const item: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: 'easeOut' } },
};

/** Fades a screen in and staggers the StaggerItem elements inside it. */
export function PageTransition({ children }: { children: ReactNode }) {
    return (
        <motion.div variants={container} initial="hidden" animate="visible">
            {children}
        </motion.div>
    );
}

export function StaggerItem({ children, lift = false }: { children: ReactNode; lift?: boolean }) {
    return (
        <motion.div
            variants={item}
            whileHover={lift ? { y: -3, transition: { duration: DURATION.fast } } : undefined}
            style={{ display: 'grid' }}
        >
            {children}
        </motion.div>
    );
}
