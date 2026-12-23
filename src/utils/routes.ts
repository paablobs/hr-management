import { employees } from '../data/employees';
import type { UserRole } from '../types';
import { NAV_ITEMS } from './navigation';

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function toUrl(path: string): string {
    return `${BASE}${path}/`;
}

export function fromUrl(pathname: string): string {
    const path = pathname.slice(BASE.length).replace(/\/+$/, '');
    return path || '/dashboard';
}

/** Every path that needs its own static page, so direct loads and reloads work. */
export function getAllPaths(): string[] {
    const modules = Object.values(NAV_ITEMS).flatMap((items) => items.map((item) => item.path));
    return [...new Set([...modules, ...employees.map((e) => `/employees/${e.id}`)])];
}

/** The most specific sidebar entry that contains the path, if the role has one. */
export function findNavPath(role: UserRole, path: string): string | undefined {
    return NAV_ITEMS[role]
        .map((item) => item.path)
        .filter((itemPath) => path === itemPath || path.startsWith(`${itemPath}/`))
        .sort((a, b) => b.length - a.length)[0];
}
