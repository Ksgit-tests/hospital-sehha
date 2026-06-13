import { format, formatDistanceToNow, isToday, isTomorrow, isYesterday } from "date-fns";
import { fr } from "date-fns/locale";

export function formatDate(iso: string | Date, pattern = "dd MMM yyyy"): string {
  return format(new Date(iso), pattern, { locale: fr });
}

export function formatTime(iso: string | Date): string {
  return format(new Date(iso), "HH:mm", { locale: fr });
}

export function formatRelative(iso: string | Date): string {
  return formatDistanceToNow(new Date(iso), { addSuffix: true, locale: fr });
}

export function formatAppointmentDate(iso: string | Date): string {
  const date = new Date(iso);
  if (isToday(date)) return `Aujourd'hui à ${formatTime(iso)}`;
  if (isTomorrow(date)) return `Demain à ${formatTime(iso)}`;
  if (isYesterday(date)) return `Hier à ${formatTime(iso)}`;
  return `${formatDate(iso)} à ${formatTime(iso)}`;
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function formatFullName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}
