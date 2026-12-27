export function formatAdminDate(value?: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatRecipeTime(totalTime?: string): string {
  if (!totalTime) return "-";
  const numeric = Number(totalTime);
  if (Number.isNaN(numeric) || numeric <= 0) return totalTime;

  const hours = Math.floor(numeric / 60);
  const minutes = numeric % 60;
  if (hours > 0 && minutes > 0) return `${hours} j ${minutes} m`;
  if (hours > 0) return `${hours} j`;
  return `${minutes} m`;
}

export function extractYouTubeId(url: string): string | null {
  const patterns = [
    /youtu\.be\/([a-zA-Z0-9_-]+)/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]+)/,
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }

  return null;
}
