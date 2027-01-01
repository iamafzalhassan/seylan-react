const MISSING_FILE = /dynamically imported module|Importing a module script failed|Unable to preload CSS/;
const SETTLE_MS = 10_000;

export const needsNewVersion = (error: unknown): boolean => isMissingFile(error) && navigator.onLine && !isJustReloaded();

export const isMissingFile = (error: unknown): boolean => error instanceof Error && MISSING_FILE.test(error.message);

const isJustReloaded = (): boolean => performance.now() < SETTLE_MS && performance.getEntriesByType("navigation").some((entry) => entry instanceof PerformanceNavigationTiming && entry.type === "reload");

export const loadNewVersion = (): void => location.reload();
