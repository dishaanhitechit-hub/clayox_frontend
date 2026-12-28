/** Where to go after sign-in. Only pages of this app, never another website. */
export function safePath(value: string | null): string {
  if (!value || !value.startsWith("/")) return "/";
  try {
    const base = "http://clayox.invalid";
    const url = new URL(value, base);
    // "/.//evil.example" becomes "//evil.example", which is another website.
    const ours = url.origin === base && !url.pathname.startsWith("//");
    return ours ? url.pathname + url.search : "/";
  } catch {
    return "/";
  }
}
