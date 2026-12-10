"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import * as THREE from "three";
import { useI18n } from "@/components/I18nProvider";
import { projects } from "@/data/projects";
import { withLocale } from "@/i18n/withLocale";
import { buildGraph } from "./graph-data";

const graph = buildGraph();
const projectNodes = graph.nodes.filter((n) => n.kind === "project");
const techNodes = graph.nodes.filter((n) => n.kind === "tech");

type Props = {
  activeId: string | null;
  onActive: (id: string | null) => void;
  onSelect: (id: string) => void;
  onUnsupported: () => void;
};

export default function StackGraph({ activeId, onActive, onSelect, onUnsupported }: Props) {
  const { locale } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef(new Map<string, HTMLElement>());
  const activeRef = useRef(activeId);
  const cbRef = useRef({ onActive, onSelect });

  useEffect(() => {
    activeRef.current = activeId;
    cbRef.current = { onActive, onSelect };
  });

  useEffect(() => {
    const container = containerRef.current;
    const host = canvasHostRef.current;
    if (!container || !host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    } catch {
      onUnsupported();
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    const group = new THREE.Group();
    scene.add(group);

    const fg = new THREE.Color();
    const readTheme = () => fg.set(getComputedStyle(container).color);
    readTheme();

    // --- düğümler ---
    const sphere = new THREE.SphereGeometry(1, 20, 20);
    const idx = new Map(graph.nodes.map((n, i) => [n.id, i]));
    const meshes = graph.nodes.map((n) => {
      const mat = new THREE.MeshBasicMaterial({ color: n.kind === "project" ? n.color : fg, transparent: true });
      const m = new THREE.Mesh(sphere, mat);
      m.position.set(...n.position);
      m.scale.setScalar(n.radius);
      group.add(m);
      return m;
    });
    // Tıklama alanını büyütmek için görünmez büyük küreler
    const hitMeshes = projectNodes.map((n) => {
      const m = new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ visible: false }));
      m.position.set(...n.position);
      m.scale.setScalar(0.22);
      m.userData.id = n.id;
      group.add(m);
      return m;
    });

    // --- bağlantılar: her kenar ayrı vurgulanabilsin diye kenar başına bir çizgi ---
    const edges = graph.links.flatMap((l, li) => l.techs.map((t) => ({ li, p: l.project, t })));
    const lineMats: THREE.LineBasicMaterial[] = [];
    const geos: THREE.BufferGeometry[] = [];
    edges.forEach((e) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute([...graph.nodes[e.p].position, ...graph.nodes[e.t].position], 3));
      const mat = new THREE.LineBasicMaterial({ color: graph.nodes[e.p].color, transparent: true, opacity: 0.1 });
      group.add(new THREE.LineSegments(g, mat));
      lineMats.push(mat);
      geos.push(g);
    });
    // teknoloji düğümleri için de tıklanabilir alan
    const techHits = techNodes.map((n) => {
      const m = new THREE.Mesh(sphere, new THREE.MeshBasicMaterial({ visible: false }));
      m.position.set(...n.position);
      m.scale.setScalar(0.13);
      m.userData.id = n.id;
      group.add(m);
      return m;
    });

    // --- yumuşak nokta dokusu (parıltı, darbe, toz için) ---
    const dotCanvas = document.createElement("canvas");
    dotCanvas.width = dotCanvas.height = 64;
    const dctx = dotCanvas.getContext("2d")!;
    const grad = dctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    dctx.fillStyle = grad;
    dctx.fillRect(0, 0, 64, 64);
    const dotTex = new THREE.CanvasTexture(dotCanvas);

    // --- parıltı: proje düğümlerinin arkasında nefes alan halo ---
    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute("position", new THREE.Float32BufferAttribute(projectNodes.flatMap((n) => n.position), 3));
    const haloCol = new THREE.Color();
    haloGeo.setAttribute("color", new THREE.Float32BufferAttribute(projectNodes.flatMap((n) => { haloCol.set(n.color); return [haloCol.r, haloCol.g, haloCol.b]; }), 3));
    const haloMat = new THREE.PointsMaterial({ size: 0.8, map: dotTex, vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
    const halo = new THREE.Points(haloGeo, haloMat);
    halo.frustumCulled = false;
    group.add(halo);

    // --- ışık darbeleri: her bağlantıda akan bir nokta ---
    const edgeList = graph.links.flatMap((l) => l.techs.map((t) => ({ a: graph.nodes[l.project].position, b: graph.nodes[t].position, color: graph.nodes[l.project].color })));
    const pulsePos = new Float32Array(edgeList.length * 3);
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
    pulseGeo.setAttribute("color", new THREE.Float32BufferAttribute(edgeList.flatMap((e) => { haloCol.set(e.color); return [haloCol.r, haloCol.g, haloCol.b]; }), 3));
    const pulseMat = new THREE.PointsMaterial({ size: 0.16, map: dotTex, vertexColors: true, transparent: true, opacity: 0, depthWrite: false });
    const pulses = new THREE.Points(pulseGeo, pulseMat);
    pulses.frustumCulled = false;
    group.add(pulses);
    const phase = edgeList.map((_, i) => (i * 0.61803) % 1);
    const speed = edgeList.map((_, i) => 0.16 + ((i * 7) % 5) * 0.035);

    // --- toz: grafiğin çevresinde ağır dönen küçük noktalar ---
    const dustN = 200;
    const dustArr = new Float32Array(dustN * 3);
    for (let i = 0; i < dustN; i++) {
      const u = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const r = 1.8 + Math.random() * 2.8;
      const s = Math.sqrt(1 - u * u);
      dustArr.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustArr, 3));
    const dustMat = new THREE.PointsMaterial({ size: 0.05, map: dotTex, color: fg, transparent: true, opacity: 0, depthWrite: false });
    const dust = new THREE.Points(dustGeo, dustMat);
    dust.frustumCulled = false;
    scene.add(dust);

    // --- boyut ---
    let baseZ = 8;
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      const tan = Math.tan((camera.fov * Math.PI) / 360);
      const need = 2.95;
      baseZ = Math.max(need / tan, need / (tan * camera.aspect));
      camera.position.z = baseZ;
      camera.updateProjectionMatrix();
      dirty = true;
    };
    let dirty = true;
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // --- etkileşim ---
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const pick = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      // projeler öncelikli
      const hit = ray.intersectObjects(hitMeshes, false)[0] ?? ray.intersectObjects(techHits, false)[0];
      return hit ? (hit.object.userData.id as string) : null;
    };
    const drag = { down: false, moved: false, x: 0, y: 0, sx: 0, sy: 0, rotY: 0, rotX: 0, vel: 0 };
    let prevActiveAtDown: string | null = null;
    const el = renderer.domElement;
    el.style.touchAction = "pan-y"; // dikey kaydırma serbest, yatay sürükleme döndürür
    el.style.cursor = "grab";
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      dirty = true;
      if (drag.down) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag.x = e.clientX;
        drag.y = e.clientY;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) {
          drag.moved = true;
          el.setPointerCapture(e.pointerId);
          el.style.cursor = "grabbing";
        }
        if (drag.moved) {
          drag.rotY += dx * 0.008;
          drag.rotX = Math.max(-0.9, Math.min(0.9, drag.rotX + dy * 0.005));
          drag.vel = dx * 0.008;
          return;
        }
      }
      const id = pick(e);
      if (id && id !== activeRef.current) cbRef.current.onActive(id);
      else if (!id && e.pointerType === "mouse" && activeRef.current) cbRef.current.onActive(null);
      el.style.cursor = !id ? "grab" : id.startsWith("tech:") ? "help" : "pointer";
    };
    const onDown = (e: PointerEvent) => {
      prevActiveAtDown = activeRef.current;
      Object.assign(drag, { down: true, moved: false, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, vel: 0 });
      const id = pick(e);
      if (id) cbRef.current.onActive(id);
    };
    const onUp = () => {
      drag.down = false;
      el.style.cursor = "grab";
    };
    const onClick = (e: MouseEvent) => {
      if (drag.moved) return;
      const id = pick(e as unknown as PointerEvent);
      if (!id || id.startsWith("tech:")) return;
      // Dokunmatikte ilk dokunuş sadece seçer, ikinci dokunuş açar.
      if (prevActiveAtDown !== id && (e as PointerEvent).pointerType === "touch") return;
      cbRef.current.onSelect(id);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick);

    // --- tema değişimini izle ---
    const mo = new MutationObserver(() => {
      readTheme();
      dirty = true;
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // --- görünürlük: ekran dışındayken çizme ---
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(container);

    // --- döngü ---
    const nodeI = graph.nodes.map(() => 0);
    const edgeI = edges.map(() => 0);
    let focus = 0;
    const v = new THREE.Vector3();
    type Box = { x: number; y: number; w: number; h: number };
    const sizes = new Map<string, { w: number; h: number }>();
    const slots = new Map<string, number>();
    const tmp = new THREE.Color();
    let last = performance.now();
    let raf = 0;
    let introT = reduced ? 1 : 0;
    const introStart = performance.now();
    let time = 0;
    let spin = 0;
    const ap = (delay: number) => {
      const t = Math.min(1, Math.max(0, (introT - delay) / 0.4));
      return 1 - Math.pow(1 - t, 3);
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;

      const active = activeRef.current;
      const ai = active ? (idx.get(active) ?? -1) : -1;
      // "platform:mobile" gibi bir seçim, o platformdaki tüm projeleri yakar
      const platform = active?.startsWith("platform:") ? active.slice(9) : null;
      const platformNodes = new Set(
        platform ? projects.filter((p) => p.platform === platform).map((p) => idx.get(p.id)!) : [],
      );
      const litEdges = edges.map((e) => platformNodes.has(e.p) || (ai >= 0 && (e.p === ai || e.t === ai)));
      const litNodes = new Set<number>(ai >= 0 ? [ai] : platformNodes);
      edges.forEach((e, i) => {
        if (litEdges[i]) litNodes.add(e.p).add(e.t);
      });
      let moving = false;
      const k = reduced ? 1 : 1 - Math.exp(-dt * 8);
      const step = (cur: number, target: number) => {
        const next = cur + (target - cur) * k;
        if (Math.abs(next - target) <= 0.002) return target;
        moving = true;
        return next;
      };
      nodeI.forEach((c, i) => (nodeI[i] = step(c, litNodes.has(i) ? 1 : 0)));
      edgeI.forEach((c, i) => (edgeI[i] = step(c, litEdges[i] ? 1 : 0)));
      focus = step(focus, litNodes.size > 0 ? 1 : 0);
      // sürükleme ataleti
      if (!drag.down && Math.abs(drag.vel) > 0.0005) {
        if (reduced) drag.vel = 0;
        else {
          drag.rotY += drag.vel;
          drag.vel *= Math.exp(-dt * 2.5);
        }
      }
      let intro = 0;

      if (!reduced) {
        time += dt;
        if (introT < 1) introT = Math.min(1, (now - introStart) / 3000);
        const ease = 1 - Math.pow(1 - introT, 3);
        intro = (1 - ease) * 2.2;
        camera.position.z = baseZ * (1 + (1 - ease) * 0.7);
        if (!drag.down) spin += dt * 0.12 * (1 - 0.85 * focus);
        dust.rotation.y = -time * 0.03 + pointer.x * 0.15;
        dust.rotation.x = pointer.y * 0.1;
        pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 3));
        pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 3));
        camera.position.x = pointer.x * 0.35;
        camera.lookAt(0, 0, 0);
        moving = true;
      } else if (!dirty && !moving) {
        return;
      }
      group.rotation.y = spin + drag.rotY - intro;
      group.rotation.x = drag.rotX + (reduced ? 0 : pointer.y * 0.25);

      // renk/opaklık
      projectNodes.forEach((n, pi) => {
        const ni = idx.get(n.id)!;
        const m = meshes[ni];
        const i = nodeI[ni];
        const a = ap(pi * 0.07);
        (m.material as THREE.MeshBasicMaterial).opacity = (0.6 + 0.4 * i) * (1 - 0.55 * focus * (1 - i)) * a;
        m.scale.setScalar(n.radius * (1 + 0.5 * i) * a);
      });
      edges.forEach((e, i) => {
        lineMats[i].opacity = (0.1 + 0.75 * edgeI[i]) * ap(e.li * 0.07 + 0.12);
      });
      techNodes.forEach((n) => {
        const ti = idx.get(n.id)!;
        const i = nodeI[ti];
        const mat = meshes[ti].material as THREE.MeshBasicMaterial;
        const ta = ap(0.25 + (ti % 20) * 0.02);
        mat.opacity = (0.3 + 0.7 * i) * ta;
        meshes[ti].scale.setScalar(n.radius * (1 + (ti === ai ? 0.8 * i : 0)) * ta);
        // proje seçiliyse o projenin rengi, teknoloji seçiliyse düz ön plan rengi
        const owner = ai >= 0 && graph.nodes[ai].kind === "project" && litNodes.has(ti) ? graph.nodes[ai].color : null;
        mat.color.copy(fg);
        if (owner) mat.color.lerp(tmp.set(owner), Math.min(1, i * 1.2));
      });

      // parıltı, darbeler, toz
      haloMat.size = 0.8 + 0.12 * Math.sin(time * 1.6);
      haloMat.opacity = 0.3 * ap(0.3);
      pulseMat.opacity = 0.95 * ap(0.5);
      dustMat.color.copy(fg);
      dustMat.opacity = 0.4 * ap(0.1);
      edgeList.forEach((e, i) => {
        const t = (phase[i] + time * speed[i]) % 1;
        pulsePos[i * 3] = e.a[0] + (e.b[0] - e.a[0]) * t;
        pulsePos[i * 3 + 1] = e.a[1] + (e.b[1] - e.a[1]) * t;
        pulsePos[i * 3 + 2] = e.a[2] + (e.b[2] - e.a[2]) * t;
      });
      pulseGeo.attributes.position.needsUpdate = true;

      // etiketler: önce konum ve görünürlük, sonra çakışmasız yerleştirme
      const w = container.clientWidth;
      const h = container.clientHeight;
      group.updateMatrixWorld();
      const items: { id: string; el: HTMLElement; x: number; y: number; project: boolean }[] = [];
      const placed: Box[] = [];
      graph.nodes.forEach((n, i) => {
        const label = labelRefs.current.get(n.id);
        if (!label) return;
        meshes[i].getWorldPosition(v);
        const depth = (camera.position.z - v.z) / (camera.position.z + 2.5);
        v.project(camera);
        const x = (v.x * 0.5 + 0.5) * w;
        const y = (-v.y * 0.5 + 0.5) * h;
        const project = n.kind === "project";
        let opacity: number;
        if (project) {
          const dim = 1 - 0.65 * focus * (1 - nodeI[i]);
          opacity = Math.max(0.35, Math.min(1, depth * 0.9)) * dim * ap(projectNodes.indexOf(n) * 0.07 + 0.1);
        } else {
          opacity = nodeI[i] > 0.5 ? Math.min(1, (nodeI[i] - 0.5) * 2) : 0;
        }
        label.style.opacity = String(opacity);
        // düğüm noktalarının üstüne de yazı gelmesin
        if (project || opacity > 0) placed.push({ x: x - 6, y: y - 6, w: 12, h: 12 });
        if (project || opacity > 0) items.push({ id: n.id, el: label, x, y, project });
      });
      // proje adları önceliklidir
      items.sort((a, b) => Number(b.project) - Number(a.project));
      for (const it of items) {
        let size = sizes.get(it.id);
        if (!size?.w) {
          size = { w: it.el.offsetWidth, h: it.el.offsetHeight };
          sizes.set(it.id, size);
        }
        const { w: lw, h: lh } = size;
        // geniş ekranda proje adı yalnızca dikeyde kayar (kart dönüşümü düğümü solundan bulur)
        const options: [number, number][] = it.project
          ? [
              [14, -9], [14, -27], [14, 9], [14, -43], [14, 25],
              ...(w < 560 ? ([[-14 - lw, -9], [-14 - lw, -27], [-14 - lw, 9], [-lw / 2, 12], [-lw / 2, -30]] as [number, number][]) : []),
            ]
          : [[8, -7], [-8 - lw, -7], [-lw / 2, 8], [-lw / 2, -23], [8, 7], [8, -21], [-8 - lw, 7], [-8 - lw, -21], [-lw / 2, 22], [-lw / 2, -37]];
        const cost = (k: number) => {
          const box = { x: it.x + options[k][0], y: it.y + options[k][1], w: lw, h: lh };
          let c = box.x < 0 || box.y < 0 || box.x + box.w > w || box.y + box.h > h ? lw * lh : 0;
          for (const o of placed) {
            const ox = Math.min(box.x + box.w, o.x + o.w) - Math.max(box.x, o.x);
            const oy = Math.min(box.y + box.h, o.y + o.h) - Math.max(box.y, o.y);
            if (ox > 0 && oy > 0) c += ox * oy;
          }
          return c;
        };
        // titremeyi önlemek için önceki yer boşsa orada kal
        let best = slots.get(it.id) ?? 0;
        // pencere genişleyince seçenek sayısı azalabilir
        if (best >= options.length) best = 0;
        let bestCost = cost(best);
        for (let k = 0; k < options.length && bestCost > 0; k++) {
          const c = cost(k);
          if (c < bestCost) {
            best = k;
            bestCost = c;
          }
        }
        slots.set(it.id, best);
        // hiçbir yere sığmayan teknoloji adı üst üste binmek yerine gizlenir
        if (!it.project && bestCost > 0) {
          it.el.style.opacity = "0";
          continue;
        }
        const [dx, dy] = options[best];
        placed.push({ x: it.x + dx, y: it.y + dy, w: lw, h: lh });
        it.el.style.transform = `translate3d(${it.x + dx}px, ${it.y + dy}px, 0)`;
      }

      renderer.render(scene, camera);
      dirty = false;
    };
    resize();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick);
      sphere.dispose();
      [haloGeo, pulseGeo, dustGeo].forEach((g) => g.dispose());
      [haloMat, pulseMat, dustMat].forEach((m) => m.dispose());
      dotTex.dispose();
      geos.forEach((g) => g.dispose());
      lineMats.forEach((m) => m.dispose());
      meshes.forEach((m) => (m.material as THREE.Material).dispose());
      techHits.forEach((m) => (m.material as THREE.Material).dispose());
      hitMeshes.forEach((m) => (m.material as THREE.Material).dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onUnsupported]);

  const setLabel = (id: string) => (el: HTMLElement | null) => {
    if (el) labelRefs.current.set(id, el);
    else labelRefs.current.delete(id);
  };

  return (
    <div ref={containerRef} className="absolute inset-0 text-foreground">
      <div ref={canvasHostRef} className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {techNodes.map((n) => (
          <span
            key={n.id}
            ref={setLabel(n.id)}
            aria-hidden
            className="absolute left-0 top-0 whitespace-nowrap text-[11px] text-foreground/70 opacity-0"
          >
            {n.label}
          </span>
        ))}
        {projectNodes.map((n) => (
          <Link
            key={n.id}
            ref={setLabel(n.id)}
            data-node={n.id}
            draggable={false}
            href={withLocale(`/projects/${n.id}`, locale)}
            onMouseEnter={() => onActive(n.id)}
            onMouseLeave={() => onActive(null)}
            onFocus={() => onActive(n.id)}
            onBlur={() => onActive(null)}
            className="pointer-events-auto absolute left-0 top-0 whitespace-nowrap text-[13px] font-medium text-foreground outline-offset-4"
          >
            {n.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
