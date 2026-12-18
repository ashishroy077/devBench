export const LARGE_PAYLOAD_THRESHOLD_BYTES = 5 * 1024 * 1024; // 5 MB

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), units.length - 1);
  const value = bytes / Math.pow(k, idx);
  return `${value >= 100 || idx === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[idx]}`;
}

export function getByteSize(text: string): number {
  return new TextEncoder().encode(text).length;
}

export function downloadTextFile(content: string, filename: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function readFileAsText(file: File): Promise<{
  text: string;
  sizeBytes: number;
  isLarge: boolean;
}> {
  const text = await file.text();
  return {
    text,
    sizeBytes: file.size,
    isLarge: file.size >= LARGE_PAYLOAD_THRESHOLD_BYTES,
  };
}
