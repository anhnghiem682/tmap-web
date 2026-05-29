import dayjs from '../lib/dayjs';

/**
 * Date formatting utilities for TMAP
 */

export function formatDateTime(date: string | Date | number): string {
  return dayjs(date).tz('Asia/Ho_Chi_Minh').format('DD/MM/YYYY HH:mm');
}

export function formatDate(date: string | Date | number): string {
  return dayjs(date).tz('Asia/Ho_Chi_Minh').format('DD/MM/YYYY');
}

export function formatTime(date: string | Date | number): string {
  return dayjs(date).tz('Asia/Ho_Chi_Minh').format('HH:mm');
}

export function formatRelative(date: string | Date | number): string {
  return dayjs(date).fromNow();
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} phút`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}p` : `${h} giờ`;
}
