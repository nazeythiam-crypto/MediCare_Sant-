/**
 * Retourne la date/heure actuelle au format datetime-local (YYYY-MM-DDTHH:mm)
 * Compatible avec <input type="datetime-local" />
 */
export function getNowForDateTimeLocal() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

/** Valeur minimale pour <input type="datetime-local" /> (maintenant, même fuseau que getNowForDateTimeLocal). */
export function getMinDateTimeLocal() {
  return getNowForDateTimeLocal();
}

/** Minimum pour un RDV réservable au moins `hours` à l'avance (ex. 12 h). */
export function getMinDateTimeLocalWithAdvanceHours(hours = 12) {
  const d = new Date();
  d.setTime(d.getTime() + hours * 60 * 60 * 1000);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

/**
 * Retourne la date du jour au format date (YYYY-MM-DD)
 * Compatible avec <input type="date" />
 */
export function getTodayForDateInput() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Retourne le premier jour du mois courant (YYYY-MM-DD)
 * Utile pour les filtres "Du" par défaut
 */
export function getFirstDayOfMonth() {
  const d = new Date();
  d.setDate(1);
  return d.toISOString().slice(0, 10);
}

/**
 * Retourne { dateDebut, dateFin } pour les filtres par défaut :
 * - dateDebut : 1er du mois
 * - dateFin : aujourd'hui
 */
export function getDefaultDateRange() {
  return {
    dateDebut: getFirstDayOfMonth(),
    dateFin: getTodayForDateInput()
  };
}
