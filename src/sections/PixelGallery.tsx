import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Vertex shader
const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Fragment shader - pixel disintegration effect (based on J0SUKE's codrops)
const fragmentShader = `
uniform sampler2D uTexture;
varying vec2 vUv;
uniform vec2 uResolution;
uniform float uProgress;
uniform vec3 uColor;
uniform vec2 uContainerRes;

float random(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

vec2 squaresGrid(vec2 uv) {
  float imageAspectX = 1.;
  float imageAspectY = 1.;
  float containerAspectX = uResolution.x / uResolution.y;
  float containerAspectY = uResolution.y / uResolution.x;
  vec2 ratio = vec2(
    min(containerAspectX / imageAspectX, 1.0),
    min(containerAspectY / imageAspectY, 1.0)
  );
  vec2 squareUvs = vec2(
    uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    uv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );
  return squareUvs;
}

void main() {
  float imageAspectX = uResolution.x / uResolution.y;
  float imageAspectY = uResolution.y / uResolution.x;
  float containerAspectX = uContainerRes.x / uContainerRes.y;
  float containerAspectY = uContainerRes.y / uContainerRes.x;

  vec2 ratio = vec2(
    min(containerAspectX / imageAspectX, 1.0),
    min(containerAspectY / imageAspectY, 1.0)
  );

  vec2 coverUvs = vec2(
    vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );

  // Generate grid
  vec2 squareUvs = squaresGrid(coverUvs);
  float gridSize = floor(uContainerRes.x / 20.0);
  vec2 grid = vec2(
    floor(squareUvs.x * gridSize) / gridSize,
    floor(squareUvs.y * gridSize) / gridSize
  );

  vec4 gridTexture = vec4(uColor, 0.0);

  // Image texture
  vec4 texColor = texture2D(uTexture, coverUvs);
  float height = 0.2;

  // Progress goes from 1+height to -height
  float progress = (1.0 + height) - (uProgress * (1.0 + height + height));

  float dist = 1.0 - distance(grid.y, progress);
  float clampedDist = smoothstep(height, 0.0, distance(grid.y, progress));
  float randDist = step(1.0 - height * random(grid), dist);
  dist = step(1.0 - height, dist);

  float rand = random(grid);
  float alpha = dist * (clampedDist + rand - 0.5 * (1.0 - randDist));
  alpha = max(0.0, alpha);
  gridTexture.a = alpha;

  // Clip image based on progress
  texColor.rgba *= step(progress, grid.y);

  gl_FragColor = vec4(mix(texColor, gridTexture, gridTexture.a));
}
`;

interface PixelImageProps {
  imageSrc: string;
  bgColor?: string;
}

function PixelImage({ imageSrc, bgColor = '#ebebeb' }: PixelImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const animFrameRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.01, 10);
    camera.position.z = 1;

    const loader = new THREE.TextureLoader();
    const texture = loader.load(imageSrc, () => {
      renderer.render(scene, camera);
    });
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const hexToVec3 = (hex: string) => {
      const r = parseInt(hex.slice(1, 3), 16) / 255;
      const g = parseInt(hex.slice(3, 5), 16) / 255;
      const b = parseInt(hex.slice(5, 7), 16) / 255;
      return new THREE.Vector3(r, g, b);
    };

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: texture },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uProgress: { value: 1.0 },
        uColor: { value: hexToVec3(bgColor) },
        uContainerRes: { value: new THREE.Vector2(1, 1) },
      },
      vertexShader,
      fragmentShader,
      transparent: true,
    });
    materialRef.current = material;

    const geometry = new THREE.PlaneGeometry(1, 1);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      renderer.setSize(w, h);
      material.uniforms.uContainerRes.value.set(w, h);
      renderer.render(scene, camera);
    };

    // Wait for image to load then set resolution
    const img = new Image();
    img.onload = () => {
      material.uniforms.uResolution.value.set(img.naturalWidth, img.naturalHeight);
      updateSize();
    };
    img.src = imageSrc;

    // ScrollTrigger: reveal image (uProgress from 1 -> 0)
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: 'top 85%',
        end: 'top 25%',
        scrub: 0.8,
      },
    });

    tl.fromTo(
      material.uniforms.uProgress,
      { value: 1.0 },
      { value: 0.0, ease: 'none' }
    );

    const handleResize = () => {
      updateSize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
      tl.kill();
      material.dispose();
      geometry.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, [imageSrc, bgColor]);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}

export default PixelImage;
