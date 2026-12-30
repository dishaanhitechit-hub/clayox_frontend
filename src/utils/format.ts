const DATE = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });
const DATE_TIME = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
});

/** "2026-04-01" is a calendar day, so it must not move with the time zone. */
export function formatDay(value: string | null): string {
  if (!value) return "—";
  const [year, month, day] = value.split("-").map(Number);
  return DATE.format(new Date(year ?? 0, (month ?? 1) - 1, day ?? 1));
}

/** The day of a moment, where the reader is. */
export function formatDate(value: string): string {
  return DATE.format(new Date(value));
}

export function formatDateTime(value: string): string {
  return DATE_TIME.format(new Date(value));
}

export function plural(count: number, singular: string, many = `${singular}s`): string {
  return `${count.toLocaleString("en-IN")} ${count === 1 ? singular : many}`;
}

/** amount: exact text such as "1234.50". Turning it into a number could change it. */
export function formatAmount(amount: string, currency: string): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency })
    .format(amount as Intl.StringNumericLiteral);
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return plural(bytes, "byte");
  const [size, unit] = bytes < 1024 ** 2 ? [bytes / 1024, "KB"] : [bytes / 1024 ** 2, "MB"];
  return `${size.toLocaleString("en-IN", { maximumFractionDigits: 1 })} ${unit}`;
}
