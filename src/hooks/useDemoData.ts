import { useEffect, useState } from 'react';
import { candidates } from '../data/candidates';
import { payrollEntries } from '../data/payroll';
import { vacationRequests } from '../data/vacations';

/** Mock records that keep their edits in localStorage. "Reset Demo Data" restores the originals. */
function useStoredRecords<T>(key: string, initial: T[]) {
    // Screens only render in the browser, after the session is restored, so storage is safe to read here.
    const [records, setRecords] = useState<T[]>(() => {
        try {
            const stored: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
            return Array.isArray(stored) ? (stored as T[]) : initial;
        } catch {
            return initial;
        }
    });

    useEffect(() => {
        if (records !== initial) localStorage.setItem(key, JSON.stringify(records));
    }, [key, records, initial]);

    return [records, setRecords] as const;
}

export const useVacations = () => useStoredRecords('hr_vacations', vacationRequests);
export const usePayroll = () => useStoredRecords('hr_payroll', payrollEntries);
export const useCandidates = () => useStoredRecords('hr_candidates', candidates);
