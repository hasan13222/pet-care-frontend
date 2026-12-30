/** In-memory stand-in for `cookies()` from next/headers. */
export function createCookieStore() {
  const values = new Map<string, string>();
  return {
    get: (name: string) =>
      values.has(name) ? { name, value: values.get(name)! } : undefined,
    set: (name: string, value: string) => void values.set(name, value),
    delete: (name: string) => void values.delete(name),
    clear: () => values.clear(),
  };
}
