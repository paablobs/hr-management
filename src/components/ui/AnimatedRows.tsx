import { AnimatePresence, motion } from 'framer-motion';
import type { ComponentProps, ReactNode } from 'react';
import { DURATION } from './motion';

/** Table body that fades in when the filter changes and fades out rows that stop matching it. */
export function AnimatedBody({ filterKey, children }: { filterKey: string; children: ReactNode }) {
    return (
        <motion.tbody
            key={filterKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: DURATION.fast }}
        >
            <AnimatePresence initial={false}>{children}</AnimatePresence>
        </motion.tbody>
    );
}

export function AnimatedRow(props: ComponentProps<typeof motion.tr>) {
    return (
        <motion.tr
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.base }}
            {...props}
        />
    );
}
