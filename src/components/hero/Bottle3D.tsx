import { useRef, useEffect, useMemo } from 'react';
import { clsx } from 'clsx';
import * as THREE from 'three';
import { accentVariants } from '@design/tokens';

interface Bottle3DProps {
  fragranceId: string;
  brand: string;
  name: string;
  topNote: string;
  className?: string;
  size?: number;
  interactive?: boolean;
}

const BOTTLE_PROFILE = [
  [0, 0],
  [0.42, 0.06],
  [0.47, 0.34],
  [0.51, 0.8],
  [0.53, 1.1],
  [0.53, 1.3],
  [0.42, 1.44],
  [0.27, 1.58],
  [0.25, 1.86],
] as const;

const SEGMENTS = 28;

export function Bottle3D({
  fragranceId,
  brand,
  name,
  topNote,
  className = '',
  size = 1,
  interactive = false,
}: Bottle3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animationRef = useRef<number | null>(null);
  const bottleGroupRef = useRef<THREE.Group | null>(null);

  const variants = useMemo(() => accentVariants(fragranceId), [fragranceId]);
  const baseColor: string = variants.base ?? '#D4A856';
  const accentColor = useMemo(() => new THREE.Color(baseColor), [baseColor]);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 1.15 * size, 3.5 * size);
    camera.lookAt(0, 1.15 * size, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xfaf7f0,
      metalness: 0,
      roughness: 0.06,
      transmission: 0.98,
      thickness: 0.5,
      ior: 1.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide,
      depthWrite: false,
      transparent: true,
      opacity: 0.38,
    });

    const liquidMaterial = new THREE.MeshPhysicalMaterial({
      color: accentColor,
      metalness: 0,
      roughness: 0.15,
      transmission: 0.9,
      thickness: 1.0,
      ior: 1.33,
      clearcoat: 0.5,
      clearcoatRoughness: 0.1,
      opacity: 0.92,
      transparent: true,
      depthWrite: false,
    });

    const capMaterial = new THREE.MeshPhysicalMaterial({
      color: accentColor,
      metalness: 0.7,
      roughness: 0.25,
      clearcoat: 0.3,
      clearcoatRoughness: 0.15,
    });

    const createLabelTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 256;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.fillRect(0, 0, 1024, 256);
      ctx.font = '600 36px "JetBrains Mono"';
      ctx.fillStyle = variants.base;
      ctx.textAlign = 'center';
      ctx.fillText(brand, 512, 60);
      ctx.font = '400 48px "Bodoni Moda"';
      ctx.fillStyle = '#141210';
      ctx.fillText(name, 512, 130);
      ctx.font = '400 24px "JetBrains Mono"';
      ctx.fillStyle = '#6E6B64';
      ctx.fillText(topNote, 512, 180);
      ctx.strokeStyle = '#D4A856';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(200, 200);
      ctx.lineTo(824, 200);
      ctx.stroke();
      return new THREE.CanvasTexture(canvas);
    };

    const labelTexture = createLabelTexture();
    const labelMaterial = new THREE.MeshBasicMaterial({
      map: labelTexture,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const bottleGroup = new THREE.Group();
    bottleGroup.scale.setScalar(size);
    bottleGroupRef.current = bottleGroup;

    const glassGeometry = new THREE.LatheGeometry(
      BOTTLE_PROFILE.map(([x, y]) => new THREE.Vector2(x, y)),
      SEGMENTS
    );
    const glassMesh = new THREE.Mesh(glassGeometry, glassMaterial);
    glassMesh.castShadow = true;
    glassMesh.receiveShadow = true;
    bottleGroup.add(glassMesh);

    const liquidGeometry = new THREE.CylinderGeometry(0.36, 0.36, 1.05, 24);
    const liquidMesh = new THREE.Mesh(liquidGeometry, liquidMaterial);
    liquidMesh.position.y = 0.525;
    liquidMesh.castShadow = true;
    liquidMesh.receiveShadow = true;
    bottleGroup.add(liquidMesh);

    const meniscusGeometry = new THREE.CircleGeometry(0.36, 12);
    const meniscusMesh = new THREE.Mesh(meniscusGeometry, liquidMaterial);
    meniscusMesh.position.y = 1.05;
    meniscusMesh.rotation.x = -Math.PI / 2;
    bottleGroup.add(meniscusMesh);

    const neckGeometry = new THREE.CylinderGeometry(0.245, 0.245, 0.2, 16);
    const neckMesh = new THREE.Mesh(neckGeometry, glassMaterial);
    neckMesh.position.y = 1.25;
    bottleGroup.add(neckMesh);

    const capGeometry = new THREE.CylinderGeometry(0.31, 0.31, 0.16, 16);
    const capMesh = new THREE.Mesh(capGeometry, capMaterial);
    capMesh.position.y = 1.66;
    capMesh.castShadow = true;
    capMesh.receiveShadow = true;
    bottleGroup.add(capMesh);

    const capTopGeometry = new THREE.CircleGeometry(0.25, 16);
    const capTopMesh = new THREE.Mesh(capTopGeometry, capMaterial);
    capTopMesh.position.y = 1.74;
    capTopMesh.rotation.x = -Math.PI / 2;
    bottleGroup.add(capTopMesh);

    const labelGeometry = new THREE.CylinderGeometry(0.545, 0.545, 0.17, 32);
    const labelMesh = new THREE.Mesh(labelGeometry, labelMaterial);
    labelMesh.position.y = 0.6;
    bottleGroup.add(labelMesh);

    const plinthGeometry = new THREE.CylinderGeometry(1.2, 1.2, 0.04, 32);
    const plinthMaterial = new THREE.MeshStandardMaterial({
      color: 0xf1eee8,
      roughness: 0.6,
      metalness: 0,
    });
    const plinth = new THREE.Mesh(plinthGeometry, plinthMaterial);
    plinth.position.y = -0.02;
    plinth.receiveShadow = true;
    bottleGroup.add(plinth);

    scene.add(bottleGroup);

    const ambient = new THREE.AmbientLight(0xfff8f0, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff5e6, 0.85);
    keyLight.position.set(4, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0xe8f0ff, 0.35);
    fillLight.position.set(-4, 2, -4);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(variants.base, 0.6);
    rimLight.position.set(0, 4, -3);
    scene.add(rimLight);

    let currentRotation = 0;
    const targetRotation = interactive ? 0 : 0.002;

    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      if (!interactive) {
        currentRotation += targetRotation;
        bottleGroup.rotation.y = currentRotation;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      renderer.dispose();
      glassGeometry.dispose();
      liquidGeometry.dispose();
      meniscusGeometry.dispose();
      neckGeometry.dispose();
      capGeometry.dispose();
      capTopGeometry.dispose();
      labelGeometry.dispose();
      plinthGeometry.dispose();
      glassMaterial.dispose();
      liquidMaterial.dispose();
      capMaterial.dispose();
      labelMaterial.dispose();
      plinthMaterial.dispose();
      labelTexture.dispose();
      renderer.domElement.remove();
    };
  }, [fragranceId, brand, name, topNote, size, interactive, baseColor, accentColor]);

  return (
    <div
      ref={containerRef}
      className={clsx('w-full h-full', className)}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    />
  );
}
