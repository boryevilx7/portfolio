// Floating low-poly polyhedron for hero section
(function() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  const container = document.getElementById('hero-3d');
  if (!container) return;

  // Force explicit size since container is absolutely positioned
  const SIZE = 320;
  container.style.width = SIZE + 'px';
  container.style.height = SIZE + 'px';

  // Three.js via importmap (already in HTML head)
  import('three').then(THREE => {
    const scene = new THREE.Scene();
    
    // Renderer
    const renderer = new THREE.WebGLRenderer({ 
      alpha: true, 
      antialias: true 
    });
    renderer.setSize(SIZE, SIZE);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 4;

    // Low-poly icosahedron (20 faces) - ghost style
    const geometry = new THREE.IcosahedronGeometry(1.2, 0);
    const material = new THREE.MeshStandardMaterial({
      color: 0xF2F4EE,        // off-white (--text)
      metalness: 0.0,
      roughness: 1.0,
      wireframe: false,
      flatShading: true,
      transparent: true,
      opacity: 0.25,          // subtle ghost
      depthWrite: false
    });
    const poly = new THREE.Mesh(geometry, material);
    scene.add(poly);

    // Lime wireframe overlay
    const wireGeo = new THREE.EdgesGeometry(geometry);
    const wireMat = new THREE.LineBasicMaterial({ 
      color: 0xA3BE8C,        // lime accent
      transparent: true, 
      opacity: 0.4            // visible wireframe
    });
    const wire = new THREE.LineSegments(wireGeo, wireMat);
    poly.add(wire);

    // Lighting - soft, even
    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.3);
    dirLight.position.set(2, 3, 4);
    scene.add(dirLight);

    // Interaction state
    let time = 0;
    const floatAmplitude = 0.15;
    const floatSpeed = 0.7;
    const rotateSpeed = { x: 0.15, y: 0.25, z: 0.08 };
    
    // Mouse interaction
    let mouseX = 0, mouseY = 0;
    let targetRotX = 0, targetRotY = 0;
    let isHovering = false;

    container.addEventListener('mousemove', (e) => {
      const rect = container.getBoundingClientRect();
      mouseX = (e.clientX - rect.left - SIZE / 2) / (SIZE / 2); // -1 to 1
      mouseY = (e.clientY - rect.top - SIZE / 2) / (SIZE / 2);
      isHovering = true;
    });

    container.addEventListener('mouseleave', () => {
      isHovering = false;
    });

    // Touch support
    container.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      const rect = container.getBoundingClientRect();
      mouseX = (touch.clientX - rect.left - SIZE / 2) / (SIZE / 2);
      mouseY = (touch.clientY - rect.top - SIZE / 2) / (SIZE / 2);
      isHovering = true;
      e.preventDefault();
    }, { passive: false });

    container.addEventListener('touchend', () => {
      isHovering = false;
    });

    function animate() {
      time += 0.01;

      // Floating motion (reduced when hovering)
      const floatMul = isHovering ? 0.3 : 1;
      poly.position.y = Math.sin(time * floatSpeed) * floatAmplitude * floatMul;
      poly.position.x = Math.cos(time * floatSpeed * 0.7) * floatAmplitude * 0.5 * floatMul;

      // Auto-rotation (slower when hovering)
      const rotMul = isHovering ? 0.1 : 1;
      poly.rotation.x += rotateSpeed.x * 0.01 * rotMul;
      poly.rotation.y += rotateSpeed.y * 0.01 * rotMul;
      poly.rotation.z += rotateSpeed.z * 0.01 * rotMul;

      // Mouse-controlled rotation (smooth interpolation)
      targetRotX = mouseY * 0.5;  // vertical mouse -> X rotation
      targetRotY = mouseX * 0.5;  // horizontal mouse -> Y rotation
      
      if (isHovering) {
        // Smoothly rotate towards mouse position
        poly.rotation.x += (targetRotX - poly.rotation.x) * 0.05;
        poly.rotation.y += (targetRotY - poly.rotation.y) * 0.05;
      }

      // Wireframe follows
      wire.rotation.copy(poly.rotation);
      wire.position.copy(poly.position);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }

    animate();
  }).catch(err => console.error('Three.js load failed:', err));
})();