const DAILY_FREE_LIMIT = 3;
const STORAGE_KEY = "content_assistant_usage";

interface UsageData {
  date: string;
  count: number;
}

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

export function getUsage(): UsageData {
  if (typeof window === "undefined") return { date: getToday(), count: 0 };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { date: getToday(), count: 0 };
    const data: UsageData = JSON.parse(raw);
    if (data.date !== getToday()) return { date: getToday(), count: 0 };
    return data;
  } catch {
    return { date: getToday(), count: 0 };
  }
}

export function incrementUsage(): UsageData {
  const usage = getUsage();
  usage.count += 1;
  usage.date = getToday();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
  return usage;
}

export function canGenerate(): boolean {
  return getUsage().count < DAILY_FREE_LIMIT;
}

export function remainingGenerations(): number {
  return Math.max(0, DAILY_FREE_LIMIT - getUsage().count);
}
