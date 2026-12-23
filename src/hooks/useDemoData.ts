import { useSyncExternalStore } from 'react';
import { candidates } from '../data/candidates';
import { payrollEntries } from '../data/payroll';
import { vacationRequests } from '../data/vacations';

/**
 * Mock records that keep their edits in localStorage. "Reset Demo Data" restores the originals.
 * They live outside React so an "Undo" toast still works after leaving the screen that made the change.
 */
export interface RecordStore<T> {
    get: () => T[];
    set: (update: (records: T[]) => T[]) => void;
    subscribe: (listener: () => void) => () => void;
}

function createStore<T>(key: string, initial: T[]): RecordStore<T> {
    let records: T[] | undefined;
    const listeners = new Set<() => void>();

    // Read lazily: storage does not exist while Astro prerenders.
    const get = () => {
        if (!records) {
            try {
                const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
                records = Array.isArray(stored) ? (stored as T[]) : initial;
            } catch {
                records = initial;
            }
        }
        return records;
    };

    return {
        get,
        set: (update) => {
            records = update(get());
            localStorage.setItem(key, JSON.stringify(records));
            listeners.forEach((listener) => listener());
        },
        subscribe: (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
    };
}

export const vacationStore = createStore('hr_vacations', vacationRequests);
export const payrollStore = createStore('hr_payroll', payrollEntries);
export const candidateStore = createStore('hr_candidates', candidates);

function useRecords<T>(store: RecordStore<T>) {
    return useSyncExternalStore(store.subscribe, store.get);
}

export const useVacations = () => useRecords(vacationStore);
export const usePayroll = () => useRecords(payrollStore);
export const useCandidates = () => useRecords(candidateStore);
