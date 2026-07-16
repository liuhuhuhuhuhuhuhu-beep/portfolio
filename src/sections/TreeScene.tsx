import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

function map(v: number, s: number, S: number, a: number, b: number): number {
  return a + ((v - s) * (b - a)) / (S - s);
}

function random(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

class Tree {
  bloom: number;
  group: THREE.Group;
  material: THREE.MeshStandardMaterial;
  leaves: { t: number; instance: THREE.InstancedMesh }[];
  lines: { p1: THREE.Vector3; p2: THREE.Vector3 }[];
  fluttering: THREE.Vector3[];
  time: number = 0;
  trunkColor: THREE.Color;
  secondaryColor: THREE.Color;
  leafMaterial: THREE.MeshStandardMaterial;

  constructor(bloom: number = 0) {
    this.bloom = bloom;
    this.group = new THREE.Group();
    this.material = new THREE.MeshStandardMaterial({
      color: '#c0c0c0',
      roughness: 0.7,
      metalness: 0.3,
      side: THREE.DoubleSide,
    });

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.lineTo(0.25, 0.125);
    leafShape.lineTo(0.75, 0.25);
    leafShape.bezierCurveTo(1, 0.25, 1, 0, 1, 0);
    leafShape.lineTo(0.75, -0.25);
    leafShape.lineTo(0.25, -0.125);
    leafShape.lineTo(0, 0);
    const leafGeometry = new THREE.ShapeGeometry(leafShape);

    this.leafMaterial = new THREE.MeshStandardMaterial({
      color: '#888888',
      side: THREE.DoubleSide,
      metalness: 0.6,
      roughness: 0.4,
      transparent: true,
      opacity: 1.0,
    });

    const palette = ['#e0e0e0', '#a0b4c0', '#90b0a8', '#88a8a0', '#80a090'];
    this.secondaryColor = new THREE.Color(palette[Math.floor(Math.random() * palette.length)]);
    this.trunkColor = new THREE.Color('#b0b0b0');

    this.leaves = [];
    this.lines = [];
    this.fluttering = [];

    this.lines.push({
      p1: new THREE.Vector3(0, 0, 0),
      p2: new THREE.Vector3(0, 3, 0),
    });

    this.branch(this.lines[0], 3, 0, this.leafMaterial, leafGeometry);
  }

  branch(
    line: { p1: THREE.Vector3; p2: THREE.Vector3 },
    n: number,
    t: number,
    leafMaterial: THREE.MeshStandardMaterial,
    leafGeometry: THREE.ShapeGeometry
  ) {
    if (n <= 0) return;

    const v = line.p2.clone().sub(line.p1);
    const len = v.length();
    const p1 = line.p2;
    const ref = p1.clone().add(v.normalize().multiplyScalar(len));
    let p2 = ref.add(new THREE.Vector3(random(-1, 1), random(0, 1) * len, random(-1, 1)));
    p2 = p1.clone().add(p2.sub(p1).normalize().multiplyScalar(len));

    const geometry = new THREE.CylinderGeometry(0.05 * n, 0.05 * (n - 1), len, 5, 1);
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    geometry.translate(mid.x, mid.y, mid.z);

    const branchMaterial = leafMaterial.clone();
    branchMaterial.color.lerp(this.trunkColor, 0.5);

    const branch = new THREE.Mesh(geometry, branchMaterial);
    branch.lookAt(p2);
    branch.rotateX(Math.PI / 2);
    this.group.add(branch);

    this.lines.push({ p1, p2 });

    if (n >= 4) {
      let c: number;
      if (Math.random() < 0.8) {
        c = 1;
      } else if (Math.random() < 0.9) {
        c = 2;
      } else {
        c = 3;
      }
      for (let i = 0; i < c; i++) {
        this.branch({ p1, p2 }, n - 1, t + 0.1, leafMaterial, leafGeometry);
      }
    }

    if (Math.random() > 0.8 || n === 1) {
      const nInstanced = new THREE.InstancedMesh(leafGeometry, leafMaterial, 1);
      nInstanced.instanceMatrix.needsUpdate = true;
      this.group.add(nInstanced);
      this.leaves.push({ t, instance: nInstanced });
      this.fluttering.push(new THREE.Vector3(Math.random() * Math.PI, 0, Math.random()));
    }
  }

  update(bloom?: number, dt: number = 0.01) {
    if (bloom !== undefined) {
      this.bloom = bloom;
    }
    this.time += dt;

    const dummy = new THREE.Object3D();
    const windDir = new THREE.Vector3(Math.sin(this.time * 0.5), 0, Math.cos(this.time * 0.5));
    void windDir;
    const noisePos = new THREE.Vector3(0.02, 0.02, 0.02);
    const noiseScale = 1.0;
    void noiseScale;
    const flutterAmp = 0.15;

    for (let i = 0; i < this.leaves.length; i++) {
      const leaf = this.leaves[i];
      const line = this.lines[Math.floor(leaf.t * (this.lines.length - 1))];
      if (!line) continue;

      const pos = line.p1.clone().lerp(line.p2, leaf.t);
      const bloomAngle = this.bloom * Math.PI * 0.5;
      const bloomScale = map(Math.cos(bloomAngle), 1, 0, 1, 0.3);

      const phase = this.fluttering[i].x;
      const flutter = new THREE.Vector3(
        Math.sin(this.time * 3 + phase),
        Math.cos(this.time * 2.5 + phase),
        Math.sin(this.time * 2 + phase)
      ).multiplyScalar(flutterAmp);

      dummy.position.copy(pos);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);

      dummy.position.add(flutter);

      const treeDir = line.p2.clone().sub(line.p1).normalize();
      dummy.lookAt(pos.clone().add(treeDir));

      const axis = new THREE.Vector3(0, 1, 0);
      axis.cross(treeDir).normalize();
      dummy.rotateOnAxis(axis, bloomAngle);

      const leafScale = map(Math.sin(leaf.t * Math.PI), 0, 1, 0.5, 1) * bloomScale;
      dummy.scale.setScalar(leafScale);

      dummy.updateMatrix();
      leaf.instance.setMatrixAt(0, dummy.matrix);

      const noiseCol = new THREE.Color(this.leafMaterial.color);
      noiseCol.lerp(
        this.secondaryColor,
        Math.sin(this.time + pos.x * noisePos.x + pos.y * noisePos.y + pos.z * noisePos.z) * 0.5 + 0.5
      );
      leaf.instance.setColorAt(0, noiseCol);

      leaf.instance.instanceMatrix.needsUpdate = true;
      if (leaf.instance.instanceColor) {
        leaf.instance.instanceColor.needsUpdate = true;
      }
    }

    this.group.rotation.y += dt * 0.1;
  }
}

