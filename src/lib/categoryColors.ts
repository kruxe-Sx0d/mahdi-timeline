/**
 * One colour per event category, taken from the `--chart-*` tokens so the
 * palette follows the active theme.
 */
const categoryColors: Record<string, string> = {
  politics: 'var(--chart-1)',
  doctrine: 'var(--chart-2)',
  imamate: 'var(--chart-3)',
  occultation: 'var(--chart-4)',
  community: 'var(--chart-5)',
  scholarship: 'var(--chart-6)',
}

export function categoryColor(categoryId: string): string {
  return categoryColors[categoryId] ?? 'var(--accent)'
}
