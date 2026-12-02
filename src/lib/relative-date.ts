/** Date relative courte des cartes et notifications : « À l’instant », « Il y a 5 min », « Hier »… */
export function formatRelativeDate(date: Date | string) {
  const stamp = new Date(date).getTime();
  const diff = Math.max(0, Date.now() - stamp);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return "À l’instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  if (hours < 24) return `Il y a ${hours} h`;
  if (days === 1) return "Hier";
  return `Il y a ${days} j`;
}
