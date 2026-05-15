/**
 * useCurrentUser.js
 * ─────────────────────────────────────────────────────────────────
 * Reads the logged-in user from localStorage and exposes:
 *
 *   user     — raw object { name, role: 98|99|100, ... }
 *   userId   — numeric role id used as userId in API calls
 *   role     — string 'creator' | 'verifier' | 'approver'
 *   roleName — display label e.g. 'Creator'
 *
 * Role mapping:
 *   98  → creator
 *   99  → verifier
 *   100 → approver
 */

import { useState, useEffect, useMemo } from 'react';

const ROLE_MAP = {
    98:  { role: 'creator',  label: 'Creator'  },
    99:  { role: 'verifier', label: 'Verifier' },
    100: { role: 'approver', label: 'Approver' },
};

const DEFAULT_USER = { name: 'Creator User', role: 98 };

export function useCurrentUser() {
    const [userStr, setUserStr] = useState(() => localStorage.getItem('user'));

    useEffect(() => {
        const handleUserChange = () => {
            setUserStr(localStorage.getItem('user'));
        };

        window.addEventListener('userChanged', handleUserChange);
        window.addEventListener('storage', handleUserChange);

        return () => {
            window.removeEventListener('userChanged', handleUserChange);
            window.removeEventListener('storage', handleUserChange);
        };
    }, []);

    return useMemo(() => {
        let user = DEFAULT_USER;
        try {
            if (userStr) user = JSON.parse(userStr);
        } catch {
            // malformed JSON — fall back to default
        }

        const roleId   = user?.role ?? 98;
        const mapped   = ROLE_MAP[roleId] ?? ROLE_MAP[98];

        return {
            user,
            userId:   roleId,
            role:     mapped.role,
            roleName: mapped.label,
        };
    }, [userStr]);
}