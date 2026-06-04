export function toJsonText(value: unknown) {
  if (value === undefined || value === null) {
    return undefined;
  }
  return JSON.stringify(value);
}

export function toJsonTextArray(value: string[] | undefined) {
  return JSON.stringify(value ?? []);
}

export function parseJsonText<T>(value: string | null | undefined, fallback: T): T {
  if (!value) {
    return fallback;
  }
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function parseJsonArray(value: string | null | undefined) {
  return parseJsonText<string[]>(value, []);
}
