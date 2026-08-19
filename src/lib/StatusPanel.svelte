<script lang="ts">
  import { onDestroy, onMount } from 'svelte';

  // Static-hub compliant: all client-side. The aggregator Worker does the one
  // privileged thing (AWS-signed Lightsail time series); the browser pings each
  // tool's public /health directly.
  const METRICS_URL = 'https://portfolio-metrics.ethanadams.workers.dev/metrics';
  const HEALTH = [{ key: 'mandarin', label: 'Mandarin', url: 'https://mandarin-backend.ethanadams.workers.dev/health' }];
  const REFRESH_MS = 60_000;

  type Point = { t: number; v: number };
  type Series = { unit: string; latest: number | null; points: Point[] };
  type Lightsail = {
    name: string;
    state: string | null;
    bundle: string | null;
    region: string | null;
    cpu: Series;
    netIn: Series;
    netOut: Series;
  };

  let lightsail = $state<Lightsail | null>(null);
  let windowMinutes = $state(180);
  let updatedAt = $state<string | null>(null);
  let metricsError = $state(false);
  let services = $state(HEALTH.map((h) => ({ key: h.key, label: h.label, up: null as boolean | null })));
  let timer: ReturnType<typeof setInterval>;

  async function loadMetrics() {
    try {
      const res = await fetch(METRICS_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      lightsail = data.lightsail;
      windowMinutes = data.windowMinutes ?? 180;
      updatedAt = data.updatedAt;
      metricsError = false;
    } catch {
      metricsError = true;
    }
  }

  async function loadHealth() {
    services = await Promise.all(
      HEALTH.map(async (h) => {
        try {
          const res = await fetch(h.url, { cache: 'no-store' });
          return { key: h.key, label: h.label, up: res.ok };
        } catch {
          return { key: h.key, label: h.label, up: false };
        }
      }),
    );
  }

  function refresh() {
    void loadMetrics();
    void loadHealth();
  }

  onMount(() => {
    refresh();
    timer = setInterval(refresh, REFRESH_MS);
  });
  onDestroy(() => clearInterval(timer));

  const running = $derived((lightsail?.state ?? '').toLowerCase() === 'running');

  // Build an SVG line + area path (in a WxH viewBox) from a metric series.
  // `headroom` leaves space above the peak so the line isn't pinned to the top.
  function chart(points: Point[] | undefined, W: number, H: number, headroom = 1.6, pad = 4) {
    if (!points || points.length < 2) return null;
    const ts = points.map((p) => p.t);
    const minT = Math.min(...ts);
    const maxT = Math.max(...ts);
    const maxV = Math.max(...points.map((p) => p.v));
    const top = maxV <= 0 ? 1 : maxV * headroom;
    const x = (t: number) => pad + (maxT === minT ? 0 : (t - minT) / (maxT - minT)) * (W - 2 * pad);
    const y = (v: number) => H - pad - (v / top) * (H - 2 * pad);
    const coords = points.map((p) => `${x(p.t).toFixed(1)},${y(p.v).toFixed(1)}`);
    const line = 'M' + coords.join(' L');
    const area = `M${x(minT).toFixed(1)},${(H - pad).toFixed(1)} L` + coords.join(' L') + ` L${x(maxT).toFixed(1)},${(H - pad).toFixed(1)} Z`;
    const last = points[points.length - 1];
    return { line, area, cx: +x(last.t).toFixed(1), cy: +y(last.v).toFixed(1) };
  }

  const cpuChart = $derived(chart(lightsail?.cpu.points, 600, 120, 1.6));
  const netInSpark = $derived(chart(lightsail?.netIn.points, 160, 34, 1.15));
  const netOutSpark = $derived(chart(lightsail?.netOut.points, 160, 34, 1.15));

  function fmtPct(n: number | null | undefined) {
    return n == null ? '—' : `${n.toFixed(1)}%`;
  }
  function fmtBytes(n: number | null | undefined) {
    if (n == null) return '—';
    if (n < 1024) return `${Math.round(n)} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / 1024 / 1024).toFixed(1)} MB`;
  }
  function fmtTime(iso: string | null) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return '';
    }
  }
  function windowLabel(min: number) {
    return min % 60 === 0 ? `${min / 60}h` : `${min}m`;
  }
  function peak(points: Point[] | undefined) {
    return points && points.length ? Math.max(...points.map((p) => p.v)) : null;
  }
</script>

