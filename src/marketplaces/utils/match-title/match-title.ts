export function normalizeTitle(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function titleMatchesQuery(title: string, query: string): boolean {
  const words = normalizeTitle(query)
    .split(' ')
    .filter((word) => word.length > 1);

  if (words.length === 0) {
    return false;
  }

  const normalized = normalizeTitle(title);
  return words.every((word) => normalized.includes(word));
}
