/** In-memory stand-in for `cookies()` from next/headers. */
export function createCookieStore() {
  const values = new Map<string, string>();
  const options = new Map<string, object | undefined>();
  return {
    get: (name: string) =>
      values.has(name) ? { name, value: values.get(name)! } : undefined,
    set: (name: string, value: string, cookieOptions?: object) => {
      values.set(name, value);
      options.set(name, cookieOptions);
    },
    optionsOf: (name: string) => options.get(name),
    delete: (name: string) => void values.delete(name),
    clear: () => values.clear(),
  };
}
