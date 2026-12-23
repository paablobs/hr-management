import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

const container: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut', staggerChildren: 0.06 } },
};

const item: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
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
            whileHover={lift ? { y: -3, transition: { duration: 0.15 } } : undefined}
            style={{ display: 'grid' }}
        >
            {children}
        </motion.div>
    );
}
