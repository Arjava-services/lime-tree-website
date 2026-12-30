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
    grad.addColorStop(0.8, 'rgba(31, 87, 56, 0.4)');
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

    const rimLight = new THREE.DirectionalLight(0x1E5738, 1.1);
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
          trail2 = createOrbitalLightTrail(0.9, 1.1, 2.2, 1.8, 0x1E5738);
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
    let flameMesh = null;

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

    const fillLight = new THREE.DirectionalLight(0x1E5738, 1.2);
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
          trail2 = createOrbitalLightTrail(0.85, 1.0, 1.8, 1.6, 0x1E5738);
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
    const botanicalMotes = createSparkleMotes(45, 0x1E5738);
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

    // 5. Living 3D Boy Figurines (Grounded Pedestal + Chest Breathing + Eye Blink)
    const blinkAmount = computeNaturalBlink(time);
    for (let i = 0; i < livingBoys.length; i++) {
      const lb = livingBoys[i];
      if (!lb.isPaused && lb.container.offsetParent !== null) {
        lb.uniforms.uTime.value = time;
        lb.uniforms.uBlink.value = blinkAmount;
        lb.renderer.render(lb.scene, lb.camera);
      }
    }

    // 6. Ambient Botanical Leaf Breeze Canvas
    renderBotanicalBreeze(delta, time);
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
          else if (cardId === 'panoramicStage' || cardId === 'masterShowcase') {
            targetScene = scenes.master;
            if (showcaseBotanicalState) {
              showcaseBotanicalState.isPaused = !entry.isIntersecting;
            }
          }

          if (targetScene) {
            targetScene.isPaused = !entry.isIntersecting;
          }

          if (cardId === 'podRiyaaTrends' || cardId === 'cardRiyaaTrends') {
            livingBoys.forEach(function (lb) {
              if (entry.target.contains(lb.container) || entry.target === lb.container) {
                lb.isPaused = !entry.isIntersecting;
              }
            });
          }
        });
      },
      { threshold: 0.08 }
    );

    document.querySelectorAll('.floating-showcase-pod, .nature-brand-card, .mobile-brand-card').forEach(function (card) {
      observer.observe(card);
    });

    const masterSection = document.getElementById('masterShowcase');
    if (masterSection) observer.observe(masterSection);
  }

  /**
   * LIVING 3D BOY FIGURINE ENGINE
   * Grounded marble pedestal (0% movement) + natural chest breathing + gentle head idle + real UV eyelid blink.
   */
  const livingBoys = [];
  let showcaseBotanicalState = null;

  function computeNaturalBlink(time) {
    // Organic blink every ~4.1 seconds, with an occasional natural double-blink
    const cycle = 4.1;
    const periodIndex = Math.floor(time / cycle);
    const localT = time - periodIndex * cycle;

    function pulse(t, start, dur) {
      if (t < start || t > start + dur) return 0;
      const p = (t - start) / dur;
      return Math.sin(p * Math.PI);
    }

    let b = pulse(localT, 0.35, 0.17);
    if (periodIndex % 3 === 2) {
      b = Math.max(b, pulse(localT, 0.62, 0.15));
    }
    return b;
  }

  function initLivingBoyFigurines() {
    const containers = document.querySelectorAll('[data-live-boy="true"]');
    if (!containers.length) return;

    const vertexShader = `
      varying vec2 vUv;
      varying float vYaw;
      uniform float uTime;
      uniform float uAspect;

      vec2 rotateMetric(vec2 p, vec2 pivot, float angle, float aspect) {
        float c = cos(angle);
        float s = sin(angle);
        vec2 m = vec2((p.x - pivot.x) * aspect, p.y - pivot.y);
        vec2 r = vec2(m.x * c - m.y * s, m.x * s + m.y * c);
        return vec2(pivot.x + r.x / aspect, pivot.y + r.y);
      }

      void main() {
        vUv = uv;
        vec3 pos = position;

        // Slight bottom-anchored headroom margin (uv 0.98 hair -> 0.968) so hair never clips at top canvas edge
        pos.y = -0.5 + (pos.y + 0.5) * 0.988;

        // Plane coordinates are [-0.5, 0.5], whereas UV is [0, 1]
        vec2 p = pos.xy;

        // 1. Marble pedestal, sneakers, legs & shorts (uv.y <= 0.46): 100% steady, zero shake/wobble
        float torsoMask = smoothstep(0.46, 0.66, uv.y);
        float shoulderMask = smoothstep(0.62, 0.80, uv.y);
        float headMask = smoothstep(0.79, 0.84, uv.y);

        // 2. Calm, slow human ribcage breathing (~4.5s natural breath cycle)
        float breathRaw = sin(uTime * 1.38) * 0.5 + 0.5;
        float breathCycle = breathRaw * breathRaw * (3.0 - 2.0 * breathRaw); // smoothstep ease
        float chestBand = smoothstep(0.48, 0.60, uv.y) * (1.0 - smoothstep(0.76, 0.85, uv.y));
        float distFromSpine = (uv.x - 0.45);
        p.x += distFromSpine * chestBand * (0.013 * breathCycle);
        p.y += torsoMask * (0.0042 * breathCycle);

        // 3. Calm, poised shoulder/upper-body subtle 3D depth turn (~8.4s slow cycle, zero shake)
        float poisePhase = sin(uTime * 0.75);
        float torsoYaw = poisePhase * 0.038; // ~2.2 deg calm, deliberate poise
        vYaw = torsoYaw * torsoMask;

        // Keep central "GOOD VIBES" print crisp; only outer shoulder edges shift subtly in depth
        float edgeArmFactor = smoothstep(0.10, 0.24, abs(distFromSpine));
        p.x -= distFromSpine * shoulderMask * (1.0 - cos(torsoYaw));
        p.y += distFromSpine * sin(torsoYaw) * edgeArmFactor * shoulderMask * 0.008;

        // 4. Aspect-corrected calm head poise & gentle breath-synced nod around neck pivot (uv: 0.402, 0.815)
        vec2 neckPivot = vec2(-0.098, 0.305);
        float headTilt = sin(uTime * 0.75 + 0.45) * 0.026 * headMask; // ~1.5 deg calm, natural tilt
        p = rotateMetric(p, neckPivot, headTilt, uAspect);
        float headNod = -breathCycle * 0.0022 * headMask; // tiny relaxed chin settle on inhale
        p.y += headNod;

        pos.xy = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      varying vec2 vUv;
      varying float vYaw;
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uBlink;

      vec4 applyEyeBlink(vec4 col, vec2 uv, vec2 center, vec2 radius) {
        if (uBlink <= 0.005) return col;
        vec2 d = (uv - center) / radius;
        float dist = length(d);
        float inEye = clamp((1.0 - dist) * 3.2, 0.0, 1.0);
        if (inEye <= 0.0) return col;

        float lidBottom = 0.95 - 1.70 * uBlink;
        float aboveLid = clamp((d.y - lidBottom) * 4.2, 0.0, 1.0);
        float lidMask = inEye * aboveLid;
        if (lidMask <= 0.0) return col;

        // Sample boy's real upper eyelid skin right above the eye crease
        float normY = clamp((d.y - lidBottom) / max(0.22, 1.0 - lidBottom), 0.0, 1.0);
        float sampleV = center.y + radius.y * (0.76 + 0.55 * normY);
        vec3 skinCol = texture2D(uMap, vec2(uv.x, sampleV)).rgb;

        // Soft natural lash crease at bottom edge of descending eyelid
        float lashDist = (d.y - lidBottom) / 0.16;
        float lash = exp(-(lashDist * lashDist)) * inEye * (0.50 * uBlink);
        skinCol *= (1.0 - lash);

        return vec4(mix(col.rgb, skinCol, lidMask), col.a);
      }

      void main() {
        vec4 texel = texture2D(uMap, vUv);
        if (texel.a < 0.01) discard;

        texel = applyEyeBlink(texel, vUv, vec2(0.3619, 0.8787), vec2(0.0195, 0.0053));
        texel = applyEyeBlink(texel, vUv, vec2(0.4444, 0.8820), vec2(0.0195, 0.0053));

        // Subtle directional studio lighting modulation synced to 3D torso pose turn
        float studioShade = clamp(1.0 + vYaw * (vUv.x - 0.45) * 0.42, 0.94, 1.06);
        texel.rgb *= studioShade;

        gl_FragColor = texel;
      }
    `;

    const loader = new THREE.TextureLoader();
    loader.load(
      'assets/hd-isolated-boy.png',
      function (texture) {
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;

        containers.forEach(function (container) {
          const canvas = container.querySelector('.boy-living-canvas');
          if (!canvas) return;

          const width = container.clientWidth || 224;
          const height = container.clientHeight || 425;

          let renderer;
          try {
            renderer = new THREE.WebGLRenderer({
              canvas: canvas,
              alpha: true,
              antialias: true,
              premultipliedAlpha: false,
              powerPreference: 'high-performance'
            });
          } catch (e) {
            return;
          }

          renderer.setClearColor(0x000000, 0);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(width, height, false);

          const scene = new THREE.Scene();
          const camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
          camera.position.z = 1;

          const uniforms = {
            uMap: { value: texture },
            uTime: { value: 0 },
            uBlink: { value: 0 },
            uAspect: { value: width > 0 && height > 0 ? width / height : 630 / 1195 }
          };

          const material = new THREE.ShaderMaterial({
            uniforms: uniforms,
            vertexShader: vertexShader,
            fragmentShader: fragmentShader,
            transparent: true
          });

          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 36, 72), material);
          scene.add(mesh);

          let lastW = width;
          let lastH = height;

          if (window.ResizeObserver) {
            const ro = new ResizeObserver(function () {
              const w = container.clientWidth;
              const h = container.clientHeight;
              if (w > 0 && h > 0 && (Math.abs(w - lastW) > 1 || Math.abs(h - lastH) > 1)) {
                lastW = w;
                lastH = h;
                uniforms.uAspect.value = w / h;
                renderer.setSize(w, h, false);
              }
            });
            ro.observe(container);
          }

          // Render initial frame & reveal live WebGL layer seamlessly
          renderer.render(scene, camera);
          container.classList.add('is-webgl-live');

          livingBoys.push({
            container: container,
            renderer: renderer,
            scene: scene,
            camera: camera,
            uniforms: uniforms,
            isPaused: false
          });
        });
      },
      undefined,
      function () {
        console.log('Limetree 3D: Fallback static boy visual active.');
      }
    );
  }

  /**
   * AMBIENT BOTANICAL BREEZE CANVAS (Floating Organic Leaves, Zero Circles/Rings)
   */
  function initBotanicalBreezeCanvas() {
    const canvas = document.getElementById('showcaseBotanicalCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const section = document.getElementById('masterShowcase') || canvas.parentElement;
    let width = 0;
    let height = 0;

    function resize() {
      const newW = (section && section.clientWidth) || 1200;
      const newH = (section && section.clientHeight) || 680;
      if (width > 0 && Math.abs(newW - width) <= 2 && Math.abs(newH - height) <= 2) return;
      width = newW;
      height = newH;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const leafColors = [
      'rgba(20, 59, 38, 0.34)',
      'rgba(27, 77, 50, 0.30)',
      'rgba(15, 48, 30, 0.28)',
      'rgba(35, 92, 60, 0.26)'
    ];

    const leaves = [];
    for (let i = 0; i < 14; i++) {
      leaves.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 7 + Math.random() * 8,
        vx: 10 + Math.random() * 14,
        vy: 8 + Math.random() * 10,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.9,
        swayPhase: Math.random() * Math.PI * 2,
        color: leafColors[i % leafColors.length]
      });
    }

    if (window.ResizeObserver && section) {
      new ResizeObserver(resize).observe(section);
    }

    showcaseBotanicalState = {
      canvas: canvas,
      ctx: ctx,
      leaves: leaves,
      getWidth: () => width,
      getHeight: () => height,
      isPaused: false
    };
  }

  function renderBotanicalBreeze(delta, time) {
    if (!showcaseBotanicalState || showcaseBotanicalState.isPaused) return;
    const s = showcaseBotanicalState;
    const ctx = s.ctx;
    const w = s.getWidth();
    const h = s.getHeight();
    const dt = Math.min(delta, 0.05);

    ctx.clearRect(0, 0, w, h);

    s.leaves.forEach(function (leaf) {
      leaf.x += leaf.vx * dt;
      leaf.y += (leaf.vy + Math.sin(time * 1.4 + leaf.swayPhase) * 7) * dt;
      leaf.rot += leaf.rotSpeed * dt;

      if (leaf.x > w + 24) leaf.x = -24;
      if (leaf.y > h + 24) {
        leaf.y = -24;
        leaf.x = Math.random() * w;
      }

      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      const sz = leaf.size;
      ctx.moveTo(0, -sz);
      ctx.quadraticCurveTo(sz * 0.65, -sz * 0.2, 0, sz);
      ctx.quadraticCurveTo(-sz * 0.65, -sz * 0.2, 0, -sz);
      ctx.fill();
      ctx.restore();
    });
  }

  /**
   * STEADY SHOWCASE GUARD: Zero mouse-shake/wobble so 3D figurines remain razor-sharp
   */
  function setupMouseParallax() {
    // Intentionally kept rock-steady: mousemove perspective tilting caused image wobble.
    const panoStage = document.getElementById('panoramicStage');
    if (panoStage) {
      panoStage.style.transform = '';
    }
    document.querySelectorAll('.floating-showcase-pod, .pod-visual-stage').forEach(function (el) {
      el.style.transform = '';
    });
  }

  /**
   * STEADY PORTAL ENTRY NAVIGATION (Zero Jump/Shake on Click & bfcache-safe Back Navigation)
   */
  function setupShowcasePortalNavigation() {
    const grid = document.getElementById('floatingShowcaseGrid');
    const pods = document.querySelectorAll('.floating-showcase-pod');
    let navigating = false;

    window.addEventListener('pageshow', function () {
      navigating = false;
      if (grid) grid.classList.remove('portal-active');
      document.querySelectorAll('.entering-portal').forEach(function (el) {
        el.classList.remove('entering-portal');
      });
    });

    function triggerPortal(pod, href) {
      if (!href || navigating) return;
      navigating = true;
      if (grid) grid.classList.add('portal-active');
      if (pod) pod.classList.add('entering-portal');
      setTimeout(function () {
        window.location.href = href;
      }, 90);
    }

    pods.forEach(function (pod) {
      const href = pod.getAttribute('data-href');
      if (!href) return;

      pod.addEventListener('click', function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
        const anchor = e.target.closest('a');
        if (anchor && anchor.target === '_blank') return;
        e.preventDefault();
        triggerPortal(pod, (anchor && anchor.getAttribute('href')) || href);
      });

      pod.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerPortal(pod, href);
        }
      });
    });

    // Also enhance mobile cards with the same clean entry feedback
    document.querySelectorAll('.mobile-brand-card').forEach(function (card) {
      const href = card.getAttribute('data-href');
      if (!href) return;
      card.addEventListener('click', function (e) {
        if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const anchor = e.target.closest('a');
        if (anchor && anchor.target === '_blank') return;
        e.preventDefault();
        triggerPortal(card, (anchor && anchor.getAttribute('href')) || href);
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
   * INITIALIZE ALL THREE SHOWCASE PODS ON DOM READY
   */
  let animationStarted = false;
  function init() {
    const cardClothing = document.getElementById('cardRiyaaTrends');
    const cardCandles = document.getElementById('cardGlowHome');
    const cardJewellery = document.getElementById('cardEarkart');
    const masterViewport = document.getElementById('viewportMasterShowcase');

    if (masterViewport) initMasterShowcase(masterViewport);
    if (cardClothing) initClothingCard(cardClothing);
    if (cardCandles) initCandleCard(cardCandles);
    if (cardJewellery) initJewelleryCard(cardJewellery);

    initLivingBoyFigurines();
    setupPerformanceObserver();
    setupMouseParallax();
    setupShowcasePortalNavigation();
    if (!animationStarted) {
      window.addEventListener('resize', onWindowResize, { passive: true });
      animationStarted = true;
      animate();
    }
    console.log('Limetree 3D: Clean steady 3D figurine showcase initialized.');
  }

  window.limetree3D = { reinit: init };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
