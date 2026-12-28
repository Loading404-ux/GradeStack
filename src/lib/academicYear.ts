/**
 * Dynamic academic batch & year helpers (no hardcoded batch years).
 * Falls back to null when the email does not match a known college domain
 * so the UI can prompt the student to select their year manually.
 */
export function inferBatchYear(email: string): number | null {
  const match = email.trim().match(/^(\d{2})\d+@kiit\.ac\.in$/i);
  if (!match) return null;
  return 2000 + parseInt(match[1], 10);
}

export function inferAcademicYear(batchYear: number, now = new Date()): number {
  const currentAcademicYear =
    now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return Math.max(1, Math.min(4, currentAcademicYear - batchYear + 1));
}

export function formatAcademicYearLabel(year: number | null): string {
  if (!year) return 'Select Year';
  if (year === 1) return '1st Year';
  if (year === 2) return '2nd Year';
  if (year === 3) return '3rd Year';
  return '4th Year';
}
