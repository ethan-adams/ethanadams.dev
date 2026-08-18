export type Project = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  stack: string[];
  url: string;
};

// Each tool is its own repo, live on its own subdomain. The hub only links out.
export const projects: Project[] = [
  {
    slug: 'draw',
    name: 'Draw',
    tagline: 'Real-time collaborative canvas',
    description:
      'A shared diagram board. Several people draw on it at once with shapes, text, and connectors that re-route as you move things around. Infinite pan and zoom.',
    stack: ['Go', 'WebSocket', 'Redis', 'Kubernetes'],
    url: 'https://draw.ethanadams.dev',
  },
  {
    slug: 'mandarin',
    name: 'Mandarin Practice',
    tagline: 'Speak and get feedback',
    description:
      'A Mandarin study app with spaced repetition and spoken practice. It listens to your pronunciation and draws your tone against the target so you can see where it drifts.',
    stack: ['Svelte', 'Web Audio', 'WebGPU', 'TypeScript'],
    url: 'https://mandarin.ethanadams.dev',
  },
  {
    slug: 'homesteader',
    name: 'Homesteader',
    tagline: 'Find your county',
    description:
      'An interactive map for comparing US counties on land, climate, connectivity, and safety. Reorder what matters to you and the ranking shifts with it.',
    stack: ['Svelte', 'MapLibre', 'TypeScript'],
    url: 'https://homesteader.ethanadams.dev',
  },
  {
    slug: 'kraken',
    name: 'Kraken Station',
    tagline: 'Dive beneath Titan',
    description:
      "An exploration game about piloting a submersible under Titan's ice and studying alien life through light. Runs entirely in the browser, offline, with graphics and sound generated on the fly.",
    stack: ['Canvas 2D', 'Web Audio', 'JavaScript'],
    url: 'https://kraken.ethanadams.dev',
  },
];
