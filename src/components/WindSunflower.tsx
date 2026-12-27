import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Droplet } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import { useCMS } from '../cms/CMSContext';
import crownStage0Src from '../assets/images/sunflower/crown.png';
import crownStage1Src from '../assets/images/sunflower/crown-stage-1.png';
import crownStage2Src from '../assets/images/sunflower/crown-stage-2.png';
import crownStage3Src from '../assets/images/sunflower/crown-stage-3.png';
import crownStage4Src from '../assets/images/sunflower/crown-stage-4.png';
import stalkSrc from '../assets/images/sunflower/stalk.png';
import leafLeftSrc from '../assets/images/sunflower/leaf-left.png';
import leafRightSrc from '../assets/images/sunflower/leaf-right.png';
import petal1Src from '../assets/images/sunflower/petal-1.png';
import petal2Src from '../assets/images/sunflower/petal-2.png';
import petal3Src from '../assets/images/sunflower/petal-3.png';
import petal4Src from '../assets/images/sunflower/petal-4.png';

const CROWN_STAGE_SRCS = [
  crownStage0Src,
  crownStage1Src,
  crownStage2Src,
  crownStage3Src,
  crownStage4Src,
] as const;

const PETAL_SRCS = [petal1Src, petal2Src, petal3Src, petal4Src] as const;

const LIGHT_FILTER =
  'sepia(0.16) hue-rotate(-11deg) saturate(0.78) brightness(0.94) contrast(0.96)';
const DARK_FILTER =
  'sepia(0.20) hue-rotate(-10deg) saturate(0.76) brightness(0.76) contrast(1.06)';

const REF_W = 575;
const REF_H = 800;
const RIGHT_PAD_RATIO = 0.03;

// Exact articulated anchors inside the 575x800 reference space
const STALK_BBOX = { x: 250, y: 455, w: 65, h: 345 };
const CROWN_SIZE = { w: 575, h: 545 };
const CROWN_NECK_PIVOT = { x: 282.5, y: 478 };
const CROWN_DISK_CENTER = { x: 288.7, y: 256.1 };

// Leaf sockets extend inside the stem centerline and draw behind stalk.png so leaves never detach
const LEAF_LEFT_BBOX = { x: 4, y: 500, w: 280, h: 192 };
const LEAF_LEFT_PIVOT_ABS = { x: 277, y: 622 };
const LEAF_LEFT_PIVOT_LOCAL = {
  x: LEAF_LEFT_PIVOT_ABS.x - LEAF_LEFT_BBOX.x,
  y: LEAF_LEFT_PIVOT_ABS.y - LEAF_LEFT_BBOX.y,
};

const LEAF_RIGHT_BBOX = { x: 270, y: 522, w: 300, h: 180 };
const LEAF_RIGHT_PIVOT_ABS = { x: 284, y: 668 };
const LEAF_RIGHT_PIVOT_LOCAL = {
  x: LEAF_RIGHT_PIVOT_ABS.x - LEAF_RIGHT_BBOX.x,
  y: LEAF_RIGHT_PIVOT_ABS.y - LEAF_RIGHT_BBOX.y,
};

const STALK_SLICES = 36;
const MAX_PETALS_DESKTOP = 60;
const MAX_PETALS_MOBILE = 26;
const MAX_WISPS = 16;
const MAX_DROPLETS = 44;
const MAX_SPLASH_BEADS = 44;

// Progressive shedding thresholds (visible seconds on page)
const STAGE_THRESHOLDS_SEC = [0, 18, 40, 68, 100] as const;

interface PetalParticle {
  active: boolean;
  spriteIdx: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  angle: number;
  omega: number;
  tumble: number;
  tumbleSpeed: number;
  swirlPhase: number;
  swirlFreq: number;
  scale: number;
  age: number;
  maxAge: number;
}

interface WindWisp {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  arch: number;
  phase: number;
  alphaMax: number;
  age: number;
  maxAge: number;
}

interface RainDrop {
  active: boolean;
  delay: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  width: number;
  alpha: number;
  targetY: number;
  splashed: boolean;
  rippleAge: number;
}

interface RainSplashBead {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  age: number;
  maxAge: number;
}

