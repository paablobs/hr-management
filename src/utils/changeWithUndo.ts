import { toaster } from '../components/ui/toaster';
import type { RecordStore } from '../hooks/useDemoData';

const lastToast = new Map<string, string>();

interface Change<T> {
    id: string;
    update: (record: T) => T;
    message: (record: T) => string;
    /** Places the changed record last, e.g. at the bottom of its new pipeline column. */
    moveToEnd?: boolean;
}

/** Changes one record and offers to put it back, without touching later changes to other records. */
export function changeWithUndo<T extends { id: string }>(store: RecordStore<T>, change: Change<T>) {
    const { id, update, message, moveToEnd = false } = change;
    const records = store.get();
    const index = records.findIndex((r) => r.id === id);
    if (index < 0) return;

    const before = records[index];
    const after = update(before);
    store.set((current) =>
        moveToEnd ? [...current.filter((r) => r.id !== id), after] : current.map((r) => (r.id === id ? after : r)),
    );

    // An older toast for the same record would undo to an outdated state.
    const previous = lastToast.get(id);
    if (previous) toaster.remove(previous);

    lastToast.set(
        id,
        toaster.create({
            type: 'success',
            title: message(after),
            duration: 6000,
            action: {
                label: 'Undo',
                onClick: () =>
                    store.set((current) => {
                        const restored = current.filter((r) => r.id !== id);
                        restored.splice(index, 0, before);
                        return restored;
                    }),
            },
        }),
    );
}
