"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GRADUATION, journey } from "@/data/journey";

const X = (t: number) => (t - 2024) * 2.2;
const BEND = 0.4; // dalın ayrılma/birleşme süresi (yıl)
const LANES = { main: 0, internship: 1.35, collbrai: -1.35 } as const;
const smooth = (v: number) => {
  const t = Math.min(1, Math.max(0, v));
  return t * t * (3 - 2 * t);
};

/** Her kaydın grafikteki commit noktası. */
const commits = journey.map((item) => {
  const lane = LANES[item.branch];
  const t = item.branch === "main" ? item.start : item.start + BEND;
  return { item, pos: new THREE.Vector3(X(t), lane, -lane * 0.5) };
});

type Props = {
  /** 0..journey.length: kaçıncı commit'te olunduğu; son adım genel görünümdür. */
  stepRef: React.RefObject<number>;
  nowYear: number;
  graduationLabel: string;
  onUnsupported: () => void;
};

export default function GitScene({ stepRef, nowYear, graduationLabel, onUnsupported }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const labels = useRef(new Map<string, HTMLElement>());

  useEffect(() => {
    const container = containerRef.current;
    const host = hostRef.current;
    if (!container || !host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      onUnsupported();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(o: T) => {
      disposables.push(o);
      return o;
    };
    const fg = new THREE.Color();
    const readTheme = () => fg.set(getComputedStyle(container).color);
    readTheme();

    // imlecin ilerisindeki her şey kesilir: dallar kaydırdıkça "çizilir"
    renderer.localClippingEnabled = true;
    const clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.5)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const dot = keep(new THREE.CanvasTexture(canvas));

    // --- dallar ---
    const branchPoints = (lane: number, from: number, to: number, merges: boolean) =>
      Array.from({ length: 90 }, (_, i) => {
        const t = from + ((to - from) * i) / 89;
        const y = lane * smooth((t - from) / BEND) * (merges ? smooth((to - t) / BEND) : 1);
        return new THREE.Vector3(X(t), y, -y * 0.5);
      });
    const curves: { curve: THREE.CatmullRomCurve3; color: string }[] = [];
    const addTube = (points: THREE.Vector3[], color: string) => {
      const curve = new THREE.CatmullRomCurve3(points);
      curves.push({ curve, color });
      const geo = keep(new THREE.TubeGeometry(curve, 160, 0.035, 8, false));
      const mat = keep(new THREE.MeshBasicMaterial({ color, clippingPlanes: [clip] }));
      scene.add(new THREE.Mesh(geo, mat));
    };
    const [school, intern, uni, work] = journey;
    addTube([new THREE.Vector3(X(school.start), 0, 0), new THREE.Vector3(X(uni.start), 0, 0)], school.color);
    addTube([new THREE.Vector3(X(uni.start), 0, 0), new THREE.Vector3(X(nowYear), 0, 0)], uni.color);
    addTube(branchPoints(LANES.internship, intern.start, intern.end!, true), intern.color);
    addTube(branchPoints(LANES.collbrai, work.start, Math.max(nowYear, work.start + BEND * 2), false), work.color);

    // henüz yaşanmamış kısım: kesik çizgi
    const futureGeo = keep(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(X(nowYear), 0, 0), new THREE.Vector3(X(GRADUATION), 0, 0)]));
    const futureMat = keep(new THREE.LineDashedMaterial({ color: fg, dashSize: 0.18, gapSize: 0.14, transparent: true, opacity: 0.5, clippingPlanes: [clip] }));
    const future = new THREE.Line(futureGeo, futureMat);
    future.computeLineDistances();
    scene.add(future);

    // --- commit düğümleri ---
    const sphere = keep(new THREE.SphereGeometry(1, 24, 24));
    const nodes = commits.map(({ item, pos }) => {
      const core = new THREE.Mesh(sphere, keep(new THREE.MeshBasicMaterial({ color: item.color })));
      core.position.copy(pos);
      const halo = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: dot, color: item.color, transparent: true, depthWrite: false })));
      halo.position.copy(pos);
      scene.add(core, halo);
      return { core, halo };
    });
    const ring = keep(new THREE.TorusGeometry(0.15, 0.022, 8, 40));
    const gradNode = new THREE.Mesh(ring, keep(new THREE.MeshBasicMaterial({ color: fg, transparent: true, opacity: 0.6, clippingPlanes: [clip] })));
    gradNode.position.set(X(GRADUATION), 0, 0);
    const headY = LANES.collbrai;
    const head = new THREE.Mesh(ring, keep(new THREE.MeshBasicMaterial({ color: work.color, clippingPlanes: [clip] })));
    head.position.set(X(Math.max(nowYear, work.start + BEND * 2)), headY, -headY * 0.5);
    scene.add(gradNode, head);

    // --- akan ışıklar ---
    const perCurve = 4;
    const pulsePos = new Float32Array(curves.length * perCurve * 3);
    const pulseGeo = keep(new THREE.BufferGeometry());
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
    const tmp = new THREE.Color();
    pulseGeo.setAttribute("color", new THREE.Float32BufferAttribute(curves.flatMap((c) => {
      tmp.set(c.color);
      return Array.from({ length: perCurve }, () => [tmp.r, tmp.g, tmp.b]).flat();
    }), 3));
    const pulseMat = keep(new THREE.PointsMaterial({ size: 0.3, map: dot, vertexColors: true, transparent: true, depthWrite: false, clippingPlanes: [clip] }));
    const pulses = new THREE.Points(pulseGeo, pulseMat);
    pulses.frustumCulled = false;
    scene.add(pulses);

    // --- yıl çizgileri ---
    const years = Array.from({ length: 9 }, (_, i) => 2020 + i);
    const tickGeo = keep(new THREE.BufferGeometry().setFromPoints(years.flatMap((y) => [new THREE.Vector3(X(y), -1.9, -1), new THREE.Vector3(X(y), 2.1, -1)])));
    const tickMat = keep(new THREE.LineBasicMaterial({ color: fg, transparent: true, opacity: 0.08 }));
    scene.add(new THREE.LineSegments(tickGeo, tickMat));

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const mo = new MutationObserver(() => {
      readTheme();
      futureMat.color.copy(fg);
      tickMat.color.copy(fg);
      (gradNode.material as THREE.MeshBasicMaterial).color.copy(fg);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(container);

    const stops = commits.map((c) => c.pos.x);
    const last = stops.length - 1;
    let step = stepRef.current;
    let prev = performance.now();
    let time = 0;
    let raf = 0;
    const v = new THREE.Vector3();

    const place = (key: string, pos: THREE.Vector3, shown: boolean) => {
      const el = labels.current.get(key);
      if (!el) return;
      v.copy(pos).project(camera);
      el.style.transform = `translate3d(${(v.x * 0.5 + 0.5) * container.clientWidth}px, ${(-v.y * 0.5 + 0.5) * container.clientHeight}px, 0)`;
      el.style.opacity = shown ? "1" : "0";
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      if (!visible || document.hidden) return;
      time += dt;
      step += (stepRef.current - step) * (1 - Math.exp(-dt * 6));

      const i = Math.min(last - 1, Math.max(0, Math.floor(step)));
      const walk = THREE.MathUtils.lerp(stops[i], stops[i + 1], smooth(Math.min(1, step - i)));
      const overview = smooth(step - last);
      const cursor = THREE.MathUtils.lerp(walk, X(GRADUATION) + 0.3, overview);
      // son commit'te HEAD de görünsün
      const reveal = cursor + 1.2 * smooth(step - (last - 1));
      clip.constant = reveal + 0.06;

      const mid = (X(journey[0].start) + X(GRADUATION)) / 2;
      const half = (X(GRADUATION) - X(journey[0].start)) / 2 + 0.9;
      const tan = Math.tan((camera.fov * Math.PI) / 360);
      const cx = THREE.MathUtils.lerp(walk, mid, overview);
      const near = Math.max(10.5, 5.5 / (tan * camera.aspect));
      const dist = THREE.MathUtils.lerp(near, Math.max(near, half / (tan * camera.aspect)), overview);
      const side = 1 - overview;
      // kamera tam karşıdan bakar (dönüş yok): yatay ve dikey çizgiler düz kalır
      const camY = THREE.MathUtils.lerp(-0.2, -0.65, overview);
      camera.position.set(cx + 0.2 * side, camY, dist);
      camera.updateMatrixWorld();

      nodes.forEach(({ core, halo }, k) => {
        const reached = commits[k].pos.x <= cursor + 0.1;
        const active = reached && k === Math.round(Math.min(step, last));
        core.visible = halo.visible = reached;
        core.scale.setScalar(active ? 0.17 : 0.11);
        halo.scale.setScalar((active ? 1.25 : 0.6) + 0.1 * Math.sin(time * 2));
        place(commits[k].item.id, commits[k].pos, reached);
      });
      head.scale.setScalar(1 + 0.18 * Math.sin(time * 3));
      place("head", head.position, head.position.x <= reveal + 0.1);
      place("graduation", gradNode.position, gradNode.position.x <= reveal + 0.1);
      years.forEach((y) => place(`y${y}`, v.set(X(y), -1.9, -1).clone(), true));

      curves.forEach((c, ci) => {
        for (let k = 0; k < perCurve; k++) {
          const p = c.curve.getPointAt((time * 0.09 + k / perCurve) % 1);
          pulsePos.set([p.x, p.y, p.z], (ci * perCurve + k) * 3);
        }
      });
      pulseGeo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };
    resize();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      io.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [stepRef, nowYear, onUnsupported]);

  const setLabel = (key: string) => (el: HTMLElement | null) => {
    if (el) labels.current.set(key, el);
    else labels.current.delete(key);
  };
  const base = "absolute left-0 top-0 whitespace-nowrap opacity-0";

  return (
    <div ref={containerRef} aria-hidden className="absolute inset-0 overflow-hidden text-foreground">
      <div ref={hostRef} className="absolute inset-0" />
      {journey.map((item) => (
        <span key={item.id} ref={setLabel(item.id)} className={base}>
          <span className="block -translate-x-1/2 -translate-y-10 text-xs font-semibold">
            {item.organization}
          </span>
        </span>
      ))}
      <span ref={setLabel("head")} className={base}>
        <span className="block -translate-y-2 translate-x-5 border border-foreground/30 bg-background px-1.5 py-0.5 font-mono text-[10px]">HEAD</span>
      </span>
      <span ref={setLabel("graduation")} className={base}>
        <span className="block -translate-x-1/2 -translate-y-9 text-xs text-foreground/60">{graduationLabel}</span>
      </span>
      {Array.from({ length: 9 }, (_, i) => 2020 + i).map((y) => (
        <span key={y} ref={setLabel(`y${y}`)} className={base}>
          <span className="block -translate-x-1/2 font-mono text-[11px] text-foreground/35">{y}</span>
        </span>
      ))}
    </div>
  );
}
