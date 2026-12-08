/**
 * The Midnight Library — Three.js Revolving Circular Library Environment
 * Controlled by GSAP ScrollTrigger progress (0..1) rather than spinning uncontrollably.
 */
(function (global) {
  'use strict';

  const Library3D = {
    canvas: null,
    renderer: null,
    scene: null,
    camera: null,
    rotundaGroup: null,
    stairGroup: null,
    armillaryGroup: null,
    floatingBooks: [],
    dustPoints: null,
    wingLights: [],
    ambientLight: null,
    moonLight: null,
    moonBeamMesh: null,
    scrollProgress: 0,
    targetRotation: 0,
    currentRotation: 0,
    activeWingIndex: 0,
    pointerX: 0,
    pointerY: 0,
    reducedMotion: false,
    rafId: null,
    isInitialized: false,
    raycaster: null,
    mouseVec: null,
    onBookClick: null,

    init(canvasEl, options) {
      if (!canvasEl || typeof THREE === 'undefined') return false;
      this.canvas = canvasEl;
      this.reducedMotion = Boolean(options && options.reducedMotion);
      this.onBookClick = (options && options.onBookClick) || null;

      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: canvasEl,
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance'
        });
      } catch (e) {
        return false;
      }

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(canvasEl.clientWidth || window.innerWidth, canvasEl.clientHeight || window.innerHeight, false);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;

      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x100a20, 0.036);

      const aspect = (canvasEl.clientWidth || window.innerWidth) / Math.max(1, canvasEl.clientHeight || window.innerHeight);
      this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 120);
      this.camera.position.set(0, 3.6, 8.4);
      this.camera.lookAt(0, 2.4, 0);

      this.raycaster = new THREE.Raycaster();
      this.mouseVec = new THREE.Vector2();

      this._buildLights();
      this._buildFloorAndDome();
      this._buildRotundaShelves();
      this._buildCentralStaircase();
      this._buildFloatingBooks();
      this._buildDustParticles();
      this._bindEvents();

      this.isInitialized = true;
      this._animate();
      return true;
    },

    _buildLights() {
      this.ambientLight = new THREE.AmbientLight(0x8e79c7, 0.72);
      this.scene.add(this.ambientLight);

      const hemi = new THREE.HemisphereLight(0xcab8ff, 0x160e24, 0.55);
      this.scene.add(hemi);

      this.moonLight = new THREE.SpotLight(0xcfd9ff, 3.4, 42, Math.PI / 4.2, 0.65, 1.2);
      this.moonLight.position.set(0, 18, 2);
      this.moonLight.target.position.set(0, 0, 0);
      this.scene.add(this.moonLight);
      this.scene.add(this.moonLight.target);

      // Volumetric translucent moonlight shaft from dome
      const beamGeo = new THREE.ConeGeometry(7.2, 18, 32, 1, true);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xb7b8ff,
        transparent: true,
        opacity: 0.075,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.moonBeamMesh = new THREE.Mesh(beamGeo, beamMat);
      this.moonBeamMesh.position.set(0, 8.8, 0);
      this.scene.add(this.moonBeamMesh);
    },

    _buildFloorAndDome() {
      // Polished dark midnight floor
      const floorGeo = new THREE.CircleGeometry(18, 64);
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0x0b0816,
        roughness: 0.35,
        metalness: 0.45
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      this.scene.add(floor);

      // Celestial brass inlay rings on the floor
      const ringRadii = [3.6, 6.2, 9.8, 12.6];
      ringRadii.forEach((r, idx) => {
        const ringGeo = new THREE.RingGeometry(r - 0.04, r + 0.04, 72);
        const ringMat = new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? 0xd9b878 : 0x9b82d6,
          transparent: true,
          opacity: idx % 2 === 0 ? 0.34 : 0.2,
          side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.015;
        this.scene.add(ring);
      });

      // Distant starry canopy ring
      const starGeo = new THREE.BufferGeometry();
      const starCount = 320;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 0.45;
        const rad = 24 + Math.random() * 8;
        starPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        starPos[i * 3 + 1] = 10 + rad * Math.cos(phi) * 0.65;
        starPos[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0xf4e8ff,
        size: 0.14,
        transparent: true,
        opacity: 0.78
      });
      this.scene.add(new THREE.Points(starGeo, starMat));
    },

    _buildRotundaShelves() {
      this.rotundaGroup = new THREE.Group();
      this.scene.add(this.rotundaGroup);

      const wings = (global.MidnightLibrary && global.MidnightLibrary.Data && global.MidnightLibrary.Data.WINGS) || [];
      const radius = 11.4;
      const woodMat = new THREE.MeshStandardMaterial({ color: 0x24162c, roughness: 0.68, metalness: 0.18 });
      const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd3ad68, roughness: 0.35, metalness: 0.72 });
      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1a1126, roughness: 0.55, metalness: 0.25 });

      const spinePalette = [0x4c2d6e, 0x6b2f48, 0x2a4f4a, 0x263f6b, 0x7c5b2b, 0x3b234e, 0x5c2334, 0x1e334f];

      // Build 4 curved bookshelf wings wrapping around the circular rotunda
      const totalWings = 4;
      const shelfLevels = 4;
      const baysPerWing = 5;

      // Use InstancedMesh for hundreds of books cleanly at 60fps
      const bookGeo = new THREE.BoxGeometry(0.18, 0.72, 0.44);
      const bookMat = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.18 });
      const maxBooks = totalWings * baysPerWing * shelfLevels * 7;
      const instancedBooks = new THREE.InstancedMesh(bookGeo, bookMat, maxBooks);
      const dummy = new THREE.Object3D();
      const colorObj = new THREE.Color();
      let bookIndex = 0;

      for (let w = 0; w < totalWings; w++) {
        const wingAngle = Math.PI + (w * Math.PI) / 2;
        const wingData = wings[w] || { threeColor: 0x8b6fe6, bookId: 'unwritten-door' };

        // Wing colored accent light
        const wLight = new THREE.PointLight(wingData.threeColor, 2.4, 18, 1.4);
        wLight.position.set(Math.sin(wingAngle) * (radius - 2.6), 4.2, Math.cos(wingAngle) * (radius - 2.6));
        this.rotundaGroup.add(wLight);
        this.wingLights.push(wLight);

        // Glowing wing lantern crystal at arch top
        const orbGeo = new THREE.SphereGeometry(0.22, 16, 16);
        const orbMat = new THREE.MeshBasicMaterial({ color: wingData.threeColor });
        const orb = new THREE.Mesh(orbGeo, orbMat);
        orb.position.set(Math.sin(wingAngle) * (radius - 0.8), 6.9, Math.cos(wingAngle) * (radius - 0.8));
        this.rotundaGroup.add(orb);

        // Bookshelf bays along arc
        const arcSpan = Math.PI * 0.44;
        for (let b = 0; b <= baysPerWing; b++) {
          const frac = b / baysPerWing - 0.5;
          const ang = wingAngle + frac * arcSpan;
          const px = Math.sin(ang) * radius;
          const pz = Math.cos(ang) * radius;

          // Vertical gothic pillar
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 7.2, 0.55), pillarMat);
          pillar.position.set(px, 3.6, pz);
          pillar.rotation.y = ang;
          this.rotundaGroup.add(pillar);

          // Gold pillar capital
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.65), goldTrimMat);
          cap.position.set(px, 7.15, pz);
          cap.rotation.y = ang;
          this.rotundaGroup.add(cap);

          if (b < baysPerWing) {
            const midAng = wingAngle + ((b + 0.5) / baysPerWing - 0.5) * arcSpan;
            const mx = Math.sin(midAng) * radius;
            const mz = Math.cos(midAng) * radius;

            // Back panel for bay
            const backPanel = new THREE.Mesh(new THREE.BoxGeometry(2.15, 6.8, 0.14), woodMat);
            backPanel.position.set(Math.sin(midAng) * (radius + 0.25), 3.45, Math.cos(midAng) * (radius + 0.25));
            backPanel.rotation.y = midAng;
            this.rotundaGroup.add(backPanel);

            for (let s = 0; s < shelfLevels; s++) {
              const sy = 0.9 + s * 1.65;
              const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.56), woodMat);
              shelfBoard.position.set(mx, sy, mz);
              shelfBoard.rotation.y = midAng;
              this.rotundaGroup.add(shelfBoard);

              // Populate 7 books per shelf
              for (let k = 0; k < 7; k++) {
                if (bookIndex >= maxBooks) break;
                const offsetAlong = (k - 3) * 0.25;
                const tangentX = Math.cos(midAng) * offsetAlong;
                const tangentZ = -Math.sin(midAng) * offsetAlong;
                const hScale = 0.78 + ((k * 17 + s * 7 + w * 13) % 10) * 0.04;
                dummy.position.set(mx + tangentX, sy + 0.36 * hScale + 0.04, mz + tangentZ);
                dummy.rotation.set(0, midAng, ((k + s) % 5 === 0) ? 0.07 : 0);
                dummy.scale.set(0.9 + (k % 3) * 0.12, hScale, 1);
                dummy.updateMatrix();
                instancedBooks.setMatrixAt(bookIndex, dummy.matrix);

                const colHex = (k + s + w) % 4 === 0 ? wingData.threeColor : spinePalette[(k + s * 2 + w) % spinePalette.length];
                colorObj.setHex(colHex);
                instancedBooks.setColorAt(bookIndex, colorObj);
                bookIndex++;
              }
            }
          }
        }
      }

      instancedBooks.count = bookIndex;
      instancedBooks.instanceMatrix.needsUpdate = true;
      if (instancedBooks.instanceColor) instancedBooks.instanceColor.needsUpdate = true;
      this.rotundaGroup.add(instancedBooks);
    },

    _buildCentralStaircase() {
      this.stairGroup = new THREE.Group();
      this.scene.add(this.stairGroup);

      const brassMat = new THREE.MeshStandardMaterial({ color: 0xdfb972, roughness: 0.32, metalness: 0.78 });
      const stepMat = new THREE.MeshStandardMaterial({ color: 0x261834, roughness: 0.55, metalness: 0.22 });

      // Central spire column
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 8.8, 16), stepMat);
      col.position.y = 4.4;
      this.stairGroup.add(col);

      // Spiral steps winding upward
      const steps = 26;
      for (let i = 0; i < steps; i++) {
        const ang = i * 0.34;
        const y = 0.28 + i * 0.26;
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 0.52), stepMat);
        step.position.set(Math.cos(ang) * 1.15, y, Math.sin(ang) * 1.15);
        step.rotation.y = -ang;
        this.stairGroup.add(step);

        // Baluster post
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 6), brassMat);
        post.position.set(Math.cos(ang) * 1.85, y + 0.38, Math.sin(ang) * 1.85);
        this.stairGroup.add(post);
      }

      // Celestial brass armillary sphere hovering above staircase
      this.armillaryGroup = new THREE.Group();
      this.armillaryGroup.position.set(0, 7.6, 0);
      [1.25, 1.0, 0.74].forEach((r, idx) => {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032, 12, 48), brassMat);
        ring.rotation.x = idx * 0.8;
        ring.rotation.y = idx * 0.5;
        this.armillaryGroup.add(ring);
      });
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffefc2 })
      );
      this.armillaryGroup.add(core);
      this.stairGroup.add(this.armillaryGroup);
    },

    _buildFloatingBooks() {
      const wings = (global.MidnightLibrary && global.MidnightLibrary.Data && global.MidnightLibrary.Data.WINGS) || [];
      const pageMat = new THREE.MeshStandardMaterial({ color: 0xf4ead5, roughness: 0.75 });

      for (let i = 0; i < 12; i++) {
        const wing = wings[i % wings.length] || { threeColor: 0xb497ff, bookId: 'unwritten-door' };
        const bookGroup = new THREE.Group();

        const coverMat = new THREE.MeshStandardMaterial({
          color: wing.threeColor,
          emissive: wing.threeColor,
          emissiveIntensity: 0.24,
          roughness: 0.45,
          metalness: 0.35
        });

        // Open V-shaped book
        const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.62), coverMat);
        leftWing.position.x = -0.21;
        leftWing.rotation.z = 0.28;
        const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.62), coverMat);
        rightWing.position.x = 0.21;
        rightWing.rotation.z = -0.28;

        const leftPages = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.04, 0.56), pageMat);
        leftPages.position.set(-0.2, 0.03, 0);
        leftPages.rotation.z = 0.28;
        const rightPages = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.04, 0.56), pageMat);
        rightPages.position.set(0.2, 0.03, 0);
        rightPages.rotation.z = -0.28;

        bookGroup.add(leftWing, rightWing, leftPages, rightPages);

        const angle = (i / 12) * Math.PI * 2;
        const orbitR = 3.2 + (i % 3) * 1.45;
        const baseY = 1.6 + (i % 4) * 1.25;
        bookGroup.position.set(Math.cos(angle) * orbitR, baseY, Math.sin(angle) * orbitR);
        bookGroup.userData = {
          baseAngle: angle,
          orbitR: orbitR,
          baseY: baseY,
          phase: i * 0.9,
          bookId: wing.bookId
        };

        this.scene.add(bookGroup);
        this.floatingBooks.push(bookGroup);
      }
    },

    _buildDustParticles() {
      const count = 580;
      const geo = new THREE.BufferGeometry();
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.random() * 11.5;
        pos[i * 3] = Math.cos(ang) * rad;
        pos[i * 3 + 1] = 0.3 + Math.random() * 11;
        pos[i * 3 + 2] = Math.sin(ang) * rad;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xf4dca8,
        size: 0.085,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this.dustPoints = new THREE.Points(geo, mat);
      this.scene.add(this.dustPoints);
    },

    _bindEvents() {
      window.addEventListener('resize', () => this.resize());
      this.canvas.addEventListener('pointermove', (e) => {
        const rect = this.canvas.getBoundingClientRect();
        this.pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      });
      this.canvas.addEventListener('click', (e) => {
        if (!this.onBookClick || !this.raycaster) return;
        const rect = this.canvas.getBoundingClientRect();
        this.mouseVec.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouseVec.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        this.raycaster.setFromCamera(this.mouseVec, this.camera);
        const hits = this.raycaster.intersectObjects(this.floatingBooks, true);
        if (hits.length > 0) {
          let obj = hits[0].object;
          while (obj && !obj.userData.bookId && obj.parent) obj = obj.parent;
          if (obj && obj.userData.bookId) {
            this.onBookClick(obj.userData.bookId);
          }
        }
      });
    },

    resize() {
      if (!this.renderer || !this.canvas || !this.camera) return;
      const w = this.canvas.clientWidth || window.innerWidth;
      const h = this.canvas.clientHeight || window.innerHeight;
      this.camera.aspect = w / Math.max(1, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
    },

    /**
     * Set scroll progress (0..1) through the 4 library wings.
     * Rotates the circular library smoothly in controlled 90-degree increments.
     */
    setScrollProgress(progress) {
      this.scrollProgress = Math.max(0, Math.min(1, progress));
      // 0 -> Wing 0 (0 deg), 1 -> Wing 3 (270 deg)
      this.targetRotation = -this.scrollProgress * (Math.PI * 1.5);
      const wingIdx = Math.min(3, Math.floor(this.scrollProgress * 3.999));
      if (wingIdx !== this.activeWingIndex) {
        this.activeWingIndex = wingIdx;
        this._applyWingPalette(wingIdx);
      }
    },

    _applyWingPalette(idx) {
      const wings = (global.MidnightLibrary && global.MidnightLibrary.Data && global.MidnightLibrary.Data.WINGS) || [];
      const w = wings[idx];
      if (!w || !this.scene) return;
      if (this.scene.fog) this.scene.fog.color.setHex(w.fogColor);
      if (this.moonLight) this.moonLight.color.setHex(w.threeColor);
      if (this.moonBeamMesh && this.moonBeamMesh.material) {
        this.moonBeamMesh.material.color.setHex(w.threeColor);
      }
    },

    _animate() {
      this.rafId = requestAnimationFrame(() => this._animate());
      if (!this.renderer || !this.scene || !this.camera) return;

      const t = performance.now() * 0.001;
      const ease = this.reducedMotion ? 0.25 : 0.085;
      this.currentRotation += (this.targetRotation - this.currentRotation) * ease;

      if (this.rotundaGroup) {
        this.rotundaGroup.rotation.y = this.currentRotation;
      }

      if (!this.reducedMotion) {
        if (this.stairGroup) {
          this.stairGroup.rotation.y = this.currentRotation * 0.45;
        }
        if (this.armillaryGroup) {
          this.armillaryGroup.rotation.y = t * 0.28;
          this.armillaryGroup.rotation.z = Math.sin(t * 0.4) * 0.16;
        }
        if (this.dustPoints) {
          this.dustPoints.rotation.y = t * 0.03 + this.currentRotation * 0.2;
        }
        this.floatingBooks.forEach((b) => {
          const d = b.userData;
          const orbAng = d.baseAngle + t * 0.14 + this.currentRotation * 0.3;
          b.position.x = Math.cos(orbAng) * d.orbitR;
          b.position.z = Math.sin(orbAng) * d.orbitR;
          b.position.y = d.baseY + Math.sin(t * 1.15 + d.phase) * 0.28;
          b.rotation.y = -orbAng + Math.sin(t * 0.7 + d.phase) * 0.25;
        });
      }

      // Gentle camera parallax & scroll depth breathing (placed inside rotunda so rear shelves never occlude)
      const isDesktop = (this.canvas ? this.canvas.clientWidth : window.innerWidth) >= 880;
      const lookX = isDesktop ? -1.4 : 0;
      const camZ = 8.4 - Math.sin(this.scrollProgress * Math.PI) * 0.8;
      const camY = 3.55 + Math.sin(this.scrollProgress * Math.PI * 2) * 0.3;
      this.camera.position.x += (this.pointerX * 0.5 + (isDesktop ? -0.6 : 0) - this.camera.position.x) * 0.06;
      this.camera.position.y += (camY + this.pointerY * 0.35 - this.camera.position.y) * 0.06;
      this.camera.position.z += (camZ - this.camera.position.z) * 0.06;
      this.camera.lookAt(lookX, 2.6, -1.2);

      this.renderer.render(this.scene, this.camera);
    }
  };

  global.MidnightLibrary = global.MidnightLibrary || {};
  global.MidnightLibrary.Library3D = Library3D;
})(window);
