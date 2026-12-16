'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface WhyChooseWaveBackgroundProps {
  opacity?: number;
  palette?: 'cream' | 'orange';
}

export const WhyChooseWaveBackground: React.FC<WhyChooseWaveBackgroundProps> = ({
  opacity = 0.45,
  palette = 'cream',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  // Dynamically update opacity uniform when prop changes
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uOpacity.value = opacity;
    }
  }, [opacity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const orangeSurface = palette === 'orange';
    let renderer: THREE.WebGLRenderer;
    try {
      // The footer's point shader already softens each particle edge.
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !orangeSurface });
    } catch {
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);

    // Scene & Camera
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 1000);
    // Camera looking down across the undulating particle terrain
    camera.position.set(-10, 42, 92);
    camera.lookAt(15, 6, -15);

    // Grid Dimensions: High-density 160 cols x 100 rows for razor-sharp particle terrain
    const cols = 160;
    const rows = 100;
    const count = cols * rows;

    const positions = new Float32Array(count * 3);
    const isOrange = new Float32Array(count);

    const xSpacing = 1.6;
    const zSpacing = 1.5;
    const xOffset = (cols * xSpacing) / 2;
    const zOffset = (rows * zSpacing) / 2;
    const ridgeRows = Array.from({ length: cols }, (_, column) =>
      Math.floor(rows * 0.46 + Math.sin((column / cols) * Math.PI * 1.4 - 0.2) * (rows * 0.22)),
    );

    let idx = 0;
    for (let iz = 0; iz < rows; iz++) {
      for (let ix = 0; ix < cols; ix++) {
        const x = ix * xSpacing - xOffset;
        const z = iz * zSpacing - zOffset;

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = 0; // calculated dynamically in vertex shader
        positions[idx * 3 + 2] = z;

        // The glowing orange crest line:
        // A curvilinear ridge spanning diagonally across the terrain from mid-left to top-right
        const distFromOrange = Math.abs(iz - ridgeRows[ix]);
        if (distFromOrange === 0) {
          isOrange[idx] = 1.0; // primary orange crest
        } else if (distFromOrange === 1) {
          isOrange[idx] = 0.40; // softer adjacent orange glow
        } else {
          isOrange[idx] = 0.0;
        }

        idx++;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aIsOrange', new THREE.BufferAttribute(isOrange, 1));

    // Custom Shaders for 100% GPU-computed Wave Dynamics
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uOrangeSurface: { value: orangeSurface },
        uOpacity: { value: opacity },
      },
      vertexShader: `
        attribute float aIsOrange;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform bool uOrangeSurface;

        varying float vAlpha;
        varying vec3 vColor;

        void main() {
          vec3 pos = position;

          // Smooth compound wave equations matching the exact topography of the screenshot
          float t = uTime * 0.75;

          // Rolling swells
          float w1 = sin(pos.x * 0.038 + t * 0.9) * cos(pos.z * 0.042 + t * 0.6) * 14.5;
          // Diagonal wave motion
          float w2 = sin((pos.x * 0.026 - pos.z * 0.032) + t * 0.7) * 9.5;
          // High-frequency ripple
          float w3 = cos(pos.x * 0.065 + pos.z * 0.025 + t * 1.1) * 3.8;
          // Wave elevation rises toward the right side (as seen in reference image)
          float rightElevation = smoothstep(-60.0, 110.0, pos.x) * 14.0;
          // Extra crest along the orange ridge line
          float ridgeLift = aIsOrange > 0.0 ? 3.5 : 0.0;

          pos.y = w1 + w2 + w3 + rightElevation + ridgeLift - 8.0;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          // Crisp, pin-sharp point sizes (calibrated for high-res micro-dots, zero blur)
          float size = aIsOrange > 0.8 ? 16.0 : (aIsOrange > 0.2 ? 12.0 : 8.5);
          float calculatedSize = (size * uPixelRatio) * (48.0 / -mvPosition.z);
          gl_PointSize = uOrangeSurface ? clamp(calculatedSize * 0.62, 1.0, 6.0) : clamp(calculatedSize, 1.5, 9.0);

          float depthFade = 1.0 - smoothstep(42.0, 250.0, -mvPosition.z);
          // Height-based luminance (crests are brighter than troughs)
          float heightFactor = smoothstep(-22.0, 24.0, pos.y);

          if (uOrangeSurface) {
            vColor = mix(vec3(1.0, 0.62, 0.30), vec3(1.0, 0.94, 0.76), max(aIsOrange, heightFactor * 0.7));
            vAlpha = (0.22 + heightFactor * 0.38 + aIsOrange * 0.38) * depthFade;
          } else if (aIsOrange > 0.8) {
            // Vivid, solid Brand Orange (#FC6603)
            vColor = vec3(1.0, 0.40, 0.02);
            vAlpha = 1.0 * depthFade;
          } else if (aIsOrange > 0.2) {
            // Warm orange transition dot
            vColor = vec3(0.96, 0.46, 0.12);
            vAlpha = 0.70 * depthFade;
          } else {
            // Crisp, solid silver-white dots (sharp, no haze)
            float brightness = mix(0.40, 1.0, heightFactor);
            vColor = vec3(brightness);
            vAlpha = mix(0.25, 0.95, heightFactor) * depthFade;
          }
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying vec3 vColor;
        uniform float uOpacity; // Master opacity factor (0.0 to 1.0)

        void main() {
          // Point coordinate relative to center (-0.5 to 0.5)
          vec2 coord = gl_PointCoord - vec2(0.5);
          float dist = length(coord);
          if (dist > 0.5) discard;

          // Razor-sharp solid circular dot with 1px smooth edge anti-aliasing (NO blur/fuzziness)
          float alpha = (1.0 - smoothstep(0.40, 0.50, dist)) * vAlpha * uOpacity;

          gl_FragColor = vec4(vColor, alpha);
        }
      `,
      transparent: true,
      blending: orangeSurface ? THREE.NormalBlending : THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);
    materialRef.current = material;

    let renderedWidth = 0;
    let renderedHeight = 0;
    const handleResize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;

      const pixelRatioLimit = orangeSurface ? Math.max(1, Math.sqrt(1_450_000 / (width * height))) : 1.5;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5, pixelRatioLimit);
      const ratioChanged = renderer.getPixelRatio() !== pixelRatio;
      if (width === renderedWidth && height === renderedHeight && !ratioChanged) return;
      renderedWidth = width;
      renderedHeight = height;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setDrawingBufferSize(width, height, pixelRatio);
      material.uniforms.uPixelRatio.value = pixelRatio;
      renderer.render(scene, camera);
      canvas.toggleAttribute('data-wave-ready', true);
    };

    handleResize();
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Animation Loop with Visibility Optimization (0% idle GPU/CPU when off-screen or hidden)
    let animationFrameId: number | null = null;
    let isVisible = false;
    let lastTime = performance.now();
    let lastScrollTime = -Infinity;

    const noteScroll = () => { lastScrollTime = performance.now(); };

    const animate = (currentTime: number) => {
      if (!isVisible || document.hidden || reducedMotion.matches) {
        animationFrameId = null;
        return;
      }

      const elapsed = currentTime - lastTime;
      const fps = currentTime - lastScrollTime < 140 ? 30 : 60;
      if (orangeSurface && elapsed < 1000 / fps - 1) {
        animationFrameId = requestAnimationFrame(animate);
        return;
      }
      lastTime = currentTime;

      // Smooth, continuous forward wave progression
      material.uniforms.uTime.value += Math.min(elapsed * 0.001, 0.05);

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (animationFrameId === null && isVisible && !document.hidden && !reducedMotion.matches) {
        lastTime = performance.now();
        if (orangeSurface) {
          noteScroll();
          window.addEventListener('scroll', noteScroll, { passive: true });
        }
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    const stopLoop = () => {
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
      if (orangeSurface) window.removeEventListener('scroll', noteScroll);
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
          if (isVisible) startLoop();
          else stopLoop();
        });
      },
      { rootMargin: orangeSurface ? '0px' : '150px' }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      if (document.hidden || reducedMotion.matches) stopLoop();
      else startLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    reducedMotion.addEventListener('change', handleVisibilityChange);

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      reducedMotion.removeEventListener('change', handleVisibilityChange);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      canvas.removeAttribute('data-wave-ready');
      materialRef.current = null;
    };
  }, [palette]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0"
      aria-hidden="true"
    >
      {/* Three.js Particle Wave Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block" />

      {palette === 'cream' && (
        <>
          <div className="absolute top-0 inset-x-0 h-44 bg-gradient-to-b from-[#F8EEE8] via-[#F8EEE8]/80 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 inset-x-0 h-28 bg-gradient-to-t from-[#F8EEE8] to-transparent pointer-events-none" />
        </>
      )}
    </div>
  );
};

export default WhyChooseWaveBackground;