interface LoadedImageSlot {
  img: HTMLImageElement;
  loaded: boolean;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function computeStageFromSeconds(sec: number): number {
  for (let s = STAGE_THRESHOLDS_SEC.length - 1; s >= 1; s--) {
    if (sec >= STAGE_THRESHOLDS_SEC[s]) return s;
  }
  return 0;
}

/** Euler cantilever deflection factor u^2*(3-u)/2 from root (y=800, u=0) up to yAbs. */
function stemFlexFactor(yAbs: number): number {
  const stemLen = REF_H - CROWN_NECK_PIVOT.y;
  const u = clamp((REF_H - yAbs) / stemLen, 0, 1.06);
  return 0.5 * u * u * (3 - u);
}

/** Tangent slope angle (radians, clockwise positive) of the cantilever curve at yAbs. */
function stemTangentAngle(yAbs: number, tipBendRefPx: number): number {
  const stemLen = REF_H - CROWN_NECK_PIVOT.y;
  const u = clamp((REF_H - yAbs) / stemLen, 0, 1);
  const slope = (1.5 * u * (2 - u) * tipBendRefPx) / stemLen;
  return Math.atan(slope);
}

export const WindSunflower: React.FC = () => {
  const { theme } = useContext(ThemeContext);
  const { cmsData } = useCMS();
  const isDarkRef = useRef<boolean>(theme === 'dark');

  const [displayStage, setDisplayStage] = useState<number>(0);
  const [isWateringAnim, setIsWateringAnim] = useState<boolean>(false);

  const flowerWrapperRef = useRef<HTMLDivElement | null>(null);
  const flowerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const windCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waterCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const triggerWaterRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isDarkRef.current = theme === 'dark';
  }, [theme]);

  const handleWaterClick = useCallback(() => {
    triggerWaterRef.current?.();
  }, []);

  useEffect(() => {
    const flowerWrapper = flowerWrapperRef.current;
    const flowerCanvas = flowerCanvasRef.current;
    const windCanvas = windCanvasRef.current;
    const waterCanvas = waterCanvasRef.current;
    if (!flowerWrapper || !flowerCanvas || !windCanvas || !waterCanvas) return;

    const flowerCtx = flowerCanvas.getContext('2d');
    const windCtx = windCanvas.getContext('2d');
    const waterCtx = waterCanvas.getContext('2d');
    if (!flowerCtx || !windCtx || !waterCtx) return;

    let isDisposed = false;
    let rafId = 0;

    // 1. Load articulated parts, progressive stages, and detached petal sprites
    const crownSlots: LoadedImageSlot[] = CROWN_STAGE_SRCS.map(() => ({
      img: new Image(),
      loaded: false,
    }));
    const stalkSlot: LoadedImageSlot = { img: new Image(), loaded: false };
    const leafLeftSlot: LoadedImageSlot = { img: new Image(), loaded: false };
    const leafRightSlot: LoadedImageSlot = { img: new Image(), loaded: false };
    const petalSlots: LoadedImageSlot[] = PETAL_SRCS.map(() => ({
      img: new Image(),
      loaded: false,
    }));

    const attachLoader = (slot: LoadedImageSlot, src: string) => {
      slot.img.decoding = 'async';
      slot.img.onload = () => {
        if (isDisposed) return;
        slot.loaded = true;
      };
      slot.img.src = src;
      if (slot.img.complete && slot.img.naturalWidth > 0) {
        slot.loaded = true;
      }
    };

    attachLoader(crownSlots[0], CROWN_STAGE_SRCS[0]);
    attachLoader(stalkSlot, stalkSrc);
    attachLoader(leafLeftSlot, leafLeftSrc);
    attachLoader(leafRightSlot, leafRightSrc);
    for (let s = 1; s < CROWN_STAGE_SRCS.length; s++) {
      attachLoader(crownSlots[s], CROWN_STAGE_SRCS[s]);
    }
    PETAL_SRCS.forEach((src, idx) => attachLoader(petalSlots[idx], src));

    // 2. Viewport & DPR metrics
    const metrics = {
      viewportW: window.innerWidth || 1280,
      viewportH: window.innerHeight || 720,
      windDpr: 1,
      flowerDpr: 1,
      flowerCanvasCssW: 360,
      flowerCanvasCssH: 480,
      flowerVisualW: 260,
      flowerVisualH: 360,
      baseX: 60,
      flowerRectLeft: 960,
      flowerRectTop: 320,
    };

    const syncMetrics = () => {
      const vw = Math.max(320, window.innerWidth || 1280);
      const vh = Math.max(320, window.innerHeight || 720);
      metrics.viewportW = vw;
      metrics.viewportH = vh;

      const dpr = clamp(window.devicePixelRatio || 1, 1, 2);
      metrics.windDpr = dpr;
      metrics.flowerDpr = dpr;

      windCanvas.width = Math.round(vw * dpr);
      windCanvas.height = Math.round(vh * dpr);
      waterCanvas.width = Math.round(vw * dpr);
      waterCanvas.height = Math.round(vh * dpr);

      const wrapperRect = flowerWrapper.getBoundingClientRect();
      const visualW = Math.max(150, wrapperRect.width || (vw < 640 ? 228 : 290));
      const visualH = visualW * (REF_H / REF_W);
      const canvasCssW = Math.max(visualW + 64, flowerCanvas.clientWidth || visualW * 1.48);
      const canvasCssH = visualH;

      metrics.flowerVisualW = visualW;
      metrics.flowerVisualH = visualH;
      metrics.flowerCanvasCssW = canvasCssW;
      metrics.flowerCanvasCssH = canvasCssH;

      const rightPad = visualW * RIGHT_PAD_RATIO;
      metrics.baseX = canvasCssW - visualW - rightPad;

      metrics.flowerRectLeft = wrapperRect.right - canvasCssW;
      metrics.flowerRectTop = wrapperRect.bottom - canvasCssH;

      flowerCanvas.width = Math.round(canvasCssW * dpr);
      flowerCanvas.height = Math.round(canvasCssH * dpr);
    };

    syncMetrics();

    // 3. Fixed-size particle pools
    const petals: PetalParticle[] = Array.from({ length: MAX_PETALS_DESKTOP }, () => ({
      active: false,
      spriteIdx: 0,
      x: 0,
      y: 0,
      z: 0.8,
      vx: 0,
      vy: 0,
      vz: 0,
      angle: 0,
      omega: 0,
      tumble: 0,
      tumbleSpeed: 2,
      swirlPhase: 0,
      swirlFreq: 2,
      scale: 0.25,
      age: 0,
      maxAge: 5,
    }));

    const wisps: WindWisp[] = Array.from({ length: MAX_WISPS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      len: 140,
      arch: 12,
      phase: 0,
      alphaMax: 0.08,
      age: 0,
      maxAge: 2,
    }));

    const droplets: RainDrop[] = Array.from({ length: MAX_DROPLETS }, () => ({
      active: false,
      delay: 0,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      len: 24,
      width: 1.2,
      alpha: 0.55,
      targetY: 0,
      splashed: false,
      rippleAge: 0,
    }));

    const splashBeads: RainSplashBead[] = Array.from({ length: MAX_SPLASH_BEADS }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 1.5,
      alpha: 0.65,
      age: 0,
      maxAge: 0.35,
    }));

    // 4. Simulation state (Right -> Left prevailing wind, scroll-only petal shedding)
    const sim = {
      elapsed: 0,
      activeAgeSec: 0,
      currentStage: 0,
      fromStage: 0,
      toStage: 0,
      stageBlend: 1,

      wind: 0.16,
      gust: 0,
      windDir: -1,
      scrollImpulse: 0,
      burstCooldown: 0,
      wispCooldown: 0,
      ambientPetalCooldown: 0.9,

      // Articulated springs with tight botanical limits
      stemBendPx: 0,
      stemBendVel: 0,
      headLagRad: 0,
      headLagVel: 0,
      leafLeftAngle: 0,
      leafLeftVel: 0,
      leafRightAngle: 0,
      leafRightVel: 0,

      droopFraction: 0,
      isRecovering: false,
      recoveryTimer: 0,
    };

    const getDiskScreenCenter = () => {
      const s = metrics.flowerVisualW / REF_W;
      const tipBendPx = sim.stemBendPx;
      const tipBendRef = tipBendPx / Math.max(0.2, s);
      const neckSlope = stemTangentAngle(CROWN_NECK_PIVOT.y, tipBendRef);
      const headAngle = clamp(
        neckSlope * 0.58 + sim.headLagRad - sim.droopFraction * 0.048,
        -0.12,
        0.12
      );

      const neckX = metrics.flowerRectLeft + metrics.baseX + CROWN_NECK_PIVOT.x * s + tipBendPx;
      const neckY =
        metrics.flowerRectTop +
        CROWN_NECK_PIVOT.y * s +
        (tipBendPx * tipBendPx) / Math.max(120, 2 * (REF_H - CROWN_NECK_PIVOT.y) * s);

      const relX = (CROWN_DISK_CENTER.x - CROWN_NECK_PIVOT.x) * s;
      const relY = (CROWN_DISK_CENTER.y - CROWN_NECK_PIVOT.y) * s;
      const cosA = Math.cos(headAngle);
      const sinA = Math.sin(headAngle);
      return {
        x: neckX + relX * cosA - relY * sinA,
        y: neckY + relX * sinA + relY * cosA,
        scale: s,
      };
    };

    const countActivePetals = (limit: number) => {
      let c = 0;
      for (let i = 0; i < limit; i++) {
        if (petals[i].active) c++;
      }
      return c;
    };

    const emitScrollPetal = (windStrength: number, isAmbient = false, preSeedAge = 0) => {
      const isMobile = metrics.viewportW < 640;
      const limit = isMobile ? MAX_PETALS_MOBILE : MAX_PETALS_DESKTOP;

      let slot: PetalParticle | null = null;
      for (let i = 0; i < limit; i++) {
        if (!petals[i].active) {
          slot = petals[i];
          break;
        }
      }
      if (!slot) {
        let oldest = petals[0];
        for (let i = 1; i < limit; i++) {
          if (petals[i].age > oldest.age) oldest = petals[i];
        }
        slot = oldest;
      }

      const center = getDiskScreenCenter();
      const widthScale = clamp(metrics.viewportW / 1280, 1, 1.85);
      const heightScale = clamp(metrics.viewportH / 800, 1, 1.85);
      const emitTheta = -Math.PI * 0.12 + (Math.random() - 0.5) * Math.PI * 1.55;
      const emitR = (115 + Math.random() * 145) * center.scale;
      const sizeScale = (isMobile ? 0.33 : 0.43) * (0.82 + Math.random() * 0.44);
      const zDepth = 0.58 + Math.random() * 0.72;

      slot.active = true;
      slot.spriteIdx = Math.floor(Math.random() * PETAL_SRCS.length);
      slot.vx = -(120 + windStrength * 280 + Math.random() * 140) * zDepth * widthScale;
      slot.vy = isAmbient
        ? (-55 - windStrength * 65 + (Math.random() - 0.56) * 105) * heightScale
        : (-115 - windStrength * 115 + (Math.random() - 0.65) * 115) * heightScale;
      slot.x =
        center.x +
        Math.cos(emitTheta) * emitR +
        (preSeedAge > 0 ? slot.vx * preSeedAge * 0.75 : 0);
      slot.y = isAmbient
        ? clamp(
            center.y + (Math.random() - 0.65) * 280 * center.scale + (Math.random() - 0.5) * 80,
            60,
            metrics.viewportH - 60
          )
        : center.y + Math.sin(emitTheta) * emitR;
      slot.vz = (Math.random() - 0.5) * 0.18;
      slot.angle = emitTheta + Math.PI * 0.5 + (Math.random() - 0.5) * 0.9;
      slot.omega = (Math.random() - 0.5) * (3.6 + windStrength * 3.8);
      slot.tumble = Math.random() * Math.PI * 2;
      slot.tumbleSpeed = (1.8 + windStrength * 2.4) * (Math.random() < 0.5 ? 1 : -1);
      slot.swirlPhase = Math.random() * Math.PI * 2;
      slot.swirlFreq = 1.7 + Math.random() * 2.1;
      slot.scale = sizeScale;
      slot.age = preSeedAge;
      slot.maxAge = (isAmbient ? 7.2 : 5.4) + Math.random() * 3.8;
    };

    const emitWindWisp = (windStrength: number, stationaryNeutral = false, preSeedAge = 0) => {
      for (let i = 0; i < MAX_WISPS; i++) {
        if (!wisps[i].active) {
          const w = wisps[i];
          const vw = metrics.viewportW;
          const vh = metrics.viewportH;
          const widthScale = clamp(vw / 1280, 1, 1.75);
          const dir = stationaryNeutral ? (Math.random() < 0.5 ? -1 : 1) : -1;
          w.active = true;
          w.x = stationaryNeutral
            ? vw * (0.08 + Math.random() * 0.8)
            : vw * (0.58 + Math.random() * 0.4);
          w.y = vh * (0.14 + Math.random() * 0.72);
          w.vx =
            dir *
            (stationaryNeutral ? 105 + windStrength * 135 : 260 + windStrength * 340) *
            Math.sqrt(widthScale);
          w.vy = -(10 + windStrength * 26);
          w.len =
            (stationaryNeutral
              ? 155 + Math.random() * 110
              : 175 + windStrength * 145 + Math.random() * 75) * widthScale;
          w.arch = (Math.random() - 0.5) * 34;
          w.phase = Math.random() * Math.PI * 2;
          w.alphaMax = clamp(
            (stationaryNeutral ? 0.28 : 0.32) + windStrength * 0.18,
            0.26,
            0.46
          );
          w.age = preSeedAge;
          w.maxAge = stationaryNeutral ? 2.6 + Math.random() * 1.1 : 1.4 + Math.random() * 0.7;
          break;
        }
      }
    };

    // Pre-seed gentle neutral wisps & laptop/desktop petals so mild breeze is visible on load
    const initialWispCount = metrics.viewportW >= 1024 ? 5 : 2;
    for (let i = 0; i < initialWispCount; i++) {
      emitWindWisp(0.28 + (i % 2) * 0.08, true, 0.25 + i * 0.32);
    }
    if (metrics.viewportW >= 1024) {
      emitScrollPetal(0.36, true, 0.45);
      emitScrollPetal(0.32, true, 1.35);
      emitScrollPetal(0.38, true, 2.25);
      emitScrollPetal(0.34, true, 3.05);
    }

    const spawnRainSplash = (x: number, y: number, scale: number) => {
      const count = 2 + Math.floor(Math.random() * 2);
      let spawned = 0;
      for (let i = 0; i < MAX_SPLASH_BEADS && spawned < count; i++) {
        if (!splashBeads[i].active) {
          const sp = splashBeads[i];
          const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.8;
          const speed = (38 + Math.random() * 68) * clamp(scale, 0.7, 1.15);
          sp.active = true;
          sp.x = x;
          sp.y = y;
          sp.vx = Math.cos(angle) * speed - 18;
          sp.vy = Math.sin(angle) * speed;
          sp.size = (1.1 + Math.random() * 1.1) * clamp(scale, 0.75, 1.1);
          sp.alpha = 0.55 + Math.random() * 0.3;
          sp.age = 0;
          sp.maxAge = 0.24 + Math.random() * 0.16;
          spawned++;
        }
      }
    };

    const emitRainShower = () => {
      const center = getDiskScreenCenter();
      const s = center.scale;
      const vw = metrics.viewportW;
      // Wide organic rain band over upper-right sky so drops rain naturally onto petals and leaves
      for (let i = 0; i < MAX_DROPLETS; i++) {
        const d = droplets[i];
        const depth = 0.55 + Math.random() * 0.65;
        const rainZoneMinX = Math.max(vw * 0.38, center.x - 195 * s);
        const rainZoneMaxX = Math.min(vw + 40, center.x + 175 * s);
        const targetX = rainZoneMinX + Math.random() * Math.max(80, rainZoneMaxX - rainZoneMinX);
        const isLowerLeafZone = Math.random() < 0.35;
        const targetY = isLowerLeafZone
          ? center.y + (125 + Math.random() * 145) * s
          : center.y + (-95 + Math.random() * 185) * s;

        d.active = true;
        d.delay = (i / MAX_DROPLETS) * 0.95 + Math.random() * 0.08;
        const fallSpeed = (640 + Math.random() * 280) * depth;
        const windDriftX = -(55 + Math.random() * 45) * depth;
        const startY = -40 - Math.random() * 110;
        const flightTime = (targetY - startY) / fallSpeed;

        d.x = targetX - windDriftX * flightTime;
        d.y = startY;
        d.vx = windDriftX;
        d.vy = fallSpeed;
        d.len = (18 + Math.random() * 20) * depth;
        d.width = (1.0 + Math.random() * 0.7) * (0.78 + depth * 0.3);
        d.alpha = (0.48 + Math.random() * 0.34) * (0.75 + depth * 0.25);
        d.targetY = targetY;
        d.splashed = false;
        d.rippleAge = 0;
      }
    };

    // Expose natural rain shower recovery trigger
    triggerWaterRef.current = () => {
      if (isDisposed) return;
      emitRainShower();

      // Gentle buoyant perk upright after brief rain pat
      sim.stemBendVel += 22;
      sim.headLagVel -= 0.25;
      sim.leafLeftVel += 0.28;
      sim.leafRightVel += 0.26;

      if (sim.currentStage > 0 || sim.activeAgeSec > 2) {
        sim.fromStage = sim.currentStage;
        sim.toStage = 0;
        sim.stageBlend = 0;
        sim.currentStage = 0;
        sim.activeAgeSec = 0;
        sim.isRecovering = true;
        sim.recoveryTimer = 1.35;
        setDisplayStage(0);
        setIsWateringAnim(true);
      }
    };

    // 5. Scroll, wheel, key & touch velocity listeners across all screen sizes and scroll containers
    const readDocScrollY = () =>
      Math.max(
        window.scrollY || window.pageYOffset || 0,
        document.documentElement?.scrollTop || 0,
        document.body?.scrollTop || 0
      );

    let lastScrollY = readDocScrollY();
    let wheelAccum = 0;
    let lastTouchY: number | null = null;
    let lastTouchTime = performance.now();

    const applyScrollMotion = (deltaPx: number) => {
      const absDelta = Math.abs(deltaPx);
      if (absDelta < 1) return;

      const normImpulse = clamp(absDelta / 80, 0.16, 1.0);
      sim.gust = clamp(sim.gust + normImpulse * 0.48, 0, 1.0);
      sim.scrollImpulse = Math.max(sim.scrollImpulse, normImpulse);

      // Gentle restrained bend kick synced to scroll without tearing leaves off stalk
      const sign = deltaPx >= 0 ? -1 : 1;
      sim.stemBendVel += sign * normImpulse * 16;
      sim.leafLeftVel += sign * normImpulse * 0.24;
      sim.leafRightVel += -sign * normImpulse * 0.22;

      const isReduced = reducedMotionQuery.matches;
      // Shed natural swirling petals on scroll/wheel/touch across every viewport size
      if (sim.burstCooldown <= 0) {
        const isMobile = metrics.viewportW < 640;
        const limit = isMobile ? MAX_PETALS_MOBILE : MAX_PETALS_DESKTOP;
        const activeNow = countActivePetals(limit);
        const burstCount = isReduced
          ? clamp(Math.round(1 + normImpulse), 1, 2)
          : clamp(
              Math.round((isMobile ? 1 : 2) + normImpulse * (isMobile ? 2.2 : 4.2)),
              isMobile ? 1 : 2,
              isMobile ? 4 : 6
            );

        for (let b = 0; b < burstCount && activeNow + b < limit; b++) {
          emitScrollPetal(Math.max(sim.scrollImpulse, 0.3));
        }

        if (normImpulse > 0.22 && sim.wispCooldown <= 0) {
          emitWindWisp(normImpulse, false, 0);
          sim.wispCooldown = 0.38;
        }

        sim.burstCooldown = isReduced
          ? lerp(0.28, 0.14, normImpulse)
          : lerp(0.16, 0.06, normImpulse);
        // Active scrolling visibly accelerates withering progression
        sim.activeAgeSec += normImpulse * 2.1;
        syncStageProgress();
      }
    };

    const handleScroll = () => {
      const curY = readDocScrollY();
      const dy = curY - lastScrollY;
      lastScrollY = curY;
      if (Math.abs(dy) >= 1) {
        applyScrollMotion(dy);
      }
    };

    const handleWheel = (e: WheelEvent) => {
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!raw) return;
      const modeScale = e.deltaMode === 1 ? 36 : e.deltaMode === 2 ? 320 : 1;
      const px = raw * modeScale;
      if (wheelAccum !== 0 && Math.sign(px) !== Math.sign(wheelAccum)) {
        wheelAccum = 0;
      }
      wheelAccum += px;
      if (Math.abs(wheelAccum) >= 3) {
        const trigger = wheelAccum;
        wheelAccum = 0;
        applyScrollMotion(trigger);
      }
    };

    const handleKeyScroll = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'PageDown' || e.key === ' ') {
        applyScrollMotion(260);
      } else if (e.key === 'PageUp') {
        applyScrollMotion(-260);
      } else if (e.key === 'ArrowDown') {
        applyScrollMotion(65);
      } else if (e.key === 'ArrowUp') {
        applyScrollMotion(-65);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        lastTouchY = e.touches[0].clientY;
        lastTouchTime = performance.now();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 0 || lastTouchY === null) return;
      const now = performance.now();
      const curY = e.touches[0].clientY;
      const dy = lastTouchY - curY;
      const dtTouch = Math.max(8, now - lastTouchTime);
      lastTouchY = curY;
      lastTouchTime = now;
      const velocityScaled = (dy / dtTouch) * 18;
      if (Math.abs(velocityScaled) >= 3) {
        applyScrollMotion(velocityScaled);
      }
    };

    // 6. Articulated botanical renderer (leaves rendered BEHIND stalk -> locked forever!)
    const drawCrownSprite = (
      slot: LoadedImageSlot,
      alpha: number,
      drawW: number,
      drawH: number
    ) => {
      if (!slot.loaded || alpha <= 0.01) return;
      const imgW = slot.img.naturalWidth || CROWN_SIZE.w;
      const imgH = slot.img.naturalHeight || CROWN_SIZE.h;
      const prevAlpha = flowerCtx.globalAlpha;
      flowerCtx.globalAlpha = prevAlpha * alpha;
      flowerCtx.drawImage(slot.img, 0, 0, imgW, imgH, 0, 0, drawW, drawH);
      flowerCtx.globalAlpha = prevAlpha;
    };

    const drawArticulatedSunflower = (
      tipBendPx: number,
      headLagRad: number,
      leafLAngle: number,
      leafRAngle: number,
      droopFraction: number
    ) => {
      const dpr = metrics.flowerDpr;
      flowerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flowerCtx.imageSmoothingQuality = 'high';
      flowerCtx.clearRect(0, 0, metrics.flowerCanvasCssW, metrics.flowerCanvasCssH);

      const s = metrics.flowerVisualW / REF_W;
      const baseX = metrics.baseX;
      const tipBendRef = tipBendPx / Math.max(0.2, s);
      const neckDropPx =
        (tipBendPx * tipBendPx) / Math.max(120, 2 * (REF_H - CROWN_NECK_PIVOT.y) * s);

      // A) Left leaf FIRST (socket stays cleanly embedded behind green stem bark)
      if (leafLeftSlot.loaded) {
        const lw = LEAF_LEFT_BBOX.w * s;
        const lh = LEAF_LEFT_BBOX.h * s;
        const nodeBendPx = tipBendPx * stemFlexFactor(LEAF_LEFT_PIVOT_ABS.y);
        const nodeDropPx = neckDropPx * stemFlexFactor(LEAF_LEFT_PIVOT_ABS.y);
        const slopeL = stemTangentAngle(LEAF_LEFT_PIVOT_ABS.y, tipBendRef);

        const pivotCanvasX = baseX + LEAF_LEFT_PIVOT_ABS.x * s + nodeBendPx;
        const pivotCanvasY = LEAF_LEFT_PIVOT_ABS.y * s + nodeDropPx;

        const totalAngleL = clamp(slopeL * 0.52 + leafLAngle - droopFraction * 0.025, -0.145, 0.145);
        const foreshortenL = 1 - Math.abs(leafLAngle) * 0.14;

        flowerCtx.save();
        flowerCtx.translate(pivotCanvasX, pivotCanvasY);
        flowerCtx.rotate(totalAngleL);
        flowerCtx.scale(foreshortenL, 1);
        flowerCtx.drawImage(
          leafLeftSlot.img,
          -LEAF_LEFT_PIVOT_LOCAL.x * s,
          -LEAF_LEFT_PIVOT_LOCAL.y * s,
          lw,
          lh
        );
        flowerCtx.restore();
      }

      // B) Right leaf SECOND (socket embedded behind green stem bark)
      if (leafRightSlot.loaded) {
        const rw = LEAF_RIGHT_BBOX.w * s;
        const rh = LEAF_RIGHT_BBOX.h * s;
        const nodeBendPx = tipBendPx * stemFlexFactor(LEAF_RIGHT_PIVOT_ABS.y);
        const nodeDropPx = neckDropPx * stemFlexFactor(LEAF_RIGHT_PIVOT_ABS.y);
        const slopeR = stemTangentAngle(LEAF_RIGHT_PIVOT_ABS.y, tipBendRef);

        const pivotCanvasX = baseX + LEAF_RIGHT_PIVOT_ABS.x * s + nodeBendPx;
        const pivotCanvasY = LEAF_RIGHT_PIVOT_ABS.y * s + nodeDropPx;

        const totalAngleR = clamp(slopeR * 0.52 + leafRAngle + droopFraction * 0.03, -0.145, 0.145);
        const foreshortenR = 1 - Math.abs(leafRAngle) * 0.12;

        flowerCtx.save();
        flowerCtx.translate(pivotCanvasX, pivotCanvasY);
        flowerCtx.rotate(totalAngleR);
        flowerCtx.scale(foreshortenR, 1);
        flowerCtx.drawImage(
          leafRightSlot.img,
          -LEAF_RIGHT_PIVOT_LOCAL.x * s,
          -LEAF_RIGHT_PIVOT_LOCAL.y * s,
          rw,
          rh
        );
        flowerCtx.restore();
      }

      // C) Cantilevered green stalk IN FRONT OF leaf sockets (zero visible joint seams!)
      if (stalkSlot.loaded) {
        const stImgW = stalkSlot.img.naturalWidth || STALK_BBOX.w;
        const stImgH = stalkSlot.img.naturalHeight || STALK_BBOX.h;
        const stDrawW = STALK_BBOX.w * s;
        const stDrawH = STALK_BBOX.h * s;

        for (let i = 0; i < STALK_SLICES; i++) {
          const t0 = i / STALK_SLICES;
          const t1 = (i + 1) / STALK_SLICES;
          const tMid = (t0 + t1) * 0.5;
          const yAbs = STALK_BBOX.y + tMid * STALK_BBOX.h;

          const sy = t0 * stImgH;
          const sh = i === STALK_SLICES - 1 ? stImgH - sy : (t1 - t0) * stImgH;
          const dy = (STALK_BBOX.y + t0 * STALK_BBOX.h) * s + neckDropPx * stemFlexFactor(yAbs);
          const dh =
            i === STALK_SLICES - 1 ? stDrawH - t0 * stDrawH : (t1 - t0) * stDrawH + 0.7;

          const dx = tipBendPx * stemFlexFactor(yAbs);
          flowerCtx.drawImage(
            stalkSlot.img,
            0,
            sy,
            stImgW,
            sh,
            baseX + STALK_BBOX.x * s + dx,
            dy,
            stDrawW,
            dh
          );
        }
      }

      // D) Articulated crown rotated cleanly at neck pivot with gentle posture limit
      const crownDrawW = CROWN_SIZE.w * s;
      const crownDrawH = CROWN_SIZE.h * s;
      const neckSlope = stemTangentAngle(CROWN_NECK_PIVOT.y, tipBendRef);
      const headAngle = clamp(
        neckSlope * 0.68 + headLagRad - droopFraction * 0.048,
        -0.18,
        0.18
      );

      const neckCanvasX = baseX + CROWN_NECK_PIVOT.x * s + tipBendPx;
      const neckCanvasY = CROWN_NECK_PIVOT.y * s + neckDropPx;

      flowerCtx.save();
      flowerCtx.translate(neckCanvasX, neckCanvasY);
      flowerCtx.rotate(headAngle);
      flowerCtx.translate(-CROWN_NECK_PIVOT.x * s, -CROWN_NECK_PIVOT.y * s);

      const fromSlot = crownSlots[sim.fromStage] || crownSlots[0];
      const toSlot = crownSlots[sim.toStage] || crownSlots[0];

      if (sim.stageBlend >= 0.999 || sim.fromStage === sim.toStage) {
        drawCrownSprite(
          toSlot.loaded ? toSlot : crownSlots[0],
          1,
          crownDrawW,
          crownDrawH
        );
      } else {
        drawCrownSprite(
          fromSlot.loaded ? fromSlot : crownSlots[0],
          1 - sim.stageBlend,
          crownDrawW,
          crownDrawH
        );
        if (toSlot.loaded) {
          drawCrownSprite(toSlot, sim.stageBlend, crownDrawW, crownDrawH);
        }
      }
      flowerCtx.restore();
    };

    // 7. Smooth arched atmospheric wind wisps (Right -> Left) & full-viewport flying petals
    const drawWindWisps = (dt: number) => {
      const vw = metrics.viewportW;
      const isDark = isDarkRef.current;

      for (let i = 0; i < MAX_WISPS; i++) {
        const w = wisps[i];
        if (!w.active) continue;
        w.age += dt;
        if (
          w.age >= w.maxAge ||
          (w.vx < 0 && w.x + w.len < -40) ||
          (w.vx > 0 && w.x > vw + 40)
        ) {
          w.active = false;
          continue;
        }
        w.x += w.vx * dt;
        w.y += w.vy * dt + Math.sin(sim.elapsed * 2.2 + w.phase) * 14 * dt;

        const u = w.age / w.maxAge;
        const alpha = Math.sin(Math.PI * u) * w.alphaMax;
        if (alpha <= 0.004) continue;

        const grad = windCtx.createLinearGradient(w.x, w.y, w.x + w.len, w.y);
        const rgb = isDark ? '244, 244, 245' : '112, 100, 84';
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.45, `rgba(${rgb}, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);

        windCtx.strokeStyle = grad;
        windCtx.lineWidth = vw >= 1280 ? 1.75 : 1.45;
        windCtx.lineCap = 'round';
        windCtx.beginPath();
        windCtx.moveTo(w.x, w.y);
        windCtx.bezierCurveTo(
          w.x + w.len * 0.34,
          w.y - w.arch,
          w.x + w.len * 0.68,
          w.y + w.arch * 0.55,
          w.x + w.len,
          w.y + Math.sin(sim.elapsed * 3 + w.phase) * 6
        );
        windCtx.stroke();
      }
    };

    const stepAndDrawPetals = (dt: number) => {
      const vw = metrics.viewportW;
      const vh = metrics.viewportH;
      const isDark = isDarkRef.current;
      const petalLimit = vw < 640 ? MAX_PETALS_MOBILE : MAX_PETALS_DESKTOP;
      const isReducedMotion = reducedMotionQuery.matches;
      const windForce = clamp(
        (isReducedMotion ? sim.wind * 0.42 : sim.wind * 0.72 + sim.scrollImpulse * 0.95 + sim.gust * 0.45),
        0.16,
        1.4
      );

      for (let i = 0; i < petalLimit; i++) {
        const p = petals[i];
        if (!p.active) continue;

        p.age += dt;
        if (p.age >= p.maxAge || p.x < -80 || p.y > vh + 80 || p.y < -120) {
          p.active = false;
          continue;
        }

        const widthScale = clamp(vw / 1280, 1, 1.85);
        const heightScale = clamp(vh / 800, 1, 1.85);
        const swirlX = Math.sin(sim.elapsed * p.swirlFreq + p.swirlPhase) * (34 + windForce * 62);
        const swirlY =
          Math.cos(sim.elapsed * (p.swirlFreq * 0.85) + p.swirlPhase * 1.3) *
          (24 + windForce * 38);

        p.vx += (-windForce * 275 * widthScale + swirlX - p.vx * 0.92) * dt;
        p.vy += (16 + swirlY - windForce * 48 * heightScale - p.vy * 1.02) * dt;
        p.z = clamp(p.z + p.vz * dt, 0.45, 1.3);

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += (p.omega + windForce * 1.1) * dt;
        p.tumble += p.tumbleSpeed * dt;

        const lifeRatio = p.age / p.maxAge;
        const fadeIn = clamp(p.age / 0.22, 0, 1);
        const fadeOut = lifeRatio > 0.72 ? clamp((1 - lifeRatio) / 0.28, 0, 1) : 1;
        const alpha = fadeIn * fadeOut * (isDark ? 0.78 : 0.85);
        if (alpha <= 0.01) continue;

        const slot = petalSlots[p.spriteIdx];
        if (!slot?.loaded) continue;

        const imgW = slot.img.naturalWidth || 37;
        const imgH = slot.img.naturalHeight || 96;
        const drawW = imgW * p.scale * (0.72 + 0.35 * p.z);
        const drawH = imgH * p.scale * (0.72 + 0.35 * p.z);
        const tumbleScaleX = 0.28 + 0.72 * Math.abs(Math.cos(p.tumble));

        windCtx.save();
        windCtx.globalAlpha = alpha;
        windCtx.translate(p.x, p.y);
        windCtx.rotate(p.angle);
        windCtx.scale(tumbleScaleX, 1);
        windCtx.drawImage(slot.img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        windCtx.restore();
      }
    };

    // Soft natural rain shower streaks, micro-splash beads & subtle surface ripples
    const stepAndDrawWater = (dt: number) => {
      const vw = metrics.viewportW;
      const vh = metrics.viewportH;
      const dpr = metrics.windDpr;
      const isDark = isDarkRef.current;

      waterCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      waterCtx.clearRect(0, 0, vw, vh);

      const disk = getDiskScreenCenter();

      for (let i = 0; i < MAX_DROPLETS; i++) {
        const d = droplets[i];
        if (!d.active) continue;

        if (d.delay > 0) {
          d.delay -= dt;
          continue;
        }

        if (!d.splashed) {
          d.x += d.vx * dt;
          d.y += d.vy * dt;

          if (d.y >= d.targetY) {
            d.splashed = true;
            d.rippleAge = 0;
            spawnRainSplash(d.x, d.y, disk.scale);
          } else {
            const speedMag = Math.hypot(d.vx, d.vy) || 1;
            const tailX = d.x - (d.vx / speedMag) * d.len;
            const tailY = d.y - (d.vy / speedMag) * d.len;

            const streakRgb = isDark ? '219, 234, 254' : '74, 134, 184';
            const grad = waterCtx.createLinearGradient(tailX, tailY, d.x, d.y);
            grad.addColorStop(0, `rgba(${streakRgb}, 0)`);
            grad.addColorStop(0.55, `rgba(${streakRgb}, ${(d.alpha * 0.55).toFixed(2)})`);
            grad.addColorStop(1, `rgba(${streakRgb}, ${d.alpha.toFixed(2)})`);

            waterCtx.strokeStyle = grad;
            waterCtx.lineWidth = d.width;
            waterCtx.lineCap = 'round';
            waterCtx.beginPath();
            waterCtx.moveTo(tailX, tailY);
            waterCtx.lineTo(d.x, d.y);
            waterCtx.stroke();
          }
        } else {
          d.rippleAge += dt;
          if (d.rippleAge >= 0.34) {
            d.active = false;
            continue;
          }
          const u = d.rippleAge / 0.34;
          const rOuter = (2.5 + u * 11) * clamp(disk.scale, 0.7, 1.1);
          const alpha = (1 - u) * 0.36;
          const ringRgb = isDark ? '186, 230, 253' : '56, 132, 184';

          waterCtx.save();
          waterCtx.strokeStyle = `rgba(${ringRgb}, ${alpha.toFixed(2)})`;
          waterCtx.lineWidth = 0.9;
          waterCtx.beginPath();
          waterCtx.ellipse(d.x, d.y, rOuter, rOuter * 0.4, 0, 0, Math.PI * 2);
          waterCtx.stroke();
          waterCtx.restore();
        }
      }

      // Fine rain splash micro-beads hopping softly off petals and leaves
      for (let i = 0; i < MAX_SPLASH_BEADS; i++) {
        const sp = splashBeads[i];
        if (!sp.active) continue;
        sp.age += dt;
        if (sp.age >= sp.maxAge) {
          sp.active = false;
          continue;
        }
        sp.vy += 320 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const alpha = (1 - sp.age / sp.maxAge) * sp.alpha;
        const beadRgb = isDark ? '224, 242, 254' : '125, 168, 204';

        waterCtx.fillStyle = `rgba(${beadRgb}, ${alpha.toFixed(2)})`;
        waterCtx.beginPath();
        waterCtx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        waterCtx.fill();
      }
    };

    // 8. Main simulation loop
    let lastTs = performance.now();
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncStageProgress = () => {
      if (sim.isRecovering) return;
      const targetStage = computeStageFromSeconds(sim.activeAgeSec);
      if (targetStage !== sim.currentStage) {
        sim.fromStage = sim.currentStage;
        sim.toStage = targetStage;
        sim.stageBlend = 0;
        sim.currentStage = targetStage;
        setDisplayStage(targetStage);
      }
    };

    const ageIntervalId = window.setInterval(() => {
      if (isDisposed || document.hidden || sim.isRecovering) return;
      sim.activeAgeSec += 1;
      syncStageProgress();
    }, 1000);

    const stepSimulation = (now: number) => {
      if (isDisposed) return;

      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(stepSimulation);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const isReducedMotion = reducedMotionQuery.matches;
      const calmFactor = isReducedMotion ? 0.52 : 1.0;
      sim.elapsed += dt * (isReducedMotion ? 0.72 : 1.0);

      if (sim.burstCooldown > 0) sim.burstCooldown -= dt;
      let activeWisps = 0;
      for (let i = 0; i < MAX_WISPS; i++) {
        if (wisps[i].active) activeWisps++;
      }
      const isScrolling = !isReducedMotion && sim.scrollImpulse > 0.08;
      const targetWispCap = isReducedMotion
        ? 4
        : metrics.viewportW >= 1600
        ? 9
        : metrics.viewportW >= 1024
        ? 6
        : 3;
      if (sim.wispCooldown > 0) {
        sim.wispCooldown -= dt;
      } else {
        emitWindWisp(isScrolling ? 0.32 + sim.gust * 0.48 : 0.3 * calmFactor, !isScrolling, 0);
        sim.wispCooldown = isScrolling
          ? 0.36
          : activeWisps < targetWispCap
          ? 0.42 + Math.random() * 0.42
          : 0.72 + Math.random() * 0.55;
      }

      // On laptop & desktop viewports (1024px+), let a mild breeze carry petals gently across the screen
      if (metrics.viewportW >= 1024) {
        if (sim.ambientPetalCooldown > 0) {
          sim.ambientPetalCooldown -= dt;
        } else {
          const ambientCap = isReducedMotion
            ? 4
            : metrics.viewportW >= 1440
            ? 14
            : 10;
          if (countActivePetals(MAX_PETALS_DESKTOP) < ambientCap) {
            emitScrollPetal(0.32 + sim.wind * 0.48, true, 0);
          }
          sim.ambientPetalCooldown = isReducedMotion
            ? 1.9 + Math.random() * 0.8
            : metrics.viewportW >= 1440
            ? 0.72 + Math.random() * 0.5
            : 0.95 + Math.random() * 0.65;
        }
      }

      // Smooth wind gust envelope (always mild gentle breeze when stationary!)
      const t = sim.elapsed;
      sim.gust *= Math.exp(-1.55 * dt);
      sim.scrollImpulse *= Math.exp(-2.6 * dt);
      if (sim.scrollImpulse < 0.002) sim.scrollImpulse = 0;

      const stationaryTargetWind =
        (0.3 + 0.11 * Math.sin(t * 0.85) + 0.07 * Math.sin(t * 1.45 + 1.4)) * calmFactor;
      sim.wind += (stationaryTargetWind + sim.gust * 0.45 - sim.wind) * Math.min(1, dt * 3.8);

      if (sim.isRecovering) {
        sim.recoveryTimer -= dt;
        if (sim.recoveryTimer <= 0) {
          sim.isRecovering = false;
          setIsWateringAnim(false);
        }
      } else {
        syncStageProgress();
      }

      if (sim.stageBlend < 1) {
        const speed = sim.isRecovering ? 1.25 : 0.72;
        sim.stageBlend = Math.min(1, sim.stageBlend + dt * speed);
      }

      const targetDroop = sim.currentStage / 4;
      sim.droopFraction = lerp(sim.droopFraction, targetDroop, clamp(dt * 1.8, 0, 1));

      // Stationary wind sways neutrally on BOTH sides (scaled gracefully for laptop/desktop widths)
      const desktopSwayBoost =
        metrics.viewportW >= 1440 ? 1.55 : metrics.viewportW >= 1024 ? 1.38 : 1.15;
      const scaleFactor = clamp(metrics.flowerVisualW / 300, 0.58, 1.32);
      const effectiveBreeze = clamp(sim.wind + sim.scrollImpulse * 0.35, 0.12, 0.88);
      const swayHarmonic =
        Math.sin(t * 1.32) * 0.65 +
        Math.sin(t * 2.15 + 1.1) * 0.25 +
        Math.sin(t * 3.1 + 0.4) * 0.1;

      const scrollLeanPx = isReducedMotion ? 0 : -sim.scrollImpulse * 12.5;
      const neutralSwayPx =
        swayHarmonic * (11.5 + effectiveBreeze * 7.5) * desktopSwayBoost * calmFactor;
      const targetStemBendPx = clamp(
        (scrollLeanPx + neutralSwayPx - sim.droopFraction * 3.2) * scaleFactor,
        -26 * scaleFactor,
        26 * scaleFactor
      );

      // Smooth responsive botanical spring (fluid across 60Hz–165Hz panels without stiffness or wobble)
      const stemAccel = (targetStemBendPx - sim.stemBendPx) * 24 - sim.stemBendVel * 5.2;
      sim.stemBendVel += stemAccel * dt;
      sim.stemBendPx += sim.stemBendVel * dt;

      // Subtle crown follow lag (symmetrical when stationary)
      const targetHeadLag = clamp(
        -sim.stemBendVel * 0.00055 +
          Math.sin(t * 1.38 - 0.5) * (0.042 + effectiveBreeze * 0.036) * calmFactor,
        -0.088,
        0.088
      );
      const headAccel = (targetHeadLag - sim.headLagRad) * 22 - sim.headLagVel * 5.0;
      sim.headLagVel += headAccel * dt;
      sim.headLagRad += sim.headLagVel * dt;

      // Subtle balanced independent leaf flutter while anchored inside stalk bark
      const leafScrollPull = isReducedMotion ? 0 : -sim.scrollImpulse * 0.025;
      const targetLeafL = clamp(
        leafScrollPull +
          (Math.sin(t * 1.78 + 0.6) * (0.048 + effectiveBreeze * 0.042) +
            Math.sin(t * 3.2 + 0.1) * (0.016 + effectiveBreeze * 0.015)) *
            calmFactor,
        -0.105,
        0.105
      );
      const leafLAccel = (targetLeafL - sim.leafLeftAngle) * 28 - sim.leafLeftVel * 5.6;
      sim.leafLeftVel += leafLAccel * dt;
      sim.leafLeftAngle += sim.leafLeftVel * dt;

      const targetLeafR = clamp(
        -leafScrollPull * 0.8 +
          (Math.sin(t * 1.62 + 2.2) * (0.045 + effectiveBreeze * 0.038) +
            Math.sin(t * 3.0 + 1.4) * (0.014 + effectiveBreeze * 0.014)) *
            calmFactor,
        -0.105,
        0.105
      );
      const leafRAccel = (targetLeafR - sim.leafRightAngle) * 24 - sim.leafRightVel * 5.8;
      sim.leafRightVel += leafRAccel * dt;
      sim.leafRightAngle += sim.leafRightVel * dt;

      drawArticulatedSunflower(
        sim.stemBendPx,
        sim.headLagRad,
        sim.leafLeftAngle,
        sim.leafRightAngle,
        sim.droopFraction
      );

      windCtx.setTransform(metrics.windDpr, 0, 0, metrics.windDpr, 0, 0);
      windCtx.clearRect(0, 0, metrics.viewportW, metrics.viewportH);
      drawWindWisps(dt);
      stepAndDrawPetals(dt);
      stepAndDrawWater(dt);

      rafId = window.requestAnimationFrame(stepSimulation);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        lastTs = performance.now();
      }
    };

    const handleMotionPreferenceChange = () => {
      if (!rafId && !isDisposed) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(stepSimulation);
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncMetrics())
        : null;
    resizeObserver?.observe(flowerWrapper);

    window.addEventListener('resize', syncMetrics, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('keydown', handleKeyScroll, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotionQuery.addEventListener?.('change', handleMotionPreferenceChange);

    rafId = window.requestAnimationFrame(stepSimulation);

    return () => {
      isDisposed = true;
      triggerWaterRef.current = null;
      window.clearInterval(ageIntervalId);
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', syncMetrics);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyScroll);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotionQuery.removeEventListener?.('change', handleMotionPreferenceChange);
    };
  }, []);

  const showWaterDroplet = displayStage >= 1;
  const showFinalStageHint =
    displayStage === 4 && !isWateringAnim && Boolean(cmsData.widgets.sunflowerStage4Prompt?.trim());

  return (
    <>
      <div
        ref={flowerWrapperRef}
        aria-hidden="true"
        data-sunflower-stage={displayStage}
        className="fixed bottom-0 right-0 z-[1] pointer-events-none select-none w-[236px] sm:w-[268px] md:w-[292px] lg:w-[304px] xl:w-[348px] 2xl:w-[388px] aspect-[575/800] translate-x-5 sm:translate-x-4 translate-y-3"
      >
        <canvas
          ref={flowerCanvasRef}
          aria-hidden="true"
          className="sunflower-canvas-mask pointer-events-none select-none block absolute bottom-0 right-0 h-full"
          style={{
            width: '148%',
            filter: theme === 'dark' ? DARK_FILTER : LIGHT_FILTER,
            opacity: 'var(--sunflower-opacity)',
          }}
        />
      </div>

      <canvas
        ref={windCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[2] pointer-events-none select-none w-full h-full"
        style={{
          opacity: 'var(--sunflower-opacity)',
        }}
      />

      <canvas
        ref={waterCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[3] pointer-events-none select-none w-full h-full"
      />

      {showWaterDroplet && (
        <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end gap-1.5 pointer-events-none">
          {showFinalStageHint && (
            <button
              type="button"
              onClick={handleWaterClick}
              data-testid="sunflower-water-hint"
              className="pointer-events-auto cursor-pointer px-2.5 py-1 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] text-[11px] font-mono font-medium text-[var(--text)] shadow-md transition-colors duration-200 hover:border-sky-400/60"
            >
              {cmsData.widgets.sunflowerStage4Prompt}
            </button>
          )}
          <button
            type="button"
            onClick={handleWaterClick}
            aria-label="Water the sunflower"
            title="Water sunflower"
            className={`pointer-events-auto cursor-pointer flex items-center justify-center w-11 h-11 rounded-full border bg-[var(--surface)]/80 backdrop-blur-sm text-sky-600 dark:text-sky-400 shadow-sm transition-all duration-300 hover:opacity-100 hover:scale-105 hover:border-sky-400/60 active:scale-95 ${
              showFinalStageHint
                ? 'opacity-95 border-sky-400/50 ring-2 ring-sky-400/25'
                : 'opacity-70 border-[var(--border)]'
            } ${isWateringAnim ? 'ring-4 ring-sky-400/35 animate-pulse' : ''}`}
          >
            <Droplet className="w-[18px] h-[18px]" strokeWidth={1.75} />
          </button>
        </div>
      )}
    </>
  );
};

export default WindSunflower;
