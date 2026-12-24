'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '@/context/ThemeContext';

export default function ThreeHero({ compact = false }) {
  const mountRef = useRef(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || (compact ? 220 : 380);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = compact ? 7.5 : 8.5;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Subtle editorial lighting tuned to Light / Dark theme
    const ambient = new THREE.AmbientLight(0xffffff, isDark ? 0.65 : 0.85);
    scene.add(ambient);

    const greenLight = new THREE.DirectionalLight(0x22c55e, isDark ? 1.5 : 1.1);
    greenLight.position.set(5, 6, 6);
    scene.add(greenLight);

    const redLight = new THREE.DirectionalLight(0xef4444, isDark ? 1.2 : 0.8);
    redLight.position.set(-5, -4, 4);
    scene.add(redLight);

    // Central floating ink torus knot wireframe
    const knotGeo = new THREE.TorusKnotGeometry(compact ? 1.1 : 1.45, 0.34, 96, 16);
    const knotMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0xf3f4f6 : 0x191919,
      wireframe: true,
      transparent: true,
      opacity: isDark ? 0.28 : 0.2,
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);
    group.add(knot);

    // Floating layered manuscript sheets (subtle GullyGreek Red/Green + Neutral)
    const cardGeo = new THREE.BoxGeometry(1.5, 2.0, 0.04);
    const cards = [];
    const palette = isDark
      ? [0x22c55e, 0xef4444, 0xfbbf24]
      : [0x16a34a, 0xdc2626, 0x191919];

    for (let i = 0; i < 3; i += 1) {
      const mat = new THREE.MeshStandardMaterial({
        color: palette[i],
        transparent: true,
        opacity: isDark ? 0.26 : 0.16,
        roughness: 0.35,
        metalness: 0.25,
      });
      const mesh = new THREE.Mesh(cardGeo, mat);
      const angle = (i * Math.PI * 2) / 3;
      mesh.position.set(Math.cos(angle) * 2.1, Math.sin(angle) * 0.9, (i - 1) * 0.65);
      mesh.rotation.set(0.2 * i, -0.35 + 0.3 * i, 0.15 * (i - 1));
      mesh.userData = { baseY: mesh.position.y, offset: i * 1.8 };
      group.add(mesh);
      cards.push(mesh);
    }

    // Ambient ink particles
    const particleCount = compact ? 100 : 180;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: isDark ? 0x4ade80 : 0x16a34a,
      size: isDark ? 0.075 : 0.06,
      transparent: true,
      opacity: isDark ? 0.6 : 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const mouse = { x: 0, y: 0 };
    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      mouse.y = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || (compact ? 220 : 380);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      knot.rotation.x = t * 0.14;
      knot.rotation.y = t * 0.22;

      cards.forEach((card) => {
        card.position.y = card.userData.baseY + Math.sin(t * 0.9 + card.userData.offset) * 0.25;
        card.rotation.z += 0.0008;
      });

      particles.rotation.y = t * 0.03;

      group.rotation.y += (mouse.x * 0.28 - group.rotation.y) * 0.04;
      group.rotation.x += (mouse.y * 0.2 - group.rotation.x) * 0.04;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      knotGeo.dispose();
      knotMat.dispose();
      cardGeo.dispose();
      cards.forEach((c) => c.material.dispose());
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [compact, isDark]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`h-full w-full ${compact ? 'min-h-[220px]' : 'min-h-[320px]'}`}
    />
  );
}
