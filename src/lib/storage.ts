export function readStored(area: () => Storage, key: string): string | null {
  try {
    return area().getItem(key);
  } catch {
    return null;
  }
}

export function removeStored(area: () => Storage, key: string): void {
  try {
    area().removeItem(key);
  } catch {
    return;
  }
}

export function writeStored(area: () => Storage, key: string, value: string): void {
  try {
    area().setItem(key, value);
  } catch {
    return;
  }
}
