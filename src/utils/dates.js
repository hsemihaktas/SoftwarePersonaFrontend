import { differenceInCalendarDays, isPast, isValid, isToday, parseISO } from 'date-fns'

// Mülakat tarihinin durumunu döner: 'past' | 'today' | 'soon' | 'future'
export function getInterviewStatus(dateStr) {
  if (!dateStr) return null
  const date = parseISO(dateStr)
  if (!isValid(date)) return null
  if (isPast(date) && !isToday(date)) return 'past'
  if (isToday(date)) return 'today'
  const daysLeft = differenceInCalendarDays(date, new Date())
  if (daysLeft <= 3) return 'soon'
  return 'future'
}

// Kartın sütunda kaç gündür beklediğini döner
export function getDaysInColumn(columnEnteredAt) {
  if (!columnEnteredAt) return 0
  return Math.max(0, differenceInCalendarDays(new Date(), parseISO(columnEnteredAt))) || 0
}

// Tarihi okunabilir formata çevirir: "15 Kas"
export function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = parseISO(dateStr)
  return isValid(date) ? date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : ''
}
