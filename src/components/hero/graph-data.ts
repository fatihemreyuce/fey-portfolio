import { projects } from "@/data/projects";

export type GraphNode = {
  id: string;
  kind: "project" | "tech";
  label: string;
  /** Proje düğümleri için projenin vurgu rengi. */
  color: string;
  position: [number, number, number];
  radius: number;
};

export type Graph = {
  nodes: GraphNode[];
  /** Her proje için, o projenin düğüm indeksi ve teknoloji düğümü indeksleri. */
  links: { project: number; techs: number[] }[];
};

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Projeler ve teknolojilerden küçük bir ağ kurar. Yerleşim, sabit tohumlu bir
 * kuvvet simülasyonuyla bir kez hesaplanır; böylece sunucu ve istemci aynı sonucu görür.
 */
export function buildGraph(): Graph {
  const nodes: GraphNode[] = [];
  const techIndex = new Map<string, number>();
  const links: Graph["links"] = [];

  for (const p of projects) {
    const projectNode = nodes.length;
    nodes.push({
      id: p.id,
      kind: "project",
      label: p.title,
      color: p.accent.from,
      position: [0, 0, 0],
      radius: 0.075,
    });
    const techs: number[] = [];
    for (const t of p.techs) {
      const key = t.name.toLowerCase();
      let idx = techIndex.get(key);
      if (idx === undefined) {
        idx = nodes.length;
        techIndex.set(key, idx);
        nodes.push({ id: `tech:${key}`, kind: "tech", label: t.name, color: t.color, position: [0, 0, 0], radius: 0.035 });
      }
      techs.push(idx);
    }
    links.push({ project: projectNode, techs });
  }

  // --- kuvvet yerleşimi ---
  const rand = rng(42);
  const n = nodes.length;
  const pos = nodes.map(() => {
    const u = rand() * 2 - 1;
    const a = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    return [r * Math.cos(a), u, r * Math.sin(a)];
  });
  const vel = pos.map(() => [0, 0, 0]);
  const edges = links.flatMap((l) => l.techs.map((t) => [l.project, t] as const));

  for (let iter = 0; iter < 400; iter++) {
    const cool = 1 - iter / 400;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pos[i][0] - pos[j][0];
        const dy = pos[i][1] - pos[j][1];
        const dz = pos[i][2] - pos[j][2];
        const d2 = dx * dx + dy * dy + dz * dz + 0.01;
        const f = 0.03 / d2;
        const d = Math.sqrt(d2);
        for (let k = 0; k < 3; k++) {
          const dir = [dx, dy, dz][k] / d;
          vel[i][k] += dir * f;
          vel[j][k] -= dir * f;
        }
      }
    }
    for (const [a, b] of edges) {
      for (let k = 0; k < 3; k++) {
        const d = pos[b][k] - pos[a][k];
        vel[a][k] += d * 0.014;
        vel[b][k] -= d * 0.014;
      }
    }
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 3; k++) {
        vel[i][k] += -pos[i][k] * 0.01;
        vel[i][k] *= 0.82;
        pos[i][k] += vel[i][k] * (0.4 + cool);
      }
    }
  }

  // Merkeze ortala, yarıçapı 2.3'e ölçekle.
  const c = [0, 1, 2].map((k) => pos.reduce((s, p) => s + p[k], 0) / n);
  let maxR = 0;
  for (const p of pos) {
    for (let k = 0; k < 3; k++) p[k] -= c[k];
    maxR = Math.max(maxR, Math.hypot(p[0], p[1], p[2]));
  }
  const scale = 2.5 / (maxR || 1);
  nodes.forEach((node, i) => {
    node.position = [pos[i][0] * scale, pos[i][1] * scale, pos[i][2] * scale];
  });

  return { nodes, links };
}
