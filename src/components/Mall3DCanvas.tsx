import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Play, 
  Pause, 
  Compass, 
  Eye, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Sun, 
  Sunset, 
  Moon, 
  RotateCcw,
  Sparkles,
  Info
} from 'lucide-react';
import { MALL_LANDMARKS_3D, STORES_DATABASE } from '../data/mallData';
import { Landmark3D, StoreItem } from '../types';
import { mallAudio } from '../utils/audioAmbiance';

interface Mall3DCanvasProps {
  onSelectStore: (store: StoreItem) => void;
  onSelectLandmark: (landmark: Landmark3D) => void;
  selectedLandmarkId?: string;
}

type TimeOfDay = 'sunset' | 'night' | 'day';

export const Mall3DCanvas: React.FC<Mall3DCanvasProps> = ({
  onSelectStore,
  onSelectLandmark,
  selectedLandmarkId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Experience state
  const [isCinematic, setIsCinematic] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('sunset');
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [isAudioActive, setIsAudioActive] = useState(false);
  const [currentZoneName, setCurrentZoneName] = useState('الساحة الخارجية والنافورة الموسيقية');
  const [activeHoverHotspot, setActiveHoverHotspot] = useState<string | null>(null);
  const [tourProgress, setTourProgress] = useState(0); // 0 to 1

  // First-person free camera & interaction refs
  const cameraRef = useRef({
    x: 0,
    y: 3.5,
    z: -42,
    pitch: 0.05, // vertical tilt
    yaw: 0,      // horizontal rotation
    fov: 65,
    targetX: 0,
    targetY: 3.5,
    targetZ: -42,
    targetPitch: 0.05,
    targetYaw: 0,
  });

  const mouseStateRef = useRef({
    isDown: false,
    lastX: 0,
    lastY: 0,
  });

  const keysPressedRef = useRef<{ [key: string]: boolean }>({});
  const animationFrameRef = useRef<number | null>(null);
  const splineProgressRef = useRef(0);

  // Toggle ambient sound
  const handleToggleAudio = () => {
    const active = mallAudio.toggle();
    setIsAudioActive(active);
  };

  // Keyboard navigation for free roam
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressedRef.current[e.key.toLowerCase()] = true;
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) {
        setIsCinematic(false);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Teleport to selected landmark smoothly
  const flyToLandmark = useCallback((landmark: Landmark3D) => {
    setIsCinematic(false);
    const cam = cameraRef.current;
    cam.targetX = landmark.pos[0];
    cam.targetY = landmark.pos[1];
    cam.targetZ = landmark.pos[2];

    const dx = landmark.targetLookAt[0] - landmark.pos[0];
    const dy = landmark.targetLookAt[1] - landmark.pos[1];
    const dz = landmark.targetLookAt[2] - landmark.pos[2];
    cam.targetYaw = Math.atan2(dx, dz);
    cam.targetPitch = Math.atan2(dy, Math.hypot(dx, dz));

    setCurrentZoneName(landmark.titleAr);
  }, []);

  useEffect(() => {
    if (selectedLandmarkId) {
      const lm = MALL_LANDMARKS_3D.find(l => l.id === selectedLandmarkId);
      if (lm) flyToLandmark(lm);
    }
  }, [selectedLandmarkId, flyToLandmark]);

  // Main 3D Rendering & Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let startTime = performance.now();
    let lastTime = startTime;

    // Spline Waypoints for the Seamless Cinematic Tour:
    // Glides outside around fountain -> through front doors -> circles aquarium -> up escalator -> luxury gallery -> cafe terrace -> high skylight view -> back out
    const cinematicWaypoints = [
      { progress: 0.00, x: 0, y: 3.5, z: -55, pitch: 0.05, yaw: 0, zone: 'الساحة البحرية والنافورة الموسيقية' },
      { progress: 0.12, x: -14, y: 4.0, z: -35, pitch: 0.10, yaw: 0.35, zone: 'عروض النافورة المائية الراقصة' },
      { progress: 0.22, x: 0, y: 3.2, z: -24, pitch: 0.05, yaw: 0, zone: 'البوابة الرئيسية والمدخل الملكي' },
      { progress: 0.32, x: 0, y: 3.0, z: -6, pitch: 0.08, yaw: 0, zone: 'عبور الأبواب الزجاجية نحو البهو' },
      { progress: 0.44, x: -6, y: 3.8, z: 6, pitch: 0.22, yaw: 0.6, zone: 'قلب البهو وحوض الأسماك الأسطوري Aquadream' },
      { progress: 0.56, x: 7, y: 6.5, z: 12, pitch: 0.15, yaw: -0.4, zone: 'الصعود نحو الطابق الأول - رواق الأزياء' },
      { progress: 0.68, x: 14, y: 8.0, z: 22, pitch: 0.05, yaw: -0.8, zone: 'رواق الماركات العالمية (ديور، لويس فيتون)' },
      { progress: 0.80, x: -12, y: 13.0, z: 18, pitch: -0.05, yaw: 0.9, zone: 'شرفة المقاهي البانورامية ومقهى مور' },
      { progress: 0.90, x: 0, y: 15.0, z: 0, pitch: -0.35, yaw: 0, zone: 'القبة الزجاجية وإطلالة شاملة على المول' },
      { progress: 0.96, x: 0, y: 6.0, z: -30, pitch: 0.10, yaw: 0, zone: 'الخروج نحو الواجهة البحرية' },
    ];

    const getSplineInterpolation = (t: number) => {
      const n = cinematicWaypoints.length;
      let i = 0;
      while (i < n - 1 && cinematicWaypoints[i + 1].progress <= t) {
        i++;
      }
      const p1 = cinematicWaypoints[i];
      const p2 = cinematicWaypoints[(i + 1) % n];
      const range = (p2.progress > p1.progress ? p2.progress : 1.0) - p1.progress;
      const localT = range > 0 ? (t - p1.progress) / range : 0;

      // Smooth step
      const smooth = localT * localT * (3 - 2 * localT);

      const x = p1.x + (p2.x - p1.x) * smooth;
      const y = p1.y + (p2.y - p1.y) * smooth;
      const z = p1.z + (p2.z - p1.z) * smooth;
      const pitch = p1.pitch + (p2.pitch - p1.pitch) * smooth;
      const yaw = p1.yaw + (p2.yaw - p1.yaw) * smooth;
      return { x, y, z, pitch, yaw, zone: p1.zone };
    };

    // Render loop
    const render = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      // Handle resize smoothly
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const cam = cameraRef.current;

      // Update camera position
      if (isCinematic && isPlaying) {
        splineProgressRef.current = (splineProgressRef.current + (dt * 0.025 * speedMultiplier)) % 1;
        setTourProgress(splineProgressRef.current);
        const interpolated = getSplineInterpolation(splineProgressRef.current);

        // Smooth camera lerp
        cam.x += (interpolated.x - cam.x) * 0.08;
        cam.y += (interpolated.y - cam.y) * 0.08;
        cam.z += (interpolated.z - cam.z) * 0.08;
        cam.pitch += (interpolated.pitch - cam.pitch) * 0.08;
        cam.yaw += (interpolated.yaw - cam.yaw) * 0.08;

        if (interpolated.zone !== currentZoneName) {
          setCurrentZoneName(interpolated.zone);
        }
      } else {
        // Free Roam Keyboard controls
        const moveSpeed = 14 * dt * speedMultiplier;
        const keys = keysPressedRef.current;
        const forwardX = Math.sin(cam.yaw);
        const forwardZ = Math.cos(cam.yaw);
        const rightX = Math.cos(cam.yaw);
        const rightZ = -Math.sin(cam.yaw);

        if (keys['w'] || keys['arrowup']) {
          cam.targetX += forwardX * moveSpeed;
          cam.targetZ += forwardZ * moveSpeed;
        }
        if (keys['s'] || keys['arrowdown']) {
          cam.targetX -= forwardX * moveSpeed;
          cam.targetZ -= forwardZ * moveSpeed;
        }
        if (keys['a'] || keys['arrowleft']) {
          cam.targetX -= rightX * moveSpeed;
          cam.targetZ -= rightZ * moveSpeed;
        }
        if (keys['d'] || keys['arrowright']) {
          cam.targetX += rightX * moveSpeed;
          cam.targetZ += rightZ * moveSpeed;
        }
        if (keys['q'] || keys[' ']) {
          cam.targetY += moveSpeed * 0.8;
        }
        if (keys['e'] || keys['shift']) {
          cam.targetY = Math.max(1.8, cam.targetY - moveSpeed * 0.8);
        }

        // Keep inside bounds
        cam.targetX = Math.max(-28, Math.min(28, cam.targetX));
        cam.targetZ = Math.max(-65, Math.min(50, cam.targetZ));
        cam.targetY = Math.max(1.8, Math.min(22, cam.targetY));

        cam.x += (cam.targetX - cam.x) * 0.15;
        cam.y += (cam.targetY - cam.y) * 0.15;
        cam.z += (cam.targetZ - cam.z) * 0.15;
        cam.pitch += (cam.targetPitch - cam.pitch) * 0.15;
        cam.yaw += (cam.targetYaw - cam.yaw) * 0.15;
      }

      // 3D Math Projection helper
      const fovRad = (cam.fov * Math.PI) / 180;
      const focalLength = (height / 2) / Math.tan(fovRad / 2);
      const halfW = width / 2;
      const halfH = height / 2;

      const cosYaw = Math.cos(-cam.yaw);
      const sinYaw = Math.sin(-cam.yaw);
      const cosPitch = Math.cos(cam.pitch);
      const sinPitch = Math.sin(cam.pitch);

      const project3D = (wx: number, wy: number, wz: number) => {
        // Translation relative to camera
        const dx = wx - cam.x;
        const dy = wy - cam.y;
        const dz = wz - cam.z;

        // Yaw rotation
        const rx = dx * cosYaw - dz * sinYaw;
        const rz = dx * sinYaw + dz * cosYaw;

        // Pitch rotation
        const ry = dy * cosPitch - rz * sinPitch;
        const rzFinal = dy * sinPitch + rz * cosPitch;

        if (rzFinal <= 0.2) return null; // Behind camera

        const sx = halfW + (rx * focalLength) / rzFinal;
        const sy = halfH - (ry * focalLength) / rzFinal;
        return { x: sx, y: sy, z: rzFinal, scale: focalLength / rzFinal };
      };

      // Palette according to timeOfDay
      let skyTop = '#1e1b4b';
      let skyMid = '#f97316';
      let skyBottom = '#fbbf24';
      let oceanColor = '#0c4a6e';
      let ambientFloor = '#1c1917';
      let neonGold = 'rgba(245, 158, 11, 0.9)';
      let lightMode = timeOfDay;

      if (lightMode === 'night') {
        skyTop = '#020617';
        skyMid = '#0f172a';
        skyBottom = '#1e1b4b';
        oceanColor = '#030712';
        ambientFloor = '#09090b';
      } else if (lightMode === 'day') {
        skyTop = '#38bdf8';
        skyMid = '#7dd3fc';
        skyBottom = '#bae6fd';
        oceanColor = '#0284c7';
        ambientFloor = '#27272a';
      }

      // 1. Clear background & Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, skyTop);
      skyGrad.addColorStop(0.55, skyMid);
      skyGrad.addColorStop(0.7, skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Horizon & Atlantic Ocean (Outside view z < -10)
      const horizonY = halfH + Math.tan(cam.pitch) * focalLength;
      if (horizonY < height && cam.z < 10) {
        const oceanGrad = ctx.createLinearGradient(0, horizonY - 10, 0, height);
        oceanGrad.addColorStop(0, oceanColor);
        oceanGrad.addColorStop(1, '#020617');
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(0, Math.max(0, horizonY - 20), width, height);

        // Animated ocean specular shimmer
        const shimmerT = time * 0.002;
        ctx.fillStyle = lightMode === 'night' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(254, 240, 138, 0.25)';
        for (let w = 0; w < 6; w++) {
          const waveY = horizonY + (w * 14) + Math.sin(shimmerT + w) * 4;
          if (waveY > 0 && waveY < height) {
            ctx.fillRect(halfW - 300 - w * 40, waveY, 600 + w * 80, 2);
          }
        }
      }

      // 2. Draw 3D Ground & Mall Floors
      // Exterior Plaza (z: -65 to -15)
      const p1 = project3D(-35, 0, -65);
      const p2 = project3D(35, 0, -65);
      const p3 = project3D(35, 0, -18);
      const p4 = project3D(-35, 0, -18);

      if (p1 && p2 && p3 && p4) {
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.lineTo(p4.x, p4.y);
        ctx.closePath();
        const plazaGrad = ctx.createLinearGradient(0, p1.y, 0, p3.y);
        plazaGrad.addColorStop(0, lightMode === 'night' ? '#0f172a' : '#334155');
        plazaGrad.addColorStop(1, lightMode === 'night' ? '#1e293b' : '#475569');
        ctx.fillStyle = plazaGrad;
        ctx.fill();

        // Plaza grid lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.lineWidth = 1;
        for (let gx = -30; gx <= 30; gx += 6) {
          const lStart = project3D(gx, 0, -65);
          const lEnd = project3D(gx, 0, -18);
          if (lStart && lEnd) {
            ctx.beginPath();
            ctx.moveTo(lStart.x, lStart.y);
            ctx.lineTo(lEnd.x, lEnd.y);
            ctx.stroke();
          }
        }
      }

      // Interior Marble Floor (z: -18 to 45)
      const ip1 = project3D(-24, 0, -18);
      const ip2 = project3D(24, 0, -18);
      const ip3 = project3D(24, 0, 45);
      const ip4 = project3D(-24, 0, 45);

      if (ip1 && ip2 && ip3 && ip4) {
        ctx.beginPath();
        ctx.moveTo(ip1.x, ip1.y);
        ctx.lineTo(ip2.x, ip2.y);
        ctx.lineTo(ip3.x, ip3.y);
        ctx.lineTo(ip4.x, ip4.y);
        ctx.closePath();
        const floorGrad = ctx.createLinearGradient(0, ip1.y, 0, ip3.y);
        floorGrad.addColorStop(0, ambientFloor);
        floorGrad.addColorStop(0.5, '#18181b');
        floorGrad.addColorStop(1, '#09090b');
        ctx.fillStyle = floorGrad;
        ctx.fill();

        // Polished marble specular grid
        ctx.strokeStyle = lightMode === 'night' ? 'rgba(245, 158, 11, 0.12)' : 'rgba(255, 255, 255, 0.12)';
        for (let gx = -20; gx <= 20; gx += 4) {
          const lStart = project3D(gx, 0, -18);
          const lEnd = project3D(gx, 0, 45);
          if (lStart && lEnd) {
            ctx.beginPath();
            ctx.moveTo(lStart.x, lStart.y);
            ctx.lineTo(lEnd.x, lEnd.y);
            ctx.stroke();
          }
        }
      }

      // 3. Palm Trees on Plaza (Procedural 3D)
      const palmLocations = [
        [-22, -45], [-16, -52], [16, -52], [22, -45],
        [-24, -32], [24, -32]
      ];
      palmLocations.forEach(([px, pz]) => {
        const base = project3D(px, 0, pz);
        const top = project3D(px, 7.5, pz);
        if (base && top) {
          // Trunk
          ctx.beginPath();
          ctx.moveTo(base.x, base.y);
          ctx.lineTo(top.x, top.y);
          ctx.strokeStyle = '#78350f';
          ctx.lineWidth = Math.max(2, base.scale * 0.4);
          ctx.stroke();

          // Palm fronds
          const wind = Math.sin(time * 0.003 + px) * 6;
          ctx.strokeStyle = '#15803d';
          ctx.lineWidth = Math.max(1.5, base.scale * 0.25);
          for (let a = 0; a < 8; a++) {
            const angle = (a / 8) * Math.PI * 2;
            const fx = top.x + Math.cos(angle) * (base.scale * 2.4) + wind;
            const fy = top.y + Math.sin(angle) * (base.scale * 1.2) + 5;
            ctx.beginPath();
            ctx.moveTo(top.x, top.y);
            ctx.quadraticCurveTo(top.x + Math.cos(angle) * base.scale * 1.5, top.y - 10, fx, fy);
            ctx.stroke();
          }
        }
      });

      // 4. Musical Dancing Fountain (z = -35, x = 0 to -14)
      const fountainCenter = project3D(0, 0, -35);
      if (fountainCenter) {
        // Pool basin
        const poolRadiusX = 14 * fountainCenter.scale;
        const poolRadiusY = 5 * fountainCenter.scale;
        ctx.beginPath();
        ctx.ellipse(fountainCenter.x, fountainCenter.y, poolRadiusX, poolRadiusY, 0, 0, Math.PI * 2);
        ctx.fillStyle = lightMode === 'night' ? 'rgba(14, 165, 233, 0.4)' : 'rgba(56, 189, 248, 0.5)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Dancing Water Jets
        const jetCount = 14;
        for (let j = 0; j < jetCount; j++) {
          const angle = (j / jetCount) * Math.PI * 2;
          const r = 8;
          const jx = Math.cos(angle) * r;
          const jz = -35 + Math.sin(angle) * (r * 0.5);

          // Variable height dancing to simulated musical beat
          const danceT = time * 0.004;
          const heightOsc = Math.sin(danceT * 2 + j * 0.6) * Math.cos(danceT + j);
          const jetH = 3 + Math.max(0.5, heightOsc * 6.5);

          const jBase = project3D(jx, 0, jz);
          const jTip = project3D(jx + Math.sin(danceT + j) * 0.8, jetH, jz);

          if (jBase && jTip) {
            ctx.beginPath();
            ctx.moveTo(jBase.x, jBase.y);
            ctx.lineTo(jTip.x, jTip.y);

            // Neon colors at night
            const colors = ['#38bdf8', '#818cf8', '#f43f5e', '#fbbf24', '#34d399'];
            ctx.strokeStyle = lightMode === 'night' 
              ? colors[j % colors.length] 
              : 'rgba(255, 255, 255, 0.85)';
            ctx.lineWidth = Math.max(1.5, jBase.scale * 0.2);
            ctx.stroke();

            // Water spray droplets
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath();
            ctx.arc(jTip.x, jTip.y, Math.max(1, jBase.scale * 0.25), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 5. Grand Entrance Glass Canopy & Marquee (z = -18)
      const eLeft = project3D(-16, 0, -18);
      const eRight = project3D(16, 0, -18);
      const eTopLeft = project3D(-16, 12, -18);
      const eTopRight = project3D(16, 12, -18);

      if (eLeft && eRight && eTopLeft && eTopRight) {
        // Glass Arch Facade
        ctx.beginPath();
        ctx.moveTo(eLeft.x, eLeft.y);
        ctx.lineTo(eTopLeft.x, eTopLeft.y);
        ctx.quadraticCurveTo((eTopLeft.x + eTopRight.x) / 2, eTopLeft.y - 30, eTopRight.x, eTopRight.y);
        ctx.lineTo(eRight.x, eRight.y);
        ctx.closePath();
        ctx.fillStyle = lightMode === 'night' ? 'rgba(30, 41, 59, 0.75)' : 'rgba(224, 242, 254, 0.35)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Architectural Portal Golden Letters ("CASA GRAND MALL")
        const portalTextPos = project3D(0, 10.5, -18);
        if (portalTextPos) {
          const fontSize = Math.max(12, Math.floor(portalTextPos.scale * 1.1));
          ctx.font = `bold ${fontSize}px 'Plus Jakarta Sans', serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = neonGold;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = lightMode === 'night' ? 14 : 4;
          ctx.fillText('CASA GRAND MALL', portalTextPos.x, portalTextPos.y);
          ctx.font = `600 ${Math.max(10, Math.floor(fontSize * 0.6))}px 'Tajawal', sans-serif`;
          ctx.fillStyle = '#ffffff';
          ctx.fillText('موروكو كازا مول الفاخر', portalTextPos.x, portalTextPos.y + fontSize * 0.85);
          ctx.shadowBlur = 0;
        }

        // Sliding Glass Entrance Doors (Opens when camera is nearby z = -28 to -14)
        const doorOpening = Math.max(0, Math.min(1, (-cam.z - 14) / 10));
        const doorOffset = (1 - doorOpening) * 3.5;
        const dL = project3D(-4 - doorOffset, 0, -18);
        const dR = project3D(4 + doorOffset, 0, -18);
        const dTop = project3D(0, 5, -18);
        if (dL && dR && dTop) {
          ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
          ctx.fillRect(dL.x, dTop.y, (dR.x - dL.x), (dL.y - dTop.y));
        }
      }

      // 6. Level 1 & Level 2 Mezzanines & Luxury Storefronts (Interior)
      // Level 1 Mezzanine (y = 6, z = 0 to 40)
      const mLeft1 = project3D(-22, 6, 0);
      const mLeft2 = project3D(-22, 6, 38);
      const mEdge1 = project3D(-14, 6, 0);
      const mEdge2 = project3D(-14, 6, 38);

      if (mLeft1 && mLeft2 && mEdge1 && mEdge2) {
        ctx.beginPath();
        ctx.moveTo(mLeft1.x, mLeft1.y);
        ctx.lineTo(mLeft2.x, mLeft2.y);
        ctx.lineTo(mEdge2.x, mEdge2.y);
        ctx.lineTo(mEdge1.x, mEdge1.y);
        ctx.closePath();
        ctx.fillStyle = '#27272a';
        ctx.fill();

        // Glass railing
        const r1 = project3D(-14, 7.2, 0);
        const r2 = project3D(-14, 7.2, 38);
        if (r1 && r2) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(r1.x, r1.y);
          ctx.lineTo(r2.x, r2.y);
          ctx.stroke();
        }
      }

      // Right Mezzanine (Fashion Avenue)
      const mrLeft1 = project3D(14, 6, 0);
      const mrLeft2 = project3D(14, 6, 38);
      const mrEdge1 = project3D(22, 6, 0);
      const mrEdge2 = project3D(22, 6, 38);

      if (mrLeft1 && mrLeft2 && mrEdge1 && mrEdge2) {
        ctx.beginPath();
        ctx.moveTo(mrLeft1.x, mrLeft1.y);
        ctx.lineTo(mrLeft2.x, mrLeft2.y);
        ctx.lineTo(mrEdge2.x, mrEdge2.y);
        ctx.lineTo(mrEdge1.x, mrEdge1.y);
        ctx.closePath();
        ctx.fillStyle = '#27272a';
        ctx.fill();

        // Glass railing right
        const r1 = project3D(14, 7.2, 0);
        const r2 = project3D(14, 7.2, 38);
        if (r1 && r2) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(r1.x, r1.y);
          ctx.lineTo(r2.x, r2.y);
          ctx.stroke();
        }
      }

      // Level 2 Gourmet Terrace (y = 12, z = 10 to 42)
      const t1 = project3D(-22, 12, 10);
      const t2 = project3D(-22, 12, 38);
      const t3 = project3D(-12, 12, 38);
      const t4 = project3D(-12, 12, 10);
      if (t1 && t2 && t3 && t4) {
        ctx.beginPath();
        ctx.moveTo(t1.x, t1.y);
        ctx.lineTo(t2.x, t2.y);
        ctx.lineTo(t3.x, t3.y);
        ctx.lineTo(t4.x, t4.y);
        ctx.closePath();
        ctx.fillStyle = '#3f3f46';
        ctx.fill();
      }

      // 7. Storefront Signs & Display Windows along Mezzanines
      const storesIn3D = [
        { name: 'DIOR PARIS', x: 20, y: 7.5, z: 8, color: '#f59e0b', id: 'dior' },
        { name: 'LOUIS VUITTON', x: 20, y: 7.5, z: 18, color: '#f59e0b', id: 'louis-vuitton' },
        { name: 'ZARA HOME', x: -20, y: 1.5, z: 8, color: '#ffffff', id: 'zara' },
        { name: 'CAFÉ MAURE', x: -18, y: 13.5, z: 20, color: '#f59e0b', id: 'cafe-maure' },
        { name: 'DAR NAJI RESTAURANT', x: -18, y: 13.5, z: 30, color: '#d97706', id: 'dar-naji' },
        { name: 'MEGARAMA IMAX', x: 0, y: 13.5, z: 40, color: '#38bdf8', id: 'attraction-imax' },
      ];

      storesIn3D.forEach(st => {
        const sp = project3D(st.x, st.y, st.z);
        if (sp) {
          const fontSize = Math.max(9, Math.floor(sp.scale * 0.7));
          ctx.font = `bold ${fontSize}px 'Plus Jakarta Sans', sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = st.color;
          ctx.shadowColor = st.color;
          ctx.shadowBlur = 8;
          ctx.fillText(st.name, sp.x, sp.y);

          // Storefront frame
          const boxW = fontSize * 7;
          const boxH = fontSize * 3.5;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1;
          ctx.strokeRect(sp.x - boxW / 2, sp.y - boxH * 0.8, boxW, boxH);
          ctx.shadowBlur = 0;
        }
      });

      // 8. CENTERPIECE: The Grand Cylindrical Aquarium ("Aquadream") (Center x = 0, z = 10, y: 0 to 14)
      const aqCenter = project3D(0, 0, 10);
      const aqTop = project3D(0, 13.5, 10);

      if (aqCenter && aqTop) {
        const radiusX = 6.5 * aqCenter.scale;
        const radiusY = 2.2 * aqCenter.scale;

        // Base ring
        ctx.beginPath();
        ctx.ellipse(aqCenter.x, aqCenter.y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Cylindrical glass body with turquoise oceanic gradient
        const aqGrad = ctx.createLinearGradient(aqCenter.x - radiusX, 0, aqCenter.x + radiusX, 0);
        aqGrad.addColorStop(0, 'rgba(2, 132, 199, 0.55)');
        aqGrad.addColorStop(0.3, 'rgba(56, 189, 248, 0.7)');
        aqGrad.addColorStop(0.7, 'rgba(14, 165, 233, 0.65)');
        aqGrad.addColorStop(1, 'rgba(2, 132, 199, 0.55)');

        ctx.beginPath();
        ctx.ellipse(aqTop.x, aqTop.y, radiusX, radiusY, 0, Math.PI, 0);
        ctx.lineTo(aqCenter.x + radiusX, aqCenter.y);
        ctx.ellipse(aqCenter.x, aqCenter.y, radiusX, radiusY, 0, 0, Math.PI);
        ctx.lineTo(aqTop.x - radiusX, aqTop.y);
        ctx.closePath();
        ctx.fillStyle = aqGrad;
        ctx.fill();

        // Cylindrical glass specular highlight
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(aqTop.x - radiusX * 0.4, aqTop.y);
        ctx.lineTo(aqCenter.x - radiusX * 0.4, aqCenter.y);
        ctx.stroke();

        // Top ring
        ctx.beginPath();
        ctx.ellipse(aqTop.x, aqTop.y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(14, 165, 233, 0.4)';
        ctx.fill();
        ctx.strokeStyle = '#38bdf8';
        ctx.stroke();

        // Swimming 3D Fish & Baby Sharks inside Aquarium
        const fishCount = 12;
        for (let f = 0; f < fishCount; f++) {
          const orbitR = 4.2;
          const speed = (f % 2 === 0 ? 1 : -1) * (0.8 + (f % 3) * 0.4);
          const fAngle = time * 0.001 * speed + (f * (Math.PI * 2 / fishCount));
          const fishX = Math.cos(fAngle) * orbitR;
          const fishZ = 10 + Math.sin(fAngle) * (orbitR * 0.85);
          const fishY = 2 + (f * 0.9) + Math.sin(time * 0.002 + f) * 0.5;

          const fProj = project3D(fishX, fishY, fishZ);
          if (fProj) {
            const isShark = f === 0 || f === 6;
            const fishLen = (isShark ? 12 : 6) * (fProj.scale / 18);
            const wag = Math.sin(time * 0.008 + f) * 4;

            ctx.beginPath();
            ctx.ellipse(fProj.x, fProj.y, fishLen, fishLen * 0.45, 0, 0, Math.PI * 2);
            ctx.fillStyle = isShark ? '#94a3b8' : (f % 2 === 0 ? '#f97316' : '#facc15');
            ctx.fill();

            // Fish tail
            ctx.beginPath();
            ctx.moveTo(fProj.x - fishLen, fProj.y);
            ctx.lineTo(fProj.x - fishLen * 1.6, fProj.y - 4 + wag);
            ctx.lineTo(fProj.x - fishLen * 1.6, fProj.y + 4 + wag);
            ctx.closePath();
            ctx.fillStyle = isShark ? '#64748b' : '#ea580c';
            ctx.fill();
          }
        }

        // Rising Oxygen Air Bubbles
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        for (let b = 0; b < 16; b++) {
          const bProgress = (time * 0.001 + b * 0.15) % 1;
          const bY = bProgress * 12;
          const bAngle = b * 1.4;
          const bR = (b % 4) * 0.9;
          const bx = Math.cos(bAngle) * bR;
          const bz = 10 + Math.sin(bAngle) * bR;
          const bProj = project3D(bx, bY, bz);
          if (bProj) {
            ctx.beginPath();
            ctx.arc(bProj.x, bProj.y, Math.max(1, bProj.scale * 0.1), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 9. Glass Skylight Truss Dome Overhead (y = 18 to 22)
      const domeCenter = project3D(0, 20, 14);
      if (domeCenter && cam.y < 20) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.lineWidth = 1.5;
        for (let rad = 0; rad < 8; rad++) {
          const angle = (rad / 8) * Math.PI * 2;
          const ribOuter = project3D(Math.cos(angle) * 22, 17, 14 + Math.sin(angle) * 22);
          if (ribOuter) {
            ctx.beginPath();
            ctx.moveTo(domeCenter.x, domeCenter.y);
            ctx.lineTo(ribOuter.x, ribOuter.y);
            ctx.stroke();
          }
        }
      }

      // 10. Floating Interactive 3D Landmark Hotspot Pins
      MALL_LANDMARKS_3D.forEach(lm => {
        const pinPos = project3D(lm.pos[0], lm.pos[1] + 1.2, lm.pos[2]);
        if (pinPos && pinPos.z > 1.5 && pinPos.z < 60) {
          const isHovered = activeHoverHotspot === lm.id;
          const pinScale = Math.max(16, Math.min(32, pinPos.scale * 1.4));

          // Pulsing Beacon
          const pulse = Math.sin(time * 0.005 + lm.pos[0]) * 3;
          ctx.beginPath();
          ctx.arc(pinPos.x, pinPos.y, pinScale / 2 + pulse, 0, Math.PI * 2);
          ctx.fillStyle = isHovered ? 'rgba(245, 158, 11, 0.45)' : 'rgba(56, 189, 248, 0.3)';
          ctx.fill();

          // Pin Circle
          ctx.beginPath();
          ctx.arc(pinPos.x, pinPos.y, pinScale / 2, 0, Math.PI * 2);
          ctx.fillStyle = isHovered ? '#f59e0b' : '#0284c7';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();

          // Hotspot Label in Arabic
          ctx.font = `bold 12px 'Tajawal', sans-serif`;
          ctx.textAlign = 'center';
          const textW = ctx.measureText(lm.titleAr).width;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(pinPos.x - textW / 2 - 8, pinPos.y - pinScale - 16, textW + 16, 20);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(lm.titleAr, pinPos.x, pinPos.y - pinScale - 2);
        }
      });

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isCinematic, isPlaying, timeOfDay, speedMultiplier, activeHoverHotspot]);

  // Handle Mouse / Touch interaction for 3D look-around & click
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    mouseStateRef.current.isDown = true;
    mouseStateRef.current.lastX = e.clientX;
    mouseStateRef.current.lastY = e.clientY;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!mouseStateRef.current.isDown) {
      // Check hover on landmarks
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Check proximity to landmarks
      let hoveredId: string | null = null;
      const cam = cameraRef.current;
      const width = canvas.width;
      const height = canvas.height;
      const fovRad = (cam.fov * Math.PI) / 180;
      const focalLength = (height / 2) / Math.tan(fovRad / 2);
      const halfW = width / 2;
      const halfH = height / 2;
      const cosYaw = Math.cos(-cam.yaw);
      const sinYaw = Math.sin(-cam.yaw);
      const cosPitch = Math.cos(cam.pitch);
      const sinPitch = Math.sin(cam.pitch);

      MALL_LANDMARKS_3D.forEach(lm => {
        const dx = lm.pos[0] - cam.x;
        const dy = lm.pos[1] + 1.2 - cam.y;
        const dz = lm.pos[2] - cam.z;
        const rx = dx * cosYaw - dz * sinYaw;
        const rz = dx * sinYaw + dz * cosYaw;
        const ry = dy * cosPitch - rz * sinPitch;
        const rzFinal = dy * sinPitch + rz * cosPitch;
        if (rzFinal > 0.5) {
          const sx = halfW + (rx * focalLength) / rzFinal;
          const sy = halfH - (ry * focalLength) / rzFinal;
          const dist = Math.hypot(mouseX - sx, mouseY - sy);
          if (dist < 26) {
            hoveredId = lm.id;
          }
        }
      });
      setActiveHoverHotspot(hoveredId);
      return;
    }

    const dx = e.clientX - mouseStateRef.current.lastX;
    const dy = e.clientY - mouseStateRef.current.lastY;
    mouseStateRef.current.lastX = e.clientX;
    mouseStateRef.current.lastY = e.clientY;

    // Switch to free roam on mouse look
    setIsCinematic(false);
    const cam = cameraRef.current;
    cam.targetYaw += dx * 0.004;
    cam.targetPitch = Math.max(-0.6, Math.min(0.6, cam.targetPitch + dy * 0.004));
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    mouseStateRef.current.isDown = false;
    // Check if clicked a hotspot
    if (activeHoverHotspot) {
      const lm = MALL_LANDMARKS_3D.find(l => l.id === activeHoverHotspot);
      if (lm) {
        onSelectLandmark(lm);
        if (lm.storeId) {
          const store = STORES_DATABASE.find(s => s.id === lm.storeId);
          if (store) onSelectStore(store);
        }
      }
    }
  };

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1) {
      mouseStateRef.current.isDown = true;
      mouseStateRef.current.lastX = e.touches[0].clientX;
      mouseStateRef.current.lastY = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1 && mouseStateRef.current.isDown) {
      const dx = e.touches[0].clientX - mouseStateRef.current.lastX;
      const dy = e.touches[0].clientY - mouseStateRef.current.lastY;
      mouseStateRef.current.lastX = e.touches[0].clientX;
      mouseStateRef.current.lastY = e.touches[0].clientY;

      setIsCinematic(false);
      const cam = cameraRef.current;
      cam.targetYaw += dx * 0.005;
      cam.targetPitch = Math.max(-0.6, Math.min(0.6, cam.targetPitch + dy * 0.005));
    }
  };

  const handleTouchEnd = () => {
    mouseStateRef.current.isDown = false;
  };

  // Toggle fullscreen
  const toggleFullScreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div 
      ref={containerRef} 
      className="relative w-full h-[620px] lg:h-[720px] rounded-2xl overflow-hidden shadow-2xl border border-amber-500/20 bg-neutral-950 select-none group"
    >
      {/* 3D Canvas element */}
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* TOP HUD: Zone Indicator & Experience Badge */}
      <div className="absolute top-4 inset-x-4 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="glass-panel px-4 py-2 rounded-xl flex items-center gap-2.5 shadow-lg border border-amber-500/30">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
            <div className="flex flex-col">
              <span className="text-[11px] text-amber-300 font-medium tracking-wide">
                {isCinematic ? 'جولة سينمائية متواصلة داخل وخارج المول' : 'تجول حر تفاعلي (First Person)'}
              </span>
              <span className="text-sm font-bold text-white tracking-tight">
                {currentZoneName}
              </span>
            </div>
          </div>
        </div>

        {/* Lighting & Audio controls */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Time of Day */}
          <div className="glass-panel p-1 rounded-xl flex items-center gap-1 border border-white/10">
            <button
              onClick={() => setTimeOfDay('sunset')}
              title="غروب كازابلانكا الدافئ"
              className={`p-2 rounded-lg text-xs transition-colors flex items-center gap-1 ${
                timeOfDay === 'sunset' ? 'bg-amber-500/30 text-amber-300' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Sunset className="w-4 h-4" />
              <span className="hidden sm:inline">الغروب</span>
            </button>
            <button
              onClick={() => setTimeOfDay('night')}
              title="ليل ساهر وأضواء النيون"
              className={`p-2 rounded-lg text-xs transition-colors flex items-center gap-1 ${
                timeOfDay === 'night' ? 'bg-indigo-500/30 text-indigo-300' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Moon className="w-4 h-4" />
              <span className="hidden sm:inline">الليل</span>
            </button>
            <button
              onClick={() => setTimeOfDay('day')}
              title="نهار مشرق"
              className={`p-2 rounded-lg text-xs transition-colors flex items-center gap-1 ${
                timeOfDay === 'day' ? 'bg-sky-500/30 text-sky-300' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Sun className="w-4 h-4" />
              <span className="hidden sm:inline">النهار</span>
            </button>
          </div>

          {/* Sound Ambiance button */}
          <button
            onClick={handleToggleAudio}
            title={isAudioActive ? 'كتم أصوات النافورة والمول' : 'تشغيل أصوات النافورة والمول الواقعية'}
            className={`glass-panel p-2.5 rounded-xl transition-all flex items-center gap-2 border ${
              isAudioActive ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'text-neutral-300 border-white/10 hover:text-white'
            }`}
          >
            {isAudioActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="text-xs hidden md:inline">صوت النافورة</span>
          </button>

          {/* Fullscreen */}
          <button
            onClick={toggleFullScreen}
            className="glass-panel p-2.5 rounded-xl text-neutral-300 hover:text-white border border-white/10 transition-colors"
            title="ملء الشاشة"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* QUICK JUMP TO LANDMARKS (Bottom Overlay Ribbon) */}
      <div className="absolute bottom-20 inset-x-4 flex items-center gap-2 overflow-x-auto pb-1 z-10 no-scrollbar">
        {MALL_LANDMARKS_3D.map(landmark => (
          <button
            key={landmark.id}
            onClick={() => {
              flyToLandmark(landmark);
              onSelectLandmark(landmark);
            }}
            className="glass-panel px-3.5 py-2 rounded-xl text-xs font-medium text-neutral-200 hover:text-white hover:bg-neutral-800/80 border border-white/10 whitespace-nowrap transition-all flex items-center gap-2 shrink-0 hover:scale-105 active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{landmark.titleAr}</span>
          </button>
        ))}
      </div>

      {/* BOTTOM CONTROLS BAR: Playback & Mode Controls */}
      <div className="absolute bottom-4 inset-x-4 glass-panel px-4 py-2.5 rounded-2xl flex items-center justify-between border border-white/10 z-10 shadow-2xl">
        {/* Left: Mode toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsCinematic(true);
              setIsPlaying(true);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              isCinematic ? 'bg-amber-500 text-neutral-950 font-bold shadow-md shadow-amber-500/20' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>الجولة السينمائية التلقائية</span>
          </button>

          <button
            onClick={() => setIsCinematic(false)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              !isCinematic ? 'bg-amber-500 text-neutral-950 font-bold shadow-md shadow-amber-500/20' : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>تحكم حر بالكاميرا (حرّك واسحب)</span>
          </button>
        </div>

        {/* Center: Tour Progress bar when cinematic */}
        {isCinematic && (
          <div className="hidden sm:flex items-center gap-3 w-48 lg:w-72">
            <span className="text-[11px] text-neutral-400 font-mono">
              {Math.floor(tourProgress * 100)}%
            </span>
            <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-500 to-amber-300 h-full transition-all duration-150"
                style={{ width: `${tourProgress * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Right: Play/Pause, Speed, Reset */}
        <div className="flex items-center gap-2">
          {isCinematic && (
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-1.5 text-neutral-300 hover:text-white transition-colors"
              title={isPlaying ? 'إيقاف مؤقت' : 'متابعة'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          )}

          {/* Speed multiplier */}
          <div className="flex items-center bg-neutral-900/60 rounded-lg p-0.5 border border-white/5 text-[11px]">
            {[1, 1.5, 2].map(speed => (
              <button
                key={speed}
                onClick={() => setSpeedMultiplier(speed)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  speedMultiplier === speed ? 'bg-amber-500/30 text-amber-300 font-bold' : 'text-neutral-400'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              splineProgressRef.current = 0;
              setIsCinematic(true);
              setIsPlaying(true);
            }}
            className="p-1.5 text-neutral-400 hover:text-white transition-colors"
            title="إعادة بدء الجولة من البداية"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating Helper Tip in Free Roam */}
      {!isCinematic && (
        <div className="absolute top-20 left-4 glass-panel px-3 py-2 rounded-xl text-xs text-neutral-300 flex items-center gap-2 z-10 border border-white/10 animate-fade-in">
          <Info className="w-3.5 h-3.5 text-amber-400" />
          <span>اسحب بالماوس للنظر 360° | استخدم مفاتيح W, A, S, D للتحرك</span>
        </div>
      )}
    </div>
  );
};
