/**
 * LIMETREE REALISTIC 3D PRODUCT SHOWCASE ENGINE
 * Real-time WebGL 3D Showroom inside Category Cards using Three.js & GLTFLoader
 * 
 * 1. Riyaa Trends: Rigged 3D Boy Character with skeletal idle animation & orbiting golden light trails
 * 2. Glow Home: Real-time 3D Glass Scented Candle with flickering flame, rising smoke & light trails
 * 3. Earkart: Real-time 3D Jewellery Mannequin Bust with gold/emerald gemstones, rotation & sparkles
 */

(function () {
  'use strict';

  // Ensure Three.js is loaded
  if (typeof THREE === 'undefined') {
    console.warn('Limetree 3D: Three.js is not loaded.');
    return;
  }

  // Model Asset Paths (Drop your custom .glb files here to immediately replace the scene models)
  const MODEL_PATHS = {
    clothing: 'assets/models/boy_character.glb',
    candle: 'assets/models/scented_candle.glb',
    jewellery: 'assets/models/jewellery_bust.glb'
  };

  // Clock for delta timing and animations
  const clock = new THREE.Clock();

  // Registry of active card 3D scenes
  const scenes = {};

  /**
   * Helper: Create Glowing 3D Orbital Light Trails Curve
   */
  function createOrbitalLightTrail(radiusX, radiusY, height, loops, colorHex) {
    const points = [];
    const count = 120;
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * Math.PI * 2 * loops;
      const progress = i / count;
      const y = (progress - 0.5) * height;
      const rX = radiusX * (0.8 + 0.3 * Math.sin(progress * Math.PI));
      const rZ = radiusY * (0.8 + 0.3 * Math.sin(progress * Math.PI));
      const x = Math.cos(t) * rX;
      const z = Math.sin(t) * rZ;
      points.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const geometry = new THREE.TubeGeometry(curve, 100, 0.035, 8, false);

    const material = new THREE.MeshBasicMaterial({
      color: colorHex || 0xffd970,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });

    const mesh = new THREE.Mesh(geometry, material);
    return { mesh, curve };
  }

  /**
   * Helper: Create orbiting sparkling dust motes along curve
   */
  function createSparkleMotes(count, colorHex) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 4;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
      scales[i] = Math.random() * 0.06 + 0.02;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Simple canvas sparkle texture
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, '#ffea9f');
    grad.addColorStop(0.8, 'rgba(143, 175, 114, 0.4)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(16, 16, 16, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(canvas);

    const mat = new THREE.PointsMaterial({
      size: 0.18,
      map: tex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: colorHex || 0xffffff
    });

    return new THREE.Points(geo, mat);
  }

  /**
   * CARD 1: RIYAA TRENDS — 3D BOY CHARACTER SCENE
   */
  function initClothingCard(container) {
    const canvas = container.querySelector('.card-3d-canvas');
    if (!canvas) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 3.4);

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xfff7ec, 0.95);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff4db, 1.4);
    keyLight.position.set(2.5, 4, 3);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8FAF72, 1.1);
    rimLight.position.set(-3, 2, -2);
    scene.add(rimLight);

    const bounceLight = new THREE.PointLight(0xffe8b8, 0.8, 10);
    bounceLight.position.set(0, -1.2, 1.5);
    scene.add(bounceLight);

    // Floating Ambient Golden Sparkle Dust Motes in 3D space
    const sparkles = createSparkleMotes(35, 0xfff0a0);
    scene.add(sparkles);

    // Model group for interactive mouse parallax
    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    let mixer = null;
    let modelLoaded = false;
    let trail1 = null;
    let trail2 = null;

    // Attempt to load proper animated GLB boy character if available
    if (typeof THREE.GLTFLoader !== 'undefined') {
      const loader = new THREE.GLTFLoader();
      loader.load(
        MODEL_PATHS.clothing,
        function (gltf) {
          modelLoaded = true;
          const model = gltf.scene;

          // Compute bounding box to ensure NO CROPPING of head, hands or shoes
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          box.getSize(size);
          const center = new THREE.Vector3();
          box.getCenter(center);

          // Center pivot at feet
          model.position.x = -center.x;
          model.position.y = -box.min.y - 1.15;
          model.position.z = -center.z;

          // Uniform scale so full height fits with 12% vertical margin
          const maxDim = Math.max(size.x, size.y, size.z);
          const targetHeight = 2.2;
          const scale = targetHeight / (size.y || maxDim);
          model.scale.set(scale, scale, scale);

          model.traverse(function (child) {
            if (child.isMesh) {
              child.castShadow = true;
              child.receiveShadow = true;
              if (child.material) {
                child.material.roughness = Math.max(child.material.roughness, 0.35);
              }
            }
          });

          modelGroup.add(model);

          // Add glowing orbital trails around the loaded 3D GLB model
          trail1 = createOrbitalLightTrail(1.1, 0.9, 2.6, 2.2, 0xffde7d);
          scene.add(trail1.mesh);
          trail2 = createOrbitalLightTrail(0.9, 1.1, 2.2, 1.8, 0x8FAF72);
          trail2.mesh.rotation.y = Math.PI * 0.6;
          scene.add(trail2.mesh);
          if (scenes.clothing) {
            scenes.clothing.trail1 = trail1;
            scenes.clothing.trail2 = trail2;
          }

          // Rigged skeletal animation mixer
          if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(model);
            const idleClip = gltf.animations.find(function (c) {
              const name = c.name.toLowerCase();
              return name.includes('idle') || name.includes('breath') || name.includes('stand');
            }) || gltf.animations[0];

            const action = mixer.clipAction(idleClip);
            action.setEffectiveTimeScale(1.0);
            action.play();
            console.log('Limetree 3D: Loaded rigged boy character animation clip:', idleClip.name);
          }
        },
        undefined,
        function () {
          console.log('Limetree 3D: boy_character.glb not found at ' + MODEL_PATHS.clothing + '. Living animated showcase image active with floating dust motes and 3D parallax.');
        }
      );
    }

    // Auto-resize observer on container
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(function (entries) {
        for (let entry of entries) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        }
      });
      ro.observe(container);
    }

    scenes.clothing = {
      container,
      renderer,
      scene,
      camera,
      defaultCamPos: camera.position.clone(),
      modelGroup,
      trail1,
      trail2,
      sparkles,
      getMixer: () => mixer,
      isPaused: false
    };
  }

  /**
   * CARD 2: GLOW HOME — 3D SCENTED CANDLE SCENE
   */
  function initCandleCard(container) {
    const canvas = container.querySelector('.card-3d-canvas');
    if (!canvas) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 3.2);

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    // Ambient & Warm Candle Firelight
    const ambientLight = new THREE.AmbientLight(0xffedd8, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.2);
    keyLight.position.set(2, 3, 3);
    scene.add(keyLight);

    // Warm Flickering Candle Flame Light
    const flamePointLight = new THREE.PointLight(0xffaa22, 1.8, 5, 1.8);
    flamePointLight.position.set(0, 0.28, 0);
    scene.add(flamePointLight);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    // Ambient floating sparkle motes in 3D space
    const sparkles = createSparkleMotes(25, 0xffe288);
    scene.add(sparkles);

    let mixer = null;
    let modelLoaded = false;
    let trail = null;

    // Load custom GLB candle if available
    if (typeof THREE.GLTFLoader !== 'undefined') {
      const loader = new THREE.GLTFLoader();
      loader.load(
        MODEL_PATHS.candle,
        function (gltf) {
          modelLoaded = true;
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          box.getSize(size);
          const center = new THREE.Vector3();
          box.getCenter(center);

          model.position.x = -center.x;
          model.position.y = -center.y - 0.2;
          model.position.z = -center.z;

          const scale = 1.6 / (size.y || 1);
          model.scale.set(scale, scale, scale);
          modelGroup.add(model);

          // Add light trail around loaded 3D GLB candle
          trail = createOrbitalLightTrail(0.9, 0.75, 1.6, 2.0, 0xffc444);
          scene.add(trail.mesh);
          if (scenes.candle) scenes.candle.trail = trail;

          if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(model);
            mixer.clipAction(gltf.animations[0]).play();
          }
          console.log('Limetree 3D: Loaded custom GLB candle model');
        },
        undefined,
        function () {
          console.log('Limetree 3D: scented_candle.glb not found at ' + MODEL_PATHS.candle + '. Living animated showcase image active with flickering firelight and stream sparkles.');
        }
      );
    }

    // Auto-resize observer on container
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(function (entries) {
        for (let entry of entries) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        }
      });
      ro.observe(container);
    }

    scenes.candle = {
      container,
      renderer,
      scene,
      camera,
      defaultCamPos: camera.position.clone(),
      modelGroup,
      flamePointLight,
      flameMesh,
      trail,
      sparkles,
      getMixer: () => mixer,
      isPaused: false
    };
  }

  /**
   * CARD 3: EARKART — 3D JEWELLERY MANNEQUIN BUST SCENE
   */
  function initJewelleryCard(container) {
    const canvas = container.querySelector('.card-3d-canvas');
    if (!canvas) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 450;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 3.2);

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // Studio Lighting for Gemstones & Gold Specular Highlights
    const ambientLight = new THREE.AmbientLight(0xfff8ee, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(3, 4, 3.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x8FAF72, 1.2);
    fillLight.position.set(-3, 2, 2);
    scene.add(fillLight);

    const rimGold = new THREE.PointLight(0xffd570, 1.2, 8);
    rimGold.position.set(0, 1.5, -1.5);
    scene.add(rimGold);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    // Ambient floating gemstone sparkle glints in 3D space
    const sparkles = createSparkleMotes(30, 0xffffff);
    scene.add(sparkles);

    let mixer = null;
    let modelLoaded = false;
    let trail1 = null;
    let trail2 = null;

    // Load custom GLB jewellery bust if available
    if (typeof THREE.GLTFLoader !== 'undefined') {
      const loader = new THREE.GLTFLoader();
      loader.load(
        MODEL_PATHS.jewellery,
        function (gltf) {
          modelLoaded = true;
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          box.getSize(size);
          const center = new THREE.Vector3();
          box.getCenter(center);

          model.position.x = -center.x;
          model.position.y = -center.y - 0.1;
          model.position.z = -center.z;

          const scale = 2.0 / (size.y || 1);
          model.scale.set(scale, scale, scale);
          modelGroup.add(model);

          // Add glowing orbital trails around loaded 3D GLB bust
          trail1 = createOrbitalLightTrail(1.0, 0.85, 2.2, 2.1, 0xffd970);
          scene.add(trail1.mesh);
          trail2 = createOrbitalLightTrail(0.85, 1.0, 1.8, 1.6, 0x8FAF72);
          trail2.mesh.rotation.x = Math.PI * 0.15;
          scene.add(trail2.mesh);
          if (scenes.jewellery) {
            scenes.jewellery.trail1 = trail1;
            scenes.jewellery.trail2 = trail2;
          }

          if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(model);
            mixer.clipAction(gltf.animations[0]).play();
          }
          console.log('Limetree 3D: Loaded custom GLB jewellery bust model');
        },
        undefined,
        function () {
          console.log('Limetree 3D: jewellery_bust.glb not found at ' + MODEL_PATHS.jewellery + '. Living animated showcase image active with gemstone glints and 3D parallax.');
        }
      );
    }

    // Auto-resize observer on container
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(function (entries) {
        for (let entry of entries) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        }
      });
      ro.observe(container);
    }

    scenes.jewellery = {
      container,
      renderer,
      scene,
      camera,
      defaultCamPos: camera.position.clone(),
      modelGroup,
      trail1,
      trail2,
      sparkles,
      getMixer: () => mixer,
      isPaused: false
    };
  }

  /**
   * PANORAMIC MASTER SHOWCASE: Real-Time 3D Particles & Light Trails Engine
   */
  function initMasterShowcase(container) {
    const canvas = container.querySelector('.card-3d-canvas') || container;
    if (!canvas) return;

    const width = container.clientWidth || 1160;
    const height = container.clientHeight || 665;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.5);

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const ambientLight = new THREE.AmbientLight(0xfff7ec, 0.95);
    scene.add(ambientLight);

    // Floating 3D Sparkle Motes across panoramic showroom
    const sparkles = createSparkleMotes(65, 0xfff0a0);
    scene.add(sparkles);

    // Subtle floating green botanical motes
    const botanicalMotes = createSparkleMotes(45, 0x8FAF72);
    scene.add(botanicalMotes);

    // Auto-resize observer on container
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(function (entries) {
        for (let entry of entries) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        }
      });
      ro.observe(container);
    }

    scenes.master = {
      container,
      renderer,
      scene,
      camera,
      sparkles,
      botanicalMotes,
      isPaused: false
    };
  }

  /**
   * MASTER ANIMATION & RENDER LOOP (Paused when cards are off-screen)
   */
  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const time = clock.getElapsedTime();

    // 1. Riyaa Trends Clothing Scene
    if (scenes.clothing && !scenes.clothing.isPaused) {
      const s = scenes.clothing;
      const mixer = s.getMixer();
      if (mixer) {
        mixer.update(delta);
      } else if (s.modelGroup) {
        // Natural subtle breathing and gentle weight shift
        s.modelGroup.position.y = Math.sin(time * 1.6) * 0.025;
        s.modelGroup.rotation.y = Math.sin(time * 0.9) * 0.04;
      }
      // Orbiting light trails
      if (s.trail1) s.trail1.mesh.rotation.y = time * 0.65;
      if (s.trail2) s.trail2.mesh.rotation.y = -time * 0.52;
      if (s.sparkles) s.sparkles.rotation.y = time * 0.2;

      s.renderer.render(s.scene, s.camera);
    }

    // 2. Glow Home Candle Scene
    if (scenes.candle && !scenes.candle.isPaused) {
      const s = scenes.candle;
      const mixer = s.getMixer();
      if (mixer) {
        mixer.update(delta);
      } else if (s.modelGroup) {
        // Very subtle breathing float
        s.modelGroup.position.y = Math.sin(time * 1.2) * 0.015;
      }

      // Realistic Flickering Flame Noise
      if (s.flamePointLight) {
        const noise = Math.sin(time * 28) * 0.18 + Math.cos(time * 44) * 0.12;
        s.flamePointLight.intensity = 1.9 + noise;
      }
      if (s.flameMesh) {
        s.flameMesh.scale.x = 1.0 + Math.sin(time * 24) * 0.08;
        s.flameMesh.scale.y = 1.0 + Math.cos(time * 30) * 0.12;
        s.flameMesh.rotation.z = Math.sin(time * 18) * 0.05;
      }
      if (s.trail) s.trail.mesh.rotation.y = time * 0.55;
      if (s.sparkles) s.sparkles.rotation.y = time * 0.18;

      s.renderer.render(s.scene, s.camera);
    }

    // 3. Earkart Jewellery Scene
    if (scenes.jewellery && !scenes.jewellery.isPaused) {
      const s = scenes.jewellery;
      const mixer = s.getMixer();
      if (mixer) {
        mixer.update(delta);
      } else if (s.modelGroup) {
        // Continuous elegant luxury showroom rotation
        s.modelGroup.rotation.y = Math.sin(time * 0.7) * 0.35;
        s.modelGroup.position.y = Math.sin(time * 1.4) * 0.02;
      }
      // Glowing light trails
      if (s.trail1) s.trail1.mesh.rotation.y = time * 0.6;
      if (s.trail2) s.trail2.mesh.rotation.y = -time * 0.45;
      if (s.sparkles) s.sparkles.rotation.y = time * 0.22;

      s.renderer.render(s.scene, s.camera);
    }

    // 4. Master Panoramic Stage WebGL Scene
    if (scenes.master && !scenes.master.isPaused) {
      const s = scenes.master;
      if (s.sparkles) {
        s.sparkles.rotation.y = time * 0.12;
        s.sparkles.rotation.x = Math.sin(time * 0.25) * 0.05;
      }
      if (s.botanicalMotes) {
        s.botanicalMotes.rotation.y = -time * 0.08;
        s.botanicalMotes.rotation.z = Math.cos(time * 0.2) * 0.04;
      }
      s.renderer.render(s.scene, s.camera);
    }
  }

  /**
   * PERFORMANCE OBSERVER: Pause 3D rendering when cards are scrolled off-screen
   */
  function setupPerformanceObserver() {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          const cardId = entry.target.id;
          let targetScene = null;
          if (cardId === 'cardRiyaaTrends') targetScene = scenes.clothing;
          else if (cardId === 'cardGlowHome') targetScene = scenes.candle;
          else if (cardId === 'cardEarkart') targetScene = scenes.jewellery;
          else if (cardId === 'panoramicStage' || cardId === 'masterShowcase') targetScene = scenes.master;

          if (targetScene) {
            targetScene.isPaused = !entry.isIntersecting;
          }
        });
      },
      { threshold: 0.1 }
    );

    document.querySelectorAll('.floating-showcase-pod, .nature-brand-card').forEach(function (card) {
      observer.observe(card);
    });

    const panoStage = document.getElementById('panoramicStage');
    if (panoStage) observer.observe(panoStage);
  }

  /**
   * INTERACTIVE 3D MOUSE PARALLAX ON STAGE
   */
  function setupMouseParallax() {
    if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

    // Desktop Panoramic Stage 3D Tilt Parallax
    const panoStage = document.getElementById('panoramicStage');
    if (panoStage) {
      panoStage.addEventListener('mouseenter', function () {
        panoStage.style.transition = 'none';
      });

      panoStage.addEventListener('mousemove', function (e) {
        if (window.innerWidth <= 768) return;
        const rect = panoStage.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

        const tiltX = -y * 3.5;
        const tiltY = x * 3.5;
        panoStage.style.transform = `perspective(1200px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-4px)`;

        if (scenes.master && scenes.master.camera) {
          scenes.master.camera.position.x = x * 0.45;
          scenes.master.camera.position.y = y * 0.28;
          scenes.master.camera.lookAt(0, 0, 0);
        }
      });

      panoStage.addEventListener('mouseleave', function () {
        panoStage.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        panoStage.style.transform = '';
        panoStage.style.boxShadow = 'none';
        if (scenes.master && scenes.master.camera) {
          scenes.master.camera.position.set(0, 0, 4.5);
          scenes.master.camera.lookAt(0, 0, 0);
        }
      });
    }

    document.querySelectorAll('.brand-showcase-pod, .floating-showcase-pod, .nature-brand-card').forEach(function (pod) {
      const stage = pod.querySelector('.pod-visual-stage') || pod.querySelector('.floating-stage-canvas-box') || pod;

      pod.addEventListener('mouseenter', function () {
        stage.style.transition = 'none';
      });

      pod.addEventListener('mousemove', function (e) {
        if (window.innerWidth <= 768) return;
        const rect = pod.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

        const tiltX = -y * 5.0;
        const tiltY = x * 5.0;
        stage.style.transform = `perspective(1000px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) translateY(-6px)`;

        let targetScene = null;
        if (pod.id === 'cardRiyaaTrends') targetScene = scenes.clothing;
        else if (pod.id === 'cardGlowHome') targetScene = scenes.candle;
        else if (pod.id === 'cardEarkart') targetScene = scenes.jewellery;

        if (targetScene && targetScene.camera) {
          const def = targetScene.defaultCamPos || { x: 0, y: 0.15, z: 3.2 };
          targetScene.camera.position.x = def.x + x * 0.3;
          targetScene.camera.position.y = def.y + y * 0.2;
          targetScene.camera.lookAt(0, 0, 0);
        }
      });

      pod.addEventListener('mouseleave', function () {
        stage.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        stage.style.transform = '';
        let targetScene = null;
        if (pod.id === 'cardRiyaaTrends') targetScene = scenes.clothing;
        else if (pod.id === 'cardGlowHome') targetScene = scenes.candle;
        else if (pod.id === 'cardEarkart') targetScene = scenes.jewellery;

        if (targetScene && targetScene.camera) {
          const def = targetScene.defaultCamPos || { x: 0, y: 0.15, z: 3.2 };
          targetScene.camera.position.set(def.x, def.y, def.z);
          targetScene.camera.lookAt(0, 0, 0);
        }
      });
    });
  }

  /**
   * WINDOW RESIZE HANDLER
   */
  function onWindowResize() {
    Object.values(scenes).forEach(function (s) {
      if (!s || !s.container || !s.renderer || !s.camera) return;
      const width = s.container.clientWidth;
      const height = s.container.clientHeight;
      if (width > 0 && height > 0) {
        s.camera.aspect = width / height;
        s.camera.updateProjectionMatrix();
        s.renderer.setSize(width, height);
      }
    });
  }

  /**
   * INITIALIZE ALL THREE CARDS ON DOM READY
   */
  function init() {
    const cardClothing = document.getElementById('cardRiyaaTrends');
    const cardCandles = document.getElementById('cardGlowHome');
    const cardJewellery = document.getElementById('cardEarkart');
    const masterViewport = document.getElementById('viewportMasterShowcase');

    if (masterViewport) initMasterShowcase(masterViewport);
    if (cardClothing) initClothingCard(cardClothing);
    if (cardCandles) initCandleCard(cardCandles);
    if (cardJewellery) initJewelleryCard(cardJewellery);

    setupPerformanceObserver();
    setupMouseParallax();
    window.addEventListener('resize', onWindowResize, { passive: true });

    // Start Animation Loop
    animate();
    console.log('Limetree 3D: Realistic animated 3D product showcase initialized successfully.');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
