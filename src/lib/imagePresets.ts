/**
 * Responsive image presets, framework-free: the same widths and formats the Astro components pass
 * to <Picture> (ContentImage/EventArt: 480/800/1200; ProgramCard: 400/640/900; StreetMap: 480/640),
 * shared with the Angular image build (scripts/build-images.ts).
 */
export const imagePresets = {
  /** Content photos and default event pictures. */
  photo: { widths: [480, 800, 1200] },
  /** Program card photos. */
  card: { widths: [400, 640, 900] },
  /** Church street maps (640 px wide sources). */
  map: { widths: [480, 640] },
} as const;
export type ImagePreset = keyof typeof imagePresets;

/** Modern formats, in <source> order. */
export const imageFormats = ['avif', 'webp'] as const;

/** Fallback format for the <img>: JPEG stays JPEG; anything else becomes PNG (as Astro does). */
export const fallbackFormat = (sourcePath: string): 'jpg' | 'png' =>
  /\.jpe?g$/i.test(sourcePath) ? 'jpg' : 'png';

export interface ImageCandidate {
  src: string;
  width: number;
}

/** One processed image: what a <picture> needs. Paths are site-absolute (`/_assets/…`). */
export interface ProcessedImage {
  width: number;
  height: number;
  sources: { type: string; srcset: ImageCandidate[] }[];
  fallback: { src: string; srcset: ImageCandidate[] };
}

/** Image build manifest: source path (repo-relative) → preset → processed image. */
export type ImageManifest = Record<string, Partial<Record<ImagePreset, ProcessedImage>>>;

/** `srcset` attribute value. */
export const srcset = (candidates: ImageCandidate[]): string =>
  candidates.map((c) => `${c.src} ${c.width}w`).join(', ');
