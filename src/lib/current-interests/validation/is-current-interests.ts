export function isCurrentInterests(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(
    (item): item is string => typeof item === 'string' && item.trim().length > 0,
  );
}