<section class="status" aria-labelledby="status-heading">
  <div class="status-head">
    <h2 id="status-heading">Live status</h2>
    <span class="meta">{updatedAt ? `updated ${fmtTime(updatedAt)}` : ''}</span>
  </div>

  <div class="panel">
    <div class="head-row">
      <span class="box">
        <span class="dot" class:on={running} class:off={!running && !metricsError}></span>
        <span class="box-name">{lightsail?.name ?? 'portfolio-backend'}</span>
        <span class="box-sub">{metricsError ? 'metrics unavailable' : (lightsail?.state ?? '…')}</span>
      </span>
      <ul class="services" aria-label="Service health">
        {#each services as svc (svc.key)}
          <li>
            <span class="dot" class:on={svc.up === true} class:off={svc.up === false}></span>
            <span class="svc-label">{svc.label}</span>
            <span class="svc-state">{svc.up === null ? '…' : svc.up ? 'up' : 'down'}</span>
          </li>
        {/each}
      </ul>
    </div>

    <div class="chart-head">
      <span class="metric-name">CPU</span>
      <span class="metric-now">{fmtPct(lightsail?.cpu.latest)}</span>
      <span class="metric-sub">peak {fmtPct(peak(lightsail?.cpu.points))} · last {windowLabel(windowMinutes)}</span>
    </div>
    <div class="chart">
      {#if cpuChart}
        <svg viewBox="0 0 600 120" preserveAspectRatio="none" role="img" aria-label="CPU over time">
          <path class="area" d={cpuChart.area} />
          <path class="line" d={cpuChart.line} />
          <circle class="pt" cx={cpuChart.cx} cy={cpuChart.cy} r="4" />
        </svg>
      {:else}
        <div class="chart-empty">{metricsError ? 'metrics unavailable' : 'gathering data…'}</div>
      {/if}
    </div>

    <div class="net-row">
      <div class="net">
        <div class="net-head"><span class="metric-name">Net in</span><span class="metric-now sm">{fmtBytes(lightsail?.netIn.latest)}</span></div>
        <svg class="spark" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true">
          {#if netInSpark}<path class="line" d={netInSpark.line} />{/if}
        </svg>
      </div>
      <div class="net">
        <div class="net-head"><span class="metric-name">Net out</span><span class="metric-now sm">{fmtBytes(lightsail?.netOut.latest)}</span></div>
        <svg class="spark" viewBox="0 0 160 34" preserveAspectRatio="none" aria-hidden="true">
          {#if netOutSpark}<path class="line" d={netOutSpark.line} />{/if}
        </svg>
      </div>
    </div>
  </div>
</section>

<style>
  .status {
    padding-bottom: clamp(40px, 7vh, 64px);
  }

  .status-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin-bottom: var(--sp-4);
  }

  .status-head h2 {
    margin: 0;
    font-size: var(--fs-eyebrow);
    font-weight: var(--fw-black);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--on-board-dim);
  }

  .meta {
    font-size: var(--fs-sm);
    color: var(--on-board-dim);
  }

  .panel {
    padding: var(--sp-5);
    border: 1px solid var(--card-border);
    border-radius: var(--r-lg);
    background: var(--card-bg);
    box-shadow: var(--e-1);
  }

  .head-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--sp-3);
    padding-bottom: var(--sp-4);
    border-bottom: 1px solid var(--card-border);
  }

  .box {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
  }

  .box-name {
    font-size: var(--fs-lg);
    font-weight: var(--fw-black);
    letter-spacing: var(--tracking-tight);
  }

  .box-sub {
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
    color: var(--on-board-dim);
  }

  .services {
    display: flex;
    gap: var(--sp-4);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .services li {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
    font-size: var(--fs-md);
  }

  .svc-label {
    font-weight: var(--fw-bold);
  }

  .svc-state {
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
    color: var(--on-board-dim);
  }

  .chart-head {
    display: flex;
    align-items: baseline;
    gap: var(--sp-3);
    margin-top: var(--sp-4);
  }

  .metric-name {
    font-size: var(--fs-sm);
    font-weight: var(--fw-black);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--on-board-dim);
  }

  .metric-now {
    font-size: 26px;
    font-weight: var(--fw-black);
    font-variant-numeric: tabular-nums;
  }

  .metric-now.sm {
    font-size: var(--fs-lg);
  }

  .metric-sub {
    margin-left: auto;
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
    color: var(--on-board-dim);
  }

  .chart {
    margin-top: var(--sp-2);
  }

  .chart svg {
    display: block;
    width: 100%;
    height: 120px;
  }

  .area {
    fill: color-mix(in srgb, var(--accent) 11%, transparent);
    stroke: none;
  }

  .line {
    fill: none;
    stroke: var(--accent);
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }

  .pt {
    fill: var(--accent);
  }

  .chart-empty {
    display: grid;
    place-items: center;
    height: 120px;
    color: var(--on-board-dim);
    font-size: var(--fs-sm);
  }

  .net-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--sp-4);
    margin-top: var(--sp-4);
    padding-top: var(--sp-4);
    border-top: 1px solid var(--card-border);
  }

  .net-head {
    display: flex;
    align-items: baseline;
    gap: var(--sp-2);
    margin-bottom: 4px;
  }

  .spark {
    display: block;
    width: 100%;
    height: 34px;
  }

  .dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    flex: none;
    background: var(--on-board-dim);
  }

  .dot.on {
    background: #3fb950;
    box-shadow: 0 0 0 3px color-mix(in srgb, #3fb950 22%, transparent);
  }

  .dot.off {
    background: #e5534b;
    box-shadow: 0 0 0 3px color-mix(in srgb, #e5534b 22%, transparent);
  }

  @media (max-width: 640px) {
    .net-row {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
