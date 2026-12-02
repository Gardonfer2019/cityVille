import React, { useEffect, useRef } from 'react';
import { Application, Container, Graphics, Text } from 'pixi.js';
import {
  BUILDINGS_CATALOG,
  CHUNK_SIZE,
  getZoneRequirement,
  GRID_CHUNKS,
  GRID_SIZE
} from '../core/catalog';
import { getMasteryStars, getRoadBitmask, isZoneUnlocked } from '../core/formulas';
import { canPlaceFootprint } from '../core/simulation';
import { useGameStore } from '../store/gameStore';
import { computeDepthZ, gridToIso, isoToGrid } from './isoMath';
import {
  drawAutoRoad,
  drawBadgeVectorIcon,
  drawBuildingArt,
  drawConstructionScaffold,
  drawFarmPlotArt,
  drawObstacleArt,
  WorldBadgeIconKind
} from './proceduralIsoArt';

interface PedestrianAgent {
  gx: number;
  gy: number;
  targetGx: number;
  targetGy: number;
  speed: number;
  color: number;
  isTruck: boolean;
  gfx: Graphics;
}

interface FloatingParticle {
  container: Container;
  vy: number;
  life: number;
  maxLife: number;
}

export const IsoWorldCanvas: React.FC = () => {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let destroyed = false;
    const app = new Application();

    const cam = {
      x: 0,
      y: 0,
      zoom: 0.96,
      hoverGx: 28,
      hoverGy: 28
    };

    const initPixi = async () => {
      await app.init({
        resizeTo: host,
        antialias: true,
        backgroundColor: 0x0ea5e9,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true
      });

      if (destroyed) {
        app.destroy(true);
        return;
      }

      host.innerHTML = '';
      app.canvas.style.touchAction = 'none';
      app.canvas.style.display = 'block';
      host.appendChild(app.canvas);

      const world = new Container();
      const terrainLayer = new Graphics();
      const zoneLabelsLayer = new Container();
      const highlightLayer = new Graphics();
      const depthStage = new Container();
      depthStage.sortableChildren = true;
      const ghostLayer = new Graphics();
      const fxLayer = new Container();

      world.addChild(terrainLayer);
      world.addChild(zoneLabelsLayer);
      world.addChild(highlightLayer);
      world.addChild(depthStage);
      world.addChild(ghostLayer);
      world.addChild(fxLayer);
      app.stage.addChild(world);

      const centerCameraOn = (gx: number, gy: number) => {
        const pt = gridToIso(gx, gy);
        cam.x = app.screen.width / 2 - pt.x * cam.zoom;
        cam.y = app.screen.height / 2 - pt.y * cam.zoom;
      };
      centerCameraOn(28.5, 29);

      let lastRecenterSeq = useGameStore.getState().cameraRecenterSeq;
      let lastTerrainSignature = '';
      let lastEntitiesSignature = '';

      const buildingNodes = new Map<
        string,
        {
          container: Container;
          art: Graphics;
          badge: Container;
          badgeText: Text;
          badgeBg: Graphics;
          sigKey: string;
        }
      >();
      const obstacleNodes = new Map<string, Container>();
      const agents: PedestrianAgent[] = [];
      const particles: FloatingParticle[] = [];

      const trainNode = new Container();
      const trainGfx = new Graphics();
      trainNode.addChild(trainGfx);
      depthStage.addChild(trainNode);

      const shipNode = new Container();
      const shipGfx = new Graphics();
      shipNode.addChild(shipGfx);
      depthStage.addChild(shipNode);

      const rebuildTerrain = () => {
        const st = useGameStore.getState();
        const isVisiting = Boolean(st.visitingNeighborId);
        const unlockedZones = isVisiting
          ? new Set(['1,1', '1,2', '1,3', '2,1', '2,2', '2,3', '3,1', '3,2', '3,3', '4,2', '4,3'])
          : new Set(st.city.unlockedZones);

        terrainLayer.clear();
        zoneLabelsLayer.removeChildren();

        for (let gx = 0; gx < GRID_SIZE; gx++) {
          for (let gy = 0; gy < GRID_SIZE; gy++) {
            const top = gridToIso(gx, gy);
            const right = gridToIso(gx + 1, gy);
            const bottom = gridToIso(gx + 1, gy + 1);
            const left = gridToIso(gx, gy + 1);

            let color = 0x4ade80;
            if (gy >= GRID_SIZE - 3) {
              color = (gx + gy) % 2 === 0 ? 0x0284c7 : 0x0369a1;
            } else if (gy === GRID_SIZE - 4) {
              color = (gx + gy) % 2 === 0 ? 0xfde68a : 0xfcd34d;
            } else if (gy === 1) {
              color = 0x64748b;
            } else {
              const unlocked = isZoneUnlocked(unlockedZones, gx, gy);
              if (unlocked) {
                color = (gx + gy) % 2 === 0 ? 0x58d66c : 0x4cc960;
              } else {
                color = (gx + gy) % 2 === 0 ? 0x2f6f4e : 0x296345;
              }
            }

            terrainLayer
              .poly([top.x, top.y, right.x, right.y, bottom.x, bottom.y, left.x, left.y])
              .fill({ color })
              .stroke({ width: 0.6, color: 0x0f172a, alpha: 0.06 });

            if (gy === 1) {
              const rA = gridToIso(gx, 1.35);
              const rB = gridToIso(gx + 1, 1.35);
              const rC = gridToIso(gx, 1.65);
              const rD = gridToIso(gx + 1, 1.65);
              terrainLayer.moveTo(rA.x, rA.y).lineTo(rB.x, rB.y).stroke({ width: 2, color: 0xe2e8f0 });
              terrainLayer.moveTo(rC.x, rC.y).lineTo(rD.x, rD.y).stroke({ width: 2, color: 0xe2e8f0 });
            }
          }
        }

        if (!isVisiting) {
          for (let cx = 0; cx < GRID_CHUNKS; cx++) {
            for (let cy = 0; cy < GRID_CHUNKS; cy++) {
              const key = `${cx},${cy}`;
              if (unlockedZones.has(key)) continue;
              const adj = [
                `${cx + 1},${cy}`,
                `${cx - 1},${cy}`,
                `${cx},${cy + 1}`,
                `${cx},${cy - 1}`
              ];
              if (!adj.some((k) => unlockedZones.has(k))) continue;

              const cTop = gridToIso(cx * CHUNK_SIZE, cy * CHUNK_SIZE);
              const cRight = gridToIso((cx + 1) * CHUNK_SIZE, cy * CHUNK_SIZE);
              const cBottom = gridToIso((cx + 1) * CHUNK_SIZE, (cy + 1) * CHUNK_SIZE);
              const cLeft = gridToIso(cx * CHUNK_SIZE, (cy + 1) * CHUNK_SIZE);

              terrainLayer
                .poly([cTop.x, cTop.y, cRight.x, cRight.y, cBottom.x, cBottom.y, cLeft.x, cLeft.y])
                .stroke({ width: 2.2, color: 0xfacc15, alpha: 0.6 });

              const req = getZoneRequirement(cx, cy);
              const mid = gridToIso(cx * CHUNK_SIZE + 5, cy * CHUNK_SIZE + 5);
              const sign = new Container();
              sign.position.set(mid.x, mid.y);

              const pill = new Graphics();
              pill
                .roundRect(-92, -23, 184, 46, 11)
                .fill({ color: 0x0f172a, alpha: 0.86 })
                .stroke({ width: 1.8, color: 0xfacc15, alpha: 0.9 });
              drawBadgeVectorIcon(pill, 'scroll', -74, -8, 5.5);
              drawBadgeVectorIcon(pill, 'coin', 24, 10, 5);

              const txt = new Text({
                text: `Expandir ${req.name}\n${req.permitsRequired} Perm.  ·      ${req.coinsRequired}`,
                style: {
                  fontFamily: 'Inter, system-ui, sans-serif',
                  fontSize: 11,
                  fontWeight: '700',
                  align: 'center',
                  fill: 0xfef08a
                }
              });
              txt.anchor.set(0.5);
              txt.x = 6;
              sign.addChild(pill, txt);
              zoneLabelsLayer.addChild(sign);
            }
          }
        }
      };

      const syncEntities = (animPhase: number, forceRebuildArt: boolean) => {
        const st = useGameStore.getState();
        const visitingNeighbor = st.visitingNeighborId
          ? st.city.neighbors.find((n) => n.id === st.visitingNeighborId)
          : null;

        const activeBuildings = visitingNeighbor
          ? visitingNeighbor.buildings.map((nb) => ({
              uid: nb.uid,
              defId: nb.defId,
              x: nb.x,
              y: nb.y,
              level: nb.level,
              state: nb.helpedToday ? ('working' as const) : ('ready' as const),
              stateStartedAt: 0,
              stateEndsAt: 0,
              connectedToRoad: true,
              cropId: nb.defId === 'farm_plot' ? ('wheat' as const) : undefined,
              masteryPoints: 0,
              isPlayerFranchise: nb.isPlayerFranchise
            }))
          : st.city.buildings;

        const activeObstacles = visitingNeighbor ? [] : st.city.obstacles;

        const roadSet = new Set<string>();
        for (const b of activeBuildings) {
          if (b.defId === 'road') roadSet.add(`${b.x},${b.y}`);
        }

        const seenBuildingIds = new Set<string>();
        const now = Date.now();

        for (const b of activeBuildings) {
          const def = BUILDINGS_CATALOG[b.defId];
          if (!def) continue;
          seenBuildingIds.add(b.uid);

          let node = buildingNodes.get(b.uid);
          let created = false;
          if (!node) {
            created = true;
            const container = new Container();
            const art = new Graphics();
            const badge = new Container();
            const badgeBg = new Graphics();
            const badgeText = new Text({
              text: '',
              style: {
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: 11.5,
                fontWeight: '800',
                fill: 0xffffff,
                stroke: { color: 0x0f172a, width: 3 }
              }
            });
            badgeText.anchor.set(0.5);
            badge.addChild(badgeBg, badgeText);
            container.addChild(art, badge);
            depthStage.addChild(container);
            node = { container, art, badge, badgeText, badgeBg, sigKey: '' };
            buildingNodes.set(b.uid, node);
          }

          const origin = gridToIso(b.x, b.y);
          node.container.position.set(origin.x, origin.y);
          node.container.zIndex = computeDepthZ(
            b.x,
            b.y,
            def.width,
            def.height,
            def.isRoad ? -40 : 0
          );

          const isAnimatedArchetype =
            def.visualStyle.archetype === 'wind_turbine' ||
            def.visualStyle.archetype === 'fountain' ||
            def.visualStyle.archetype === 'town_hall' ||
            def.visualStyle.archetype === 'cottage' ||
            def.visualStyle.archetype === 'police' ||
            b.state === 'constructing' ||
            b.state === 'upgrading' ||
            def.id === 'farm_plot';

          if (created || forceRebuildArt || isAnimatedArchetype) {
            node.art.clear();
            if (def.isRoad) {
              const mask = getRoadBitmask(b.x, b.y, roadSet);
              drawAutoRoad(node.art, mask, b.connectedToRoad);
            } else if (b.state === 'constructing' || b.state === 'upgrading') {
              const total = Math.max(1000, b.stateEndsAt - b.stateStartedAt);
              const prog = Math.min(1, Math.max(0, (now - b.stateStartedAt) / total));
              drawConstructionScaffold(node.art, def, b.state === 'upgrading', prog);
            } else if (def.id === 'farm_plot') {
              const total = Math.max(1000, b.stateEndsAt - b.stateStartedAt);
              const prog =
                b.state === 'ready'
                  ? 1
                  : b.state === 'working'
                  ? Math.min(1, Math.max(0, (now - b.stateStartedAt) / total))
                  : 0;
              drawFarmPlotArt(node.art, b.level, b.cropId, prog, b.state === 'ready');
            } else {
              drawBuildingArt(node.art, b.defId, b.level, animPhase);
            }
          }

          // Vector Icon Overhead Status Pill (Zero Emojis!)
          const centerLocal = gridToIso(def.width / 2, def.height / 2);
          const bob = Math.sin(animPhase * 3.5 + b.x) * 3.5;
          const topOffset = def.isRoad ? 14 : def.visualStyle.baseHeight + b.level * 9 + 28;
          node.badge.position.set(centerLocal.x, centerLocal.y - topOffset + bob);

          let badgeLabel = '';
          let pillColor = 0x2563eb;
          let iconKind: WorldBadgeIconKind | null = null;

          if (visitingNeighbor) {
            if (!def.isRoad && b.state === 'ready') {
              const isFran = (b as { isPlayerFranchise?: boolean }).isPlayerFranchise;
              badgeLabel = isFran ? 'Franquicia' : 'Ayudar';
              pillColor = isFran ? 0xd97706 : 0xe11d48;
              iconKind = isFran ? 'franchise' : 'heart';
            }
          } else if (!def.isRoad) {
            if (b.state === 'constructing' || b.state === 'upgrading') {
              const rem = Math.max(0, Math.ceil((b.stateEndsAt - now) / 1000));
              badgeLabel = `${rem}s`;
              pillColor = 0xd97706;
              iconKind = 'hammer';
            } else if (def.requiresRoad && !b.connectedToRoad) {
              badgeLabel = 'Sin Calle';
              pillColor = 0xdc2626;
              iconKind = 'no_road';
            } else if (b.state === 'ready') {
              if (def.id === 'farm_plot' && b.cropId) {
                badgeLabel = 'Cosechar';
                pillColor = 0x16a34a;
                iconKind = 'harvest';
              } else if (def.category === 'residential') {
                badgeLabel = 'Renta';
                pillColor = 0xd97706;
                iconKind = 'coin';
              } else if (def.category === 'business') {
                badgeLabel = 'Cobrar';
                pillColor = 0x059669;
                iconKind = 'coin';
              }
            } else if (b.state === 'out_of_stock') {
              badgeLabel = 'Sin Stock';
              pillColor = 0xdc2626;
              iconKind = 'crate';
            } else if (def.id === 'farm_plot' && b.state === 'idle') {
              badgeLabel = 'Sembrar';
              pillColor = 0x0284c7;
              iconKind = 'sprout';
            } else if (b.level > 1 || getMasteryStars(def, b.masteryPoints) > 0) {
              const stCount = getMasteryStars(def, b.masteryPoints);
              badgeLabel = `Nv.${b.level}`;
              pillColor = 0x1e293b;
              iconKind = stCount > 0 ? 'star' : null;
            }
          }

          const newSig = `${badgeLabel}:${pillColor}:${iconKind ?? 'none'}`;
          if (badgeLabel) {
            node.badge.visible = true;
            if (node.sigKey !== newSig) {
              node.sigKey = newSig;
              node.badgeText.text = badgeLabel;
              node.badgeBg.clear();
              const iconPad = iconKind ? 18 : 0;
              const wPill = Math.max(48, node.badgeText.width + 18 + iconPad);
              node.badgeBg
                .roundRect(-wPill / 2, -12, wPill, 24, 12)
                .fill({ color: pillColor, alpha: 0.94 })
                .stroke({ width: 1.5, color: 0xffffff, alpha: 0.85 });

              if (iconKind) {
                drawBadgeVectorIcon(node.badgeBg, iconKind, -wPill / 2 + 12.5, 0, 5.8);
                node.badgeText.x = 7;
              } else {
                node.badgeText.x = 0;
              }
            }
          } else {
            node.badge.visible = false;
          }
        }

        for (const [uid, node] of buildingNodes.entries()) {
          if (!seenBuildingIds.has(uid)) {
            depthStage.removeChild(node.container);
            node.container.destroy({ children: true });
            buildingNodes.delete(uid);
          }
        }

        const seenObs = new Set<string>();
        for (const obs of activeObstacles) {
          seenObs.add(obs.uid);
          let oNode = obstacleNodes.get(obs.uid);
          if (!oNode) {
            oNode = new Container();
            const g = new Graphics();
            drawObstacleArt(g, obs.kind);
            oNode.addChild(g);
            depthStage.addChild(oNode);
            obstacleNodes.set(obs.uid, oNode);
          }
          const pt = gridToIso(obs.x, obs.y);
          oNode.position.set(pt.x, pt.y);
          oNode.zIndex = computeDepthZ(obs.x, obs.y, 1, 1, -5);
        }
        for (const [uid, oNode] of obstacleNodes.entries()) {
          if (!seenObs.has(uid)) {
            depthStage.removeChild(oNode);
            oNode.destroy({ children: true });
            obstacleNodes.delete(uid);
          }
        }

        const roadArray = Array.from(roadSet).map((s) => {
          const [rx, ry] = s.split(',').map(Number);
          return { rx, ry };
        });
        const desiredAgents = Math.min(18, Math.max(2, Math.floor(roadArray.length / 2)));
        while (agents.length < desiredAgents && roadArray.length > 0) {
          const spawn = roadArray[Math.floor(Math.random() * roadArray.length)];
          const isTruck = agents.length % 5 === 0;
          const colors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xa855f7, 0xec4899];
          const color = colors[agents.length % colors.length];
          const gfx = new Graphics();
          if (isTruck) {
            gfx.roundRect(-8, -11, 16, 10, 3).fill({ color: 0xf8fafc }).stroke({ width: 1.2, color: 0x0284c7 });
            gfx.roundRect(4, -8, 6, 7, 2).fill({ color: 0x38bdf8 });
            gfx.circle(-4, -1, 2.5).fill({ color: 0x1e293b });
            gfx.circle(5, -1, 2.5).fill({ color: 0x1e293b });
          } else {
            gfx.ellipse(0, 0, 3.5, 2).fill({ color: 0x0f172a, alpha: 0.25 });
            gfx.roundRect(-3, -10, 6, 8, 3).fill({ color });
            gfx.circle(0, -13, 3.2).fill({ color: 0xfde68a });
          }
          depthStage.addChild(gfx);
          agents.push({
            gx: spawn.rx + 0.5,
            gy: spawn.ry + 0.5,
            targetGx: spawn.rx + 0.5,
            targetGy: spawn.ry + 0.5,
            speed: isTruck ? 2.1 : 0.9 + Math.random() * 0.4,
            color,
            isTruck,
            gfx
          });
        }
      };

      const activePointers = new Map<number, { x: number; y: number }>();
      let isDragging = false;
      let pointerDownStart = { x: 0, y: 0 };
      let lastPinchDist = 0;
      let lastPaintedRoadKey = '';

      const screenToGrid = (clientX: number, clientY: number) => {
        const rect = app.canvas.getBoundingClientRect();
        const sx = clientX - rect.left;
        const sy = clientY - rect.top;
        const worldX = (sx - cam.x) / cam.zoom;
        const worldY = (sy - cam.y) / cam.zoom;
        return isoToGrid(worldX, worldY);
      };

      const handleTileTap = (gx: number, gy: number) => {
        const st = useGameStore.getState();

        if (st.visitingNeighborId) {
          const neighbor = st.city.neighbors.find((n) => n.id === st.visitingNeighborId);
          if (!neighbor) return;
          if (
            gx >= neighbor.franchiseSlot.x &&
            gx <= neighbor.franchiseSlot.x + 1 &&
            gy >= neighbor.franchiseSlot.y &&
            gy <= neighbor.franchiseSlot.y + 1
          ) {
            st.interactFranchise('bakery');
            return;
          }
          const hit = neighbor.buildings.find((nb) => {
            const def = BUILDINGS_CATALOG[nb.defId];
            if (!def) return false;
            return gx >= nb.x && gx < nb.x + def.width && gy >= nb.y && gy < nb.y + def.height;
          });
          if (hit) {
            if (hit.isPlayerFranchise) {
              st.interactFranchise(hit.defId);
            } else {
              st.helpNeighborAt(hit.uid);
            }
          }
          return;
        }

        if (st.mode === 'build' && st.placingDefId) {
          st.placeAt(gx, gy);
          return;
        }

        if (st.mode === 'move' && st.movingBuildingUid) {
          st.moveSelectedTo(gx, gy);
          return;
        }

        if (gx >= 0 && gy >= 0 && gx < GRID_SIZE && gy < GRID_SIZE) {
          const unlockedSet = new Set(st.city.unlockedZones);
          if (!isZoneUnlocked(unlockedSet, gx, gy)) {
            const cx = Math.floor(gx / CHUNK_SIZE);
            const cy = Math.floor(gy / CHUNK_SIZE);
            st.unlockZone(cx, cy);
            return;
          }
        }

        const hitObs = st.city.obstacles.find((o) => o.x === gx && o.y === gy);
        if (hitObs) {
          st.clearObstacleById(hitObs.uid);
          return;
        }

        const hitBuilding = st.city.buildings.find((b) => {
          const def = BUILDINGS_CATALOG[b.defId];
          if (!def) return false;
          return gx >= b.x && gx < b.x + def.width && gy >= b.y && gy < b.y + def.height;
        });

        if (hitBuilding) {
          if (st.mode === 'demolish') {
            st.demolishAtUid(hitBuilding.uid);
            return;
          }
          if (hitBuilding.defId === 'train_station' && hitBuilding.state !== 'constructing') {
            st.selectBuilding(hitBuilding.uid);
            st.setActiveModal('logistics');
            return;
          }
          if (hitBuilding.defId === 'sea_port' && hitBuilding.state !== 'constructing') {
            st.selectBuilding(hitBuilding.uid);
            st.setActiveModal('logistics');
            return;
          }
          if (
            hitBuilding.state === 'ready' ||
            hitBuilding.state === 'out_of_stock' ||
            (hitBuilding.defId === 'farm_plot' && hitBuilding.state === 'idle')
          ) {
            st.interactEntity(hitBuilding.uid);
            st.selectBuilding(hitBuilding.uid);
          } else {
            st.selectBuilding(hitBuilding.uid);
          }
        } else {
          st.selectBuilding(null);
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        pointerDownStart = { x: e.clientX, y: e.clientY };
        isDragging = false;
        lastPaintedRoadKey = '';

        if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        const gPos = screenToGrid(e.clientX, e.clientY);
        cam.hoverGx = gPos.gx;
        cam.hoverGy = gPos.gy;

        if (!activePointers.has(e.pointerId)) return;
        const prev = activePointers.get(e.pointerId)!;
        const dx = e.clientX - prev.x;
        const dy = e.clientY - prev.y;
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (lastPinchDist > 10) {
            const scaleFactor = dist / lastPinchDist;
            const nextZoom = Math.min(2.1, Math.max(0.42, cam.zoom * scaleFactor));
            const midX = (pts[0].x + pts[1].x) / 2;
            const midY = (pts[0].y + pts[1].y) / 2;
            cam.x = midX - ((midX - cam.x) / cam.zoom) * nextZoom;
            cam.y = midY - ((midY - cam.y) / cam.zoom) * nextZoom;
            cam.zoom = nextZoom;
          }
          lastPinchDist = dist;
          isDragging = true;
          return;
        }

        const totalMoved = Math.hypot(
          e.clientX - pointerDownStart.x,
          e.clientY - pointerDownStart.y
        );

        const st = useGameStore.getState();
        if (st.mode === 'build' && st.placingDefId === 'road' && totalMoved > 6) {
          isDragging = true;
          const rKey = `${gPos.gx},${gPos.gy}`;
          if (rKey !== lastPaintedRoadKey) {
            lastPaintedRoadKey = rKey;
            st.placeAt(gPos.gx, gPos.gy);
          }
          return;
        }

        if (totalMoved > 6) {
          isDragging = true;
        }
        if (isDragging) {
          cam.x += dx;
          cam.y += dy;
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        const wasTracked = activePointers.has(e.pointerId);
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) lastPinchDist = 0;

        if (wasTracked && !isDragging) {
          const { gx, gy } = screenToGrid(e.clientX, e.clientY);
          handleTileTap(gx, gy);
        }
      };

      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        const rect = app.canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const factor = e.deltaY < 0 ? 1.1 : 0.9;
        const nextZoom = Math.min(2.2, Math.max(0.4, cam.zoom * factor));
        cam.x = sx - ((sx - cam.x) / cam.zoom) * nextZoom;
        cam.y = sy - ((sy - cam.y) / cam.zoom) * nextZoom;
        cam.zoom = nextZoom;
      };

      app.canvas.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      app.canvas.addEventListener('wheel', onWheel, { passive: false });

      let animTime = 0;
      app.ticker.add((ticker) => {
        const dt = ticker.deltaMS / 1000;
        animTime += dt;
        const st = useGameStore.getState();

        if (st.cameraRecenterSeq !== lastRecenterSeq) {
          lastRecenterSeq = st.cameraRecenterSeq;
          centerCameraOn(28.5, 29);
        }

        const terrainSig = `${st.visitingNeighborId ?? 'home'}:${st.city.unlockedZones.join('|')}`;
        if (terrainSig !== lastTerrainSignature) {
          lastTerrainSignature = terrainSig;
          rebuildTerrain();
        }

        const entSig = st.visitingNeighborId
          ? `visit:${st.visitingNeighborId}:${st.city.stats.totalNeighborHelps}`
          : st.city.buildings
              .map((b) => `${b.uid}:${b.x},${b.y}:${b.level}:${b.state}:${b.connectedToRoad}`)
              .join(';');
        const forceArt = entSig !== lastEntitiesSignature;
        if (forceArt) lastEntitiesSignature = entSig;

        syncEntities(animTime, forceArt);

        const roadSet = new Set<string>();
        const activeB = st.visitingNeighborId
          ? st.city.neighbors.find((n) => n.id === st.visitingNeighborId)?.buildings ?? []
          : st.city.buildings;
        for (const b of activeB) {
          if (b.defId === 'road') roadSet.add(`${b.x},${b.y}`);
        }

        for (const ag of agents) {
          const dist = Math.hypot(ag.targetGx - ag.gx, ag.targetGy - ag.gy);
          if (dist < 0.08) {
            const cx = Math.floor(ag.gx);
            const cy = Math.floor(ag.gy);
            const candidates = [
              [cx + 1, cy],
              [cx - 1, cy],
              [cx, cy + 1],
              [cx, cy - 1]
            ].filter(([nx, ny]) => roadSet.has(`${nx},${ny}`));
            if (candidates.length > 0) {
              const pick = candidates[Math.floor(Math.random() * candidates.length)];
              ag.targetGx = pick[0] + 0.35 + Math.random() * 0.3;
              ag.targetGy = pick[1] + 0.35 + Math.random() * 0.3;
            }
          } else {
            ag.gx += ((ag.targetGx - ag.gx) / dist) * ag.speed * dt;
            ag.gy += ((ag.targetGy - ag.gy) / dist) * ag.speed * dt;
          }
          const isoPt = gridToIso(ag.gx, ag.gy);
          const hop = ag.isTruck ? 0 : Math.abs(Math.sin(animTime * 9 + ag.gx)) * 2.2;
          ag.gfx.position.set(isoPt.x, isoPt.y - 4 - hop);
          ag.gfx.zIndex = computeDepthZ(ag.gx, ag.gy, 0.2, 0.2, 2);
        }

        trainGfx.clear();
        if (!st.visitingNeighborId && st.city.activeTrain) {
          trainNode.visible = true;
          const tPos = st.city.activeTrain.readyToClaim
            ? 29
            : ((animTime * 4.5) % (GRID_SIZE - 8)) + 4;
          const pt = gridToIso(tPos, 1.5);
          trainNode.position.set(pt.x, pt.y);
          trainNode.zIndex = computeDepthZ(tPos, 1.5, 2, 1, 10);
          trainGfx.roundRect(-28, -22, 56, 20, 5).fill({ color: 0xdc2626 }).stroke({ width: 2, color: 0xfacc15 });
          trainGfx.roundRect(10, -32, 16, 13, 3).fill({ color: 0x1e293b });
          trainGfx.circle(-16, -2, 4).fill({ color: 0x334155 });
          trainGfx.circle(14, -2, 4).fill({ color: 0x334155 });
        } else {
          trainNode.visible = false;
        }

        shipGfx.clear();
        if (!st.visitingNeighborId && st.city.activeShip) {
          shipNode.visible = true;
          const sPos = st.city.activeShip.readyToClaim
            ? 30
            : ((animTime * 3.0) % (GRID_SIZE - 10)) + 5;
          const pt = gridToIso(sPos, GRID_SIZE - 2);
          shipNode.position.set(pt.x, pt.y + Math.sin(animTime * 3) * 3);
          shipNode.zIndex = computeDepthZ(sPos, GRID_SIZE - 2, 3, 2, 10);
          shipGfx.poly([-40, -6, 40, -6, 28, 9, -28, 9]).fill({ color: 0x0f172a });
          shipGfx.roundRect(-22, -20, 18, 14, 2).fill({ color: 0xf97316 });
          shipGfx.roundRect(-2, -22, 20, 16, 2).fill({ color: 0xf8fafc });
        } else {
          shipNode.visible = false;
        }

        highlightLayer.clear();
        ghostLayer.clear();

        if (st.visitingNeighborId) {
          const neighbor = st.city.neighbors.find((n) => n.id === st.visitingNeighborId);
          if (neighbor) {
            const fs = neighbor.franchiseSlot;
            const p0 = gridToIso(fs.x, fs.y);
            const p1 = gridToIso(fs.x + 2, fs.y);
            const p2 = gridToIso(fs.x + 2, fs.y + 2);
            const p3 = gridToIso(fs.x, fs.y + 2);
            highlightLayer
              .poly([p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y])
              .fill({ color: 0xfacc15, alpha: 0.28 + Math.sin(animTime * 4) * 0.1 })
              .stroke({ width: 2.5, color: 0xfacc15 });
          }
        } else {
          if (st.selectedBuildingUid) {
            const sel = st.city.buildings.find((b) => b.uid === st.selectedBuildingUid);
            const selDef = sel ? BUILDINGS_CATALOG[sel.defId] : undefined;
            if (sel && selDef) {
              const p0 = gridToIso(sel.x, sel.y);
              const p1 = gridToIso(sel.x + selDef.width, sel.y);
              const p2 = gridToIso(sel.x + selDef.width, sel.y + selDef.height);
              const p3 = gridToIso(sel.x, sel.y + selDef.height);
              highlightLayer
                .poly([p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y])
                .stroke({ width: 3, color: 0x38bdf8 });

              if (selDef.bonusRadius) {
                const r = selDef.bonusRadius;
                const r0 = gridToIso(sel.x - r, sel.y - r);
                const r1 = gridToIso(sel.x + selDef.width + r, sel.y - r);
                const r2 = gridToIso(sel.x + selDef.width + r, sel.y + selDef.height + r);
                const r3 = gridToIso(sel.x - r, sel.y + selDef.height + r);
                highlightLayer
                  .poly([r0.x, r0.y, r1.x, r1.y, r2.x, r2.y, r3.x, r3.y])
                  .fill({ color: 0x4ade80, alpha: 0.16 })
                  .stroke({ width: 2, color: 0x22c55e, alpha: 0.8 });
              }
            }
          }

          let previewDefId: string | null = null;
          let movingUid: string | undefined;
          if (st.mode === 'build' && st.placingDefId) {
            previewDefId = st.placingDefId;
          } else if (st.mode === 'move' && st.movingBuildingUid) {
            const mb = st.city.buildings.find((b) => b.uid === st.movingBuildingUid);
            if (mb) {
              previewDefId = mb.defId;
              movingUid = mb.uid;
            }
          }

          if (previewDefId) {
            const def = BUILDINGS_CATALOG[previewDefId];
            if (def) {
              const gx = cam.hoverGx;
              const gy = cam.hoverGy;
              const check = canPlaceFootprint(
                st.city,
                gx,
                gy,
                def.width,
                def.height,
                movingUid
              );
              const p0 = gridToIso(gx, gy);
              const p1 = gridToIso(gx + def.width, gy);
              const p2 = gridToIso(gx + def.width, gy + def.height);
              const p3 = gridToIso(gx, gy + def.height);
              const col = check.valid ? 0x22c55e : 0xef4444;
              ghostLayer
                .poly([p0.x, p0.y, p1.x, p1.y, p2.x, p2.y, p3.x, p3.y])
                .fill({ color: col, alpha: 0.35 })
                .stroke({ width: 2.5, color: col });

              if (def.bonusRadius && check.valid) {
                const r = def.bonusRadius;
                const r0 = gridToIso(gx - r, gy - r);
                const r1 = gridToIso(gx + def.width + r, gy - r);
                const r2 = gridToIso(gx + def.width + r, gy + def.height + r);
                const r3 = gridToIso(gx - r, gy + def.height + r);
                ghostLayer
                  .poly([r0.x, r0.y, r1.x, r1.y, r2.x, r2.y, r3.x, r3.y])
                  .fill({ color: 0x4ade80, alpha: 0.14 })
                  .stroke({ width: 1.8, color: 0x4ade80, alpha: 0.7 });
              }
            }
          }
        }

        // Vector-Icon Floating FX Particles!
        const newFX = st.consumeFX();
        for (const item of newFX) {
          const c = new Container();
          const pt = gridToIso(item.worldGridX, item.worldGridY);
          c.position.set(pt.x, pt.y - 26);

          const colorMap: Record<typeof item.kind, number> = {
            coins: 0xfacc15,
            goods: 0x4ade80,
            xp: 0x38bdf8,
            energy: 0xfde047,
            cash: 0x86efac,
            permit: 0xfdba74,
            info: 0xf8fafc,
            warning: 0xef4444
          };

          const iconMap: Record<typeof item.kind, WorldBadgeIconKind | null> = {
            coins: 'coin',
            goods: 'crate',
            xp: 'star',
            energy: 'bolt',
            cash: 'cash',
            permit: 'scroll',
            info: null,
            warning: 'alert'
          };

          const t = new Text({
            text: item.text,
            style: {
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: 14,
              fontWeight: '900',
              fill: colorMap[item.kind],
              stroke: { color: 0x0f172a, width: 3.5 }
            }
          });
          t.anchor.set(0.5);

          const ic = iconMap[item.kind];
          if (ic) {
            const gIcon = new Graphics();
            drawBadgeVectorIcon(gIcon, ic, -t.width / 2 - 10, 0, 6.5);
            t.x = 6;
            c.addChild(gIcon, t);
          } else {
            c.addChild(t);
          }

          fxLayer.addChild(c);
          particles.push({ container: c, vy: -38, life: 0, maxLife: 1.35 });
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          p.container.y += p.vy * dt;
          p.container.alpha = Math.max(0, 1 - Math.pow(p.life / p.maxLife, 1.8));
          if (p.life >= p.maxLife) {
            fxLayer.removeChild(p.container);
            p.container.destroy({ children: true });
            particles.splice(i, 1);
          }
        }

        world.position.set(cam.x, cam.y);
        world.scale.set(cam.zoom);
      });
    };

    initPixi();

    return () => {
      destroyed = true;
      try {
        app.destroy(true);
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  return <div ref={hostRef} className="iso-canvas-host" />;
};
