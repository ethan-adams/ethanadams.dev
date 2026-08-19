<script lang="ts">
  import { onMount } from 'svelte';
  import { projects } from './lib/data/projects';
  import { theme } from './lib/stores/theme';
  import StatusPanel from './lib/StatusPanel.svelte';

  const links = [
    { label: 'Resume', href: '/resume.pdf', icon: 'resume', external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/ethan-p-adams', icon: 'linkedin', external: true },
    { label: 'GitHub', href: 'https://github.com/ethan-adams', icon: 'github', external: true },
    { label: 'Email', href: 'mailto:hello@ethanadams.dev', icon: 'email', external: false },
  ];

  // Inline SVGs so the page stays self-contained. Brand marks are filled; the
  // utility and project glyphs are single-stroke line icons in currentColor.
  const icons: Record<string, string> = {
    resume:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M6 3h8l5 5v11a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M9 13h6M9 17h4"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    github:
      '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.5 11.5 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222 0 1.606-.014 2.898-.014 3.293 0 .322.216.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
    email:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg>',
    draw:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="7" height="5" rx="1"/><rect x="14" y="15" width="7" height="5" rx="1"/><path d="M10 6.5h3.5a2 2 0 0 1 2 2V15"/></svg>',
    mandarin:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12a7.5 7.5 0 0 1-10.9 6.7L4 20.5l1.8-5.4A7.5 7.5 0 1 1 20.5 12z"/><path d="M8.5 11h7M8.5 14h4"/></svg>',
    homesteader:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 10c0 5.5-7 11-7 11s-7-5.5-7-11a7 7 0 0 1 14 0z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    kraken:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 7c1.8 0 1.8 1.8 3.6 1.8S7.9 7 9.7 7s1.8 1.8 3.6 1.8S15.1 7 16.9 7s1.8 1.8 3.6 1.8"/><path d="M2.5 12c1.8 0 1.8 1.8 3.6 1.8S7.9 12 9.7 12s1.8 1.8 3.6 1.8S15.1 12 16.9 12s1.8 1.8 3.6 1.8"/><path d="M2.5 17c1.8 0 1.8 1.8 3.6 1.8S7.9 17 9.7 17s1.8 1.8 3.6 1.8S15.1 17 16.9 17s1.8 1.8 3.6 1.8"/></svg>',
  };

  const year = new Date().getFullYear();

  function hostOf(url: string) {
    return url.replace(/^https?:\/\//, '');
  }

  onMount(() => {
    document.documentElement.setAttribute('data-theme', $theme);
  });

  $effect(() => {
    document.documentElement.setAttribute('data-theme', $theme);
  });
</script>

<header class="topbar">
  <a class="brand" href="/" aria-label="Ethan Adams, home">
    <span class="brand-mark">EA</span>
    <span class="brand-name">Ethan Adams</span>
  </a>
  <button class="theme-toggle" type="button" onclick={() => theme.toggle()} aria-label="Toggle color theme">
    {$theme === 'light' ? 'Dark' : 'Light'}
  </button>
</header>

<main>
  <section class="hero">
    <h1>Ethan Adams</h1>
    <p class="role">Senior software engineer in Golden, Colorado.</p>
    <nav class="hero-links" aria-label="Links">
      {#each links as link}
        <a
          class="link-btn"
          href={link.href}
          target={link.external ? '_blank' : undefined}
          rel={link.external ? 'noreferrer' : undefined}
        >
          <span class="icon" aria-hidden="true">{@html icons[link.icon]}</span>
          {link.label}
        </a>
      {/each}
    </nav>
  </section>

  <StatusPanel />

  <section class="projects" aria-labelledby="projects-heading">
    <h2 id="projects-heading">Projects</h2>
    <div class="grid">
      {#each projects as project}
        <a class="card" href={project.url} target="_blank" rel="noreferrer">
          <div class="card-head">
            <span class="card-icon" aria-hidden="true">{@html icons[project.slug]}</span>
            <span class="card-title">
              <h3>{project.name}</h3>
              <span class="tagline">{project.tagline}</span>
            </span>
          </div>
          <p class="card-desc">{project.description}</p>
          <ul class="tags">
            {#each project.stack as tag}
              <li>{tag}</li>
            {/each}
          </ul>
          <span class="card-foot">
            <span class="host">{hostOf(project.url)}</span>
            <span class="open">Open<span class="arrow" aria-hidden="true">→</span></span>
          </span>
        </a>
      {/each}
    </div>
  </section>
</main>

<footer>
  <div class="footer-links">
    <a href="mailto:hello@ethanadams.dev">hello@ethanadams.dev</a>
    <a href="https://www.linkedin.com/in/ethan-p-adams" target="_blank" rel="noreferrer">LinkedIn</a>
    <a href="https://github.com/ethan-adams" target="_blank" rel="noreferrer">GitHub</a>
  </div>
  <span class="copyright">&copy; {year} Ethan Adams</span>
</footer>

<style>
  :global(body) {
    background: var(--board-bg);
    color: var(--on-board);
    font-family: var(--font-sans);
  }

  .topbar {
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--sp-3) clamp(var(--sp-4), 5vw, var(--sp-6));
    background: color-mix(in srgb, var(--board-bg) 82%, transparent);
    border-bottom: 1px solid var(--card-border);
    backdrop-filter: blur(12px);
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
    color: var(--on-board);
    text-decoration: none;
    font-weight: var(--fw-bold);
  }

  .brand-mark {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: var(--r-sm);
    background: var(--accent);
    color: var(--on-accent);
    font-weight: var(--fw-black);
    font-size: var(--fs-md);
    letter-spacing: 0.02em;
  }

  .brand-name {
    font-size: var(--fs-lg);
  }

  .theme-toggle {
    min-width: 72px;
    height: 36px;
    padding: 0 var(--sp-3);
    border: 1px solid var(--card-border);
    border-radius: var(--r-sm);
    background: var(--card-bg);
    color: var(--on-board-dim);
    font: inherit;
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    cursor: pointer;
    transition: color var(--dur) var(--ease), border-color var(--dur) var(--ease);
  }

  .theme-toggle:hover {
    color: var(--on-board);
    border-color: var(--accent);
  }

  main {
    width: min(1080px, calc(100% - 2 * clamp(var(--sp-4), 5vw, var(--sp-6))));
    margin: 0 auto;
  }

  .hero {
    padding: clamp(48px, 12vh, 128px) 0 clamp(40px, 8vh, 72px);
  }

  .hero h1 {
    margin: 0;
    font-size: clamp(44px, 9vw, 84px);
    line-height: 1.02;
    letter-spacing: var(--tracking-tight);
    font-weight: var(--fw-black);
  }

  .role {
    margin: var(--sp-4) 0 0;
    font-size: clamp(18px, 3vw, 22px);
    font-weight: var(--fw-medium);
    color: var(--on-board);
  }

  .hero-links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin-top: var(--sp-5);
  }

  .link-btn {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
    height: 44px;
    padding: 0 var(--sp-4);
    border: 1px solid var(--card-border);
    border-radius: var(--r-sm);
    background: var(--card-bg);
    color: var(--on-board);
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    text-decoration: none;
    transition: border-color var(--dur) var(--ease), transform var(--dur-fast) var(--ease);
  }

  .link-btn:hover {
    border-color: var(--accent);
    transform: translateY(-1px);
  }

  .link-btn .icon {
    display: inline-flex;
    width: 17px;
    height: 17px;
    color: var(--on-board-dim);
  }

  .link-btn:hover .icon {
    color: var(--accent);
  }

  .icon :global(svg),
  .card-icon :global(svg) {
    width: 100%;
    height: 100%;
    display: block;
  }

  .projects {
    padding-bottom: clamp(56px, 10vh, 96px);
  }

  .projects h2 {
    margin: 0 0 var(--sp-5);
    font-size: var(--fs-eyebrow);
    font-weight: var(--fw-black);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--on-board-dim);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--sp-4);
  }

  .card {
    display: flex;
    flex-direction: column;
    padding: var(--sp-5);
    border: 1px solid var(--card-border);
    border-radius: var(--r-lg);
    background: var(--card-bg);
    box-shadow: var(--e-1);
    color: var(--on-board);
    text-decoration: none;
    transition: transform var(--dur) var(--ease), box-shadow var(--dur) var(--ease),
      border-color var(--dur) var(--ease);
  }

  .card:hover {
    transform: translateY(-3px);
    box-shadow: var(--e-2);
    border-color: var(--accent);
  }

  .card-head {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
  }

  .card-icon {
    display: grid;
    place-items: center;
    flex: none;
    width: 42px;
    height: 42px;
    padding: 9px;
    border-radius: var(--r-md);
    background: color-mix(in srgb, var(--accent) 12%, transparent);
    color: var(--accent);
  }

  .card-title {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .card-title h3 {
    margin: 0;
    font-size: 21px;
    font-weight: var(--fw-black);
    letter-spacing: var(--tracking-tight);
  }

  .tagline {
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
    color: var(--accent);
  }

  .card-desc {
    margin: var(--sp-4) 0 var(--sp-4);
    font-size: var(--fs-md);
    line-height: 1.55;
    color: var(--on-board-dim);
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0 0 var(--sp-4);
    padding: 0;
    list-style: none;
  }

  .tags li {
    padding: 4px 9px;
    border: 1px solid var(--card-border);
    border-radius: var(--r-pill);
    font-size: var(--fs-sm);
    font-weight: var(--fw-medium);
    color: var(--on-board-dim);
  }

  .card-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: auto;
    padding-top: var(--sp-3);
    border-top: 1px solid var(--card-border);
    font-size: var(--fs-sm);
    font-weight: var(--fw-bold);
  }

  .host {
    color: var(--on-board-dim);
  }

  .open {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--accent);
  }

  .arrow {
    transition: transform var(--dur) var(--ease);
  }

  .card:hover .arrow {
    transform: translateX(3px);
  }

  footer {
    width: min(1080px, calc(100% - 2 * clamp(var(--sp-4), 5vw, var(--sp-6))));
    margin: 0 auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-3);
    padding: var(--sp-5) 0 clamp(40px, 8vh, 64px);
    border-top: 1px solid var(--card-border);
  }

  .footer-links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-4);
  }

  .footer-links a {
    color: var(--on-board-dim);
    text-decoration: none;
    font-size: var(--fs-md);
    font-weight: var(--fw-bold);
  }

  .footer-links a:hover {
    color: var(--accent);
  }

  .copyright {
    font-size: var(--fs-sm);
    color: var(--on-board-dim);
  }

  @media (max-width: 640px) {
    .grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