interface TreeSceneProps {
  scrollProgress: number;
}

export default function TreeScene({ scrollProgress }: TreeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const treeRef = useRef<Tree | null>(null);
  const composerRef = useRef<EffectComposer | null>(null);
  const mouseXRef = useRef(0.5);
  const animFrameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ebebeb');
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(4, 2, 4);
    camera.lookAt(0, 1.5, 0);

    const tree = new Tree(0);
    treeRef.current = tree;
    scene.add(tree.group);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 2);
    dirLight.position.set(2, 3, 2);
    scene.add(dirLight);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.8,
      0.5,
      0.85
    );
    composer.addPass(bloomPass);
    composerRef.current = composer;

    let lastTime = performance.now();

    function animate() {
      animFrameRef.current = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const bloom = Math.max(0, Math.min(1, mouseXRef.current));
      tree.update(bloom, dt);

      // Fade tree based on scroll
      const targetOpacity = Math.max(0.08, 1 - scrollProgress * 1.2);
      tree.group.traverse((child) => {
        if (child instanceof THREE.Mesh || child instanceof THREE.InstancedMesh) {
          const mat = child.material as THREE.MeshStandardMaterial;
          if (mat && mat.transparent !== undefined) {
            mat.opacity = targetOpacity;
          }
        }
      });

      composer.render();
    }

    animate();

    const handleMouseMove = (e: MouseEvent) => {
      mouseXRef.current = e.clientX / window.innerWidth;
    };

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      composer.dispose();
      scene.clear();
    };
  }, [scrollProgress]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        pointerEvents: 'none',
      }}
    />
  );
}
