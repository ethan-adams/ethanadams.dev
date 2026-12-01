// The status panel reads JSON from another origin. Treat it as untrusted:
// keep only the fields the panel draws, with the types it expects, and cap
// the series length so one bad response cannot break or stall the page.

export type Point = { t: number; v: number };
export type Series = { unit: string; latest: number | null; points: Point[] };
export type Lightsail = {
  name: string;
  state: string | null;
  bundle: string | null;
  region: string | null;
  cpu: Series;
  netIn: Series;
  netOut: Series;
};
export type Metrics = { lightsail: Lightsail; windowMinutes: number; updatedAt: string | null };

export const MAX_POINTS = 2000;
export const MAX_TEXT = 64;
const DEFAULT_WINDOW_MINUTES = 180;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function finite(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function text(value: unknown): string | null {
  return typeof value === 'string' ? value.slice(0, MAX_TEXT) : null;
}

function series(value: unknown): Series {
  const raw = isRecord(value) ? value : {};
  const points: Point[] = [];
  if (Array.isArray(raw.points)) {
    // Keep the newest points when the list is too long.
    for (const p of raw.points.slice(-MAX_POINTS)) {
      if (!isRecord(p)) continue;
      const t = finite(p.t);
      const v = finite(p.v);
      if (t !== null && v !== null) points.push({ t, v });
    }
  }
  return { unit: text(raw.unit) ?? '', latest: finite(raw.latest), points };
}

// Returns a safe copy of the response. Throws when there is nothing usable,
// so the caller shows "metrics unavailable".
export function parseMetrics(data: unknown): Metrics {
  if (!isRecord(data) || !isRecord(data.lightsail)) throw new Error('bad metrics response');
  const ls = data.lightsail;
  const minutes = finite(data.windowMinutes);
  return {
    lightsail: {
      name: text(ls.name) || 'portfolio-backend',
      state: text(ls.state),
      bundle: text(ls.bundle),
      region: text(ls.region),
      cpu: series(ls.cpu),
      netIn: series(ls.netIn),
      netOut: series(ls.netOut),
    },
    windowMinutes: minutes !== null && minutes > 0 ? Math.round(minutes) : DEFAULT_WINDOW_MINUTES,
    updatedAt: text(data.updatedAt),
  };
}
