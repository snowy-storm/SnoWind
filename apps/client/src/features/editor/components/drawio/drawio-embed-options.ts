import type { UrlParameters } from "react-drawio";

/**
 * Force a white diagram page background in both light and dark editor chrome,
 * and disable adaptive colours so exports/previews stay readable.
 */
export const DRAWIO_EDITOR_CONFIGURATION = {
  defaultPageVisible: false,
  defaultPageBackgroundColor: "#ffffff",
  defaultDarkPageBackgroundColor: "#ffffff",
  defaultAdaptiveColors: "none",
  override: true,
};

/**
 * Export as PNG with embedded diagram XML so Word embeds a raster image
 * directly, while Draw.io can still reload the diagram for editing.
 */
export const DRAWIO_EXPORT_OPTIONS = {
  format: "xmlpng" as const,
  scale: 2,
  background: "#ffffff",
  transparent: false,
  keepTheme: false,
};

export const DRAWIO_PNG_FILE_NAME = "diagram.drawio.png";

/** Preview / page surface behind diagrams. */
export const DRAWIO_PREVIEW_BACKGROUND = "#ffffff";

export function isPngDataUrl(dataUrl: string | null | undefined): boolean {
  return typeof dataUrl === "string" && dataUrl.startsWith("data:image/png");
}

export type DrawioLoadExportFormat = "xmlpng" | "xmlsvg";

/** True when the stored diagram is SVG (legacy) rather than xmlpng. */
export function isDrawioSvgSource(
  src: string | null | undefined,
  contentType?: string | null,
): boolean {
  const type = (contentType || "").toLowerCase();
  if (type.includes("svg")) return true;
  if (!src) return false;
  const path = src.split("?")[0].toLowerCase();
  return path.endsWith(".svg");
}

export function getDrawioLoadExportFormat(
  src: string | null | undefined,
  contentType?: string | null,
): DrawioLoadExportFormat {
  return isDrawioSvgSource(src, contentType) ? "xmlsvg" : "xmlpng";
}

export function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result || "") as string);
    reader.onerror = () =>
      reject(reader.error || new Error("Failed to read diagram blob"));
    reader.readAsDataURL(blob);
  });
}

export function getDrawioUrlParameters(
  colorScheme: string,
  saveAndExit: boolean,
): UrlParameters {
  return {
    ui: colorScheme === "light" ? "kennedy" : "dark",
    spin: true,
    libraries: true,
    saveAndExit,
    noSaveBtn: true,
    // Draw.io URL param: pv=0 disables page view by default.
    pv: false,
  } as UrlParameters;
}
