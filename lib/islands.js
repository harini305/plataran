import data from '@/data/islands.json';

export const MAP = data;
export const island = (name) => data.islands.find((i) => i.name === name);
// the island chain from Java to Flores (the hero transition uses only these)
export const CHAIN = data.islands.filter((i) => i.chain);

const B = data.bounds;
// longitude/latitude to map coordinates (same projection as scripts/islands.mjs)
export const project = (lon, lat) => [(lon - B.w) * 100, (B.n - lat) * 100];

// A CSS mask in the shape of one island, for photos that open through a coastline
export function islandMask(name) {
  const i = island(name) || island('bali');
  const pad = 2;
  const x = i.cx - i.w / 2 - pad;
  const y = i.cy - i.h / 2 - pad;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x.toFixed(1)} ${y.toFixed(1)} ${(i.w + pad * 2).toFixed(1)} ${(i.h + pad * 2).toFixed(1)}" preserveAspectRatio="none"><path d="${i.d}" fill="#000"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
