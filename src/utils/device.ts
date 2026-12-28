/** A short, human name for a browser's user agent, e.g. "Chrome on macOS". */
export function deviceName(userAgent: string | null, client: string): string {
  const agent = userAgent ?? "";
  const browser = [
    ["Edg/", "Edge"], ["OPR/", "Opera"], ["Firefox/", "Firefox"], ["Chrome/", "Chrome"],
    ["CriOS/", "Chrome"], ["Safari/", "Safari"],
  ].find(([mark]) => agent.includes(mark!))?.[1];
  const system = [
    ["iPhone", "iPhone"], ["iPad", "iPad"], ["Android", "Android"], ["Windows", "Windows"],
    ["Mac OS X", "macOS"], ["Linux", "Linux"],
  ].find(([mark]) => agent.includes(mark!))?.[1];
  if (client === "mobile") return system ? `Clayox app on ${system}` : "Clayox app";
  if (!browser) return "Unknown browser";
  return system ? `${browser} on ${system}` : browser;
}
