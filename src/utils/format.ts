/**
 * Formats an INR amount concisely for showroom cards (e.g. ₹1.85 Cr, ₹26.90 Lakh).
 */
export function formatInrCompact(amount: number): string {
  if (amount >= 10000000) {
    const crores = amount / 10000000;
    return `₹${crores.toFixed(crores >= 10 ? 1 : 2)} Cr`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${lakhs.toFixed(lakhs >= 100 ? 0 : 2)} Lakh`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats exact INR value with Indian comma grouping (e.g. ₹1,85,00,000).
 */
export function formatInrExact(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export interface EmiBreakdown {
  monthlyEmi: number;
  principal: number;
  totalInterest: number;
  totalPayable: number;
  principalPercent: number;
  interestPercent: number;
}

/**
 * Standard reducing-balance EMI calculation.
 */
export function calculateEmi(
  principal: number,
  annualInterestRate: number,
  tenureMonths: number
): EmiBreakdown {
  const safePrincipal = Math.max(0, principal);
  const safeMonths = Math.max(1, Math.round(tenureMonths));
  const monthlyRate = Math.max(0, annualInterestRate) / 12 / 100;

  let monthlyEmi = 0;
  if (monthlyRate === 0) {
    monthlyEmi = safePrincipal / safeMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, safeMonths);
    monthlyEmi = (safePrincipal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayable = monthlyEmi * safeMonths;
  const totalInterest = Math.max(0, totalPayable - safePrincipal);
  const principalPercent = totalPayable > 0 ? Math.round((safePrincipal / totalPayable) * 100) : 100;
  const interestPercent = Math.max(0, 100 - principalPercent);

  return {
    monthlyEmi: Math.round(monthlyEmi),
    principal: Math.round(safePrincipal),
    totalInterest: Math.round(totalInterest),
    totalPayable: Math.round(totalPayable),
    principalPercent,
    interestPercent,
  };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export interface PasswordStrength {
  score: number; // 0..4
  label: string;
  colorClass: string;
}

export function getPasswordStrength(password: string): PasswordStrength {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) {
    return { score: 0, label: '', colorClass: 'bg-zinc-800' };
  }
  if (score <= 1) {
    return { score: 1, label: 'Weak', colorClass: 'bg-red-500' };
  }
  if (score === 2) {
    return { score: 2, label: 'Fair', colorClass: 'bg-amber-500' };
  }
  if (score === 3) {
    return { score: 3, label: 'Strong', colorClass: 'bg-emerald-500' };
  }
  return { score: 4, label: 'Excellent', colorClass: 'bg-emerald-400' };
}

export function formatReadableDate(dateStr: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

export function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
