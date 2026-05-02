/**
 * Jour 1 = lundi … 7 = dimanche (aligné sur getDay() JS : lundi=1 … dimanche=7)
 */
function jourSemaineLundi1(date) {
    const js = date.getDay();
    return js === 0 ? 7 : js;
}

function normalizeTime(t) {
    if (t == null || t === '') return null;
    const s = String(t).trim().slice(0, 8);
    const parts = s.split(':');
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1] ?? '0', 10);
    if (Number.isNaN(h) || Number.isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
}

function timeToMinutes(t) {
    const n = normalizeTime(t);
    if (!n) return NaN;
    const [h, m] = n.split(':').map(Number);
    return h * 60 + m;
}

/**
 * @param {unknown} raw
 * @returns {{ slots?: Array<{jour_semaine:number, heure_debut:string, heure_fin:string}>, error?: string }}
 */
function parseDisponibilitesInput(raw) {
    if (!Array.isArray(raw)) {
        return { error: 'disponibilites_invalides' };
    }
    const out = [];
    for (const row of raw) {
        if (!row || typeof row !== 'object') {
            return { error: 'disponibilites_invalides' };
        }
        const jour = Number(row.jour_semaine);
        if (!Number.isInteger(jour) || jour < 1 || jour > 7) {
            return { error: 'jour_invalide' };
        }
        const hd = normalizeTime(row.heure_debut);
        const hf = normalizeTime(row.heure_fin);
        if (!hd || !hf) {
            return { error: 'horaires_incomplets' };
        }
        if (timeToMinutes(hd) >= timeToMinutes(hf)) {
            return { error: 'heure_fin_apres_debut' };
        }
        out.push({ jour_semaine: jour, heure_debut: hd, heure_fin: hf });
    }
    return { slots: out };
}

function isDateTimeStrictlyFuture(dateHeure) {
    const d = new Date(dateHeure);
    return !Number.isNaN(d.getTime()) && d.getTime() > Date.now();
}

/** Rendez-vous au moins `hours` après l’instant présent */
function isAtLeastHoursInFuture(dateHeure, hours) {
    const d = new Date(dateHeure);
    if (Number.isNaN(d.getTime())) return false;
    const minTs = Date.now() + hours * 60 * 60 * 1000;
    return d.getTime() >= minTs;
}

/**
 * @param {string|Date} dateHeure
 * @param {Array<{jour_semaine:number, heure_debut:any, heure_fin:any}>} rows
 */
function isDateTimeInDisponibilites(dateHeure, rows) {
    const d = new Date(dateHeure);
    if (Number.isNaN(d.getTime()) || !rows?.length) return false;
    const jour = jourSemaineLundi1(d);
    const mins = d.getHours() * 60 + d.getMinutes();
    return rows.some((r) => {
        if (Number(r.jour_semaine) !== jour) return false;
        const start = timeToMinutes(r.heure_debut);
        const end = timeToMinutes(r.heure_fin);
        if (Number.isNaN(start) || Number.isNaN(end)) return false;
        return mins >= start && mins < end;
    });
}

const ERROR_MESSAGES_FR = {
    disponibilites_invalides: 'Format des disponibilités invalide.',
    jour_invalide: 'Jour de la semaine invalide (1 = lundi … 7 = dimanche).',
    horaires_incomplets: 'Chaque plage doit avoir une heure de début et de fin.',
    heure_fin_apres_debut: 'L\'heure de fin doit être après l\'heure de début.'
};

function disponibiliteErrorMessage(code) {
    return ERROR_MESSAGES_FR[code] || code;
}

module.exports = {
    jourSemaineLundi1,
    normalizeTime,
    parseDisponibilitesInput,
    isDateTimeStrictlyFuture,
    isAtLeastHoursInFuture,
    isDateTimeInDisponibilites,
    disponibiliteErrorMessage
};
