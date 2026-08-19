<script lang="ts">
  import { onDestroy, onMount } from 'svelte';

  // Static-hub compliant: everything here is a client-side fetch. The aggregator
  // Worker does the one privileged thing (AWS-signed Lightsail metrics); the
  // browser pings each tool's public /health directly for up/down.
  const METRICS_URL = 'https://portfolio-metrics.ethanadams.workers.dev/metrics';
  const HEALTH = [{ key: 'mandarin', label: 'Mandarin', url: 'https://mandarin-backend.ethanadams.workers.dev/health' }];
  const REFRESH_MS = 60_000;

  type Lightsail = {
    name: string;
    state: string | null;
    bundle: string | null;
    region: string | null;
    cpuPct: number | null;
    networkInBytes: number | null;
    networkOutBytes: number | null;
  };

  let lightsail = $state<Lightsail | null>(null);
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

  function fmtPct(n: number | null) {
    return n == null ? '—' : `${n.toFixed(1)}%`;
  }
  function fmtBytes(n: number | null) {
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
</script>

<section class="status" aria-labelledby="status-heading">
  <div class="status-head">
    <h2 id="status-heading">Live status</h2>
    <span class="meta">
      auto-refreshes every 60s{updatedAt ? ` · updated ${fmtTime(updatedAt)}` : ''}
    </span>
  </div>

  <div class="panel">
    <div class="box">
      <div class="box-head">
        <span class="dot" class:on={running} class:off={!running && !metricsError} class:unknown={metricsError}></span>
        <span class="box-name">{lightsail?.name ?? 'portfolio-backend'}</span>
        <span class="box-sub">
          {#if metricsError}metrics unavailable{:else}{lightsail?.state ?? '…'}{lightsail?.region ? ` · ${lightsail.region}` : ''}{/if}
        </span>
      </div>
      <dl class="metrics">
        <div><dt>CPU</dt><dd>{fmtPct(lightsail?.cpuPct ?? null)}</dd></div>
        <div><dt>Net in</dt><dd>{fmtBytes(lightsail?.networkInBytes ?? null)}</dd></div>
        <div><dt>Net out</dt><dd>{fmtBytes(lightsail?.networkOutBytes ?? null)}</dd></div>
      </dl>
    </div>

    <ul class="services" aria-label="Service health">
      {#each services as svc (svc.key)}
        <li>
          <span class="dot" class:on={svc.up === true} class:off={svc.up === false} class:unknown={svc.up === null}></span>
          <span class="svc-label">{svc.label}</span>
          <span class="svc-state">{svc.up === null ? '…' : svc.up ? 'up' : 'down'}</span>
        </li>
      {/each}
    </ul>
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
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    gap: var(--sp-4);
    padding: var(--sp-5);
    border: 1px solid var(--card-border);
    border-radius: var(--r-lg);
    background: var(--card-bg);
    box-shadow: var(--e-1);
  }

  .box-head {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    flex-wrap: wrap;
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

  .metrics {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-5);
    margin: var(--sp-4) 0 0;
  }

  .metrics div {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .metrics dt {
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
    color: var(--on-board-dim);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .metrics dd {
    margin: 0;
    font-size: 22px;
    font-weight: var(--fw-black);
    font-variant-numeric: tabular-nums;
  }

  .services {
    display: flex;
    flex-direction: column;
    gap: var(--sp-2);
    margin: 0;
    padding: 0 0 0 var(--sp-4);
    border-left: 1px solid var(--card-border);
    list-style: none;
  }

  .services li {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    font-size: var(--fs-md);
  }

  .svc-label {
    font-weight: var(--fw-bold);
  }

  .svc-state {
    margin-left: auto;
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
    color: var(--on-board-dim);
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

  .dot.unknown {
    background: var(--on-board-dim);
  }

  @media (max-width: 640px) {
    .panel {
      grid-template-columns: minmax(0, 1fr);
    }

    .services {
      padding: var(--sp-4) 0 0;
      border-left: 0;
      border-top: 1px solid var(--card-border);
    }
  }
</style>
