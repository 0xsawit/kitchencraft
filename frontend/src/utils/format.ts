export function formatDate(value?: string): string {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatRecipeTime(totalTime?: string | number): string {
  if (totalTime === undefined || totalTime === null) return "-";
  const raw = typeof totalTime === "string" ? totalTime.trim() : totalTime;
  if (raw === "") return "-";

  const numeric = Number(raw);
  if (Number.isNaN(numeric)) return String(raw);
  if (numeric <= 0) return "0 m";

  const hours = Math.floor(numeric / 60);
  const minutes = numeric % 60;
  if (hours > 0 && minutes > 0) return `${hours} j ${minutes} m`;
  if (hours > 0) return `${hours} j`;
  return `${minutes} m`;
}

const YOUTUBE_URL_PATTERNS = [
  /youtu\.be\/([a-zA-Z0-9_-]+)/,
  /youtube\.com\/embed\/([a-zA-Z0-9_-]+)/,
  /youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/,
  /youtube\.com\/watch\?(?:[^#]*&)?v=([a-zA-Z0-9_-]+)/,
];

export function extractYouTubeId(url: string): string | null {
  for (const pattern of YOUTUBE_URL_PATTERNS) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}
