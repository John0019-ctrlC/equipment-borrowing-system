(function () {
    function previewUnavailable() {
      const frame = document.getElementById('viewport-frame');
      frame.textContent = '3D preview unavailable on this device.';
      document.querySelectorAll('.carousel-controls,.carousel-dots').forEach(el => el.style.display='none');
    }
    if (!window.THREE?.OrbitControls) return previewUnavailable();
// =========================================================================
    // 1. UI ELEMENT REFERENCES & APPLICATION STATE
    // =========================================================================
    const container = document.getElementById('canvas-container');
    const pageBody = document.getElementById('page-body');
    const heroDecor = document.getElementById('hero-decor');
    const contextHeader = document.getElementById('context-header');
    const projectorCard = document.getElementById('projector-card');
    const cardTopBar = document.getElementById('card-top-bar');
    const cardDetails = document.getElementById('card-details');
    const trackedBadge = document.getElementById('tracked-badge');
    const viewportFrame = document.getElementById('viewport-frame');

    const btnBeam = document.getElementById('btn-beam');
    const beamStatus = document.getElementById('beam-status');
    const btnRotate = document.getElementById('btn-rotate');
    const rotateStatus = document.getElementById('rotate-status');
    const btnCycle = document.getElementById('btn-cycle');
    const cycleStatus = document.getElementById('cycle-status');
    const btnMode = document.getElementById('btn-mode');
    const modeLabel = document.getElementById('mode-label');
    const btnReset = document.getElementById('btn-reset');

    const itemCategory = document.getElementById('item-category');
    const itemTitle = document.getElementById('item-title');
    const itemDesc = document.getElementById('item-desc');
    const carouselDots = document.querySelectorAll('#carousel-dots button');

    const state = {
      beamOn: false,
      autoRotate: true,
      autoCycle: true,
      cardMode: true,
      currentIndex: 0
    };

    // =========================================================================
    // 2. THREE.JS SCENE, CAMERA, RENDERER & ORBIT CONTROLS
    // =========================================================================
    const scene = new THREE.Scene();

    const defaultCamPos = new THREE.Vector3(3.4, 2.2, 4.2);
    const defaultTarget = new THREE.Vector3(0, -0.05, 0);

    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 400) / (container.clientHeight || 300),
      0.1,
      100
    );
    camera.position.copy(defaultCamPos);

    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { return previewUnavailable(); }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || 400, container.clientHeight || 300);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.autoRotate = state.autoRotate;
    controls.autoRotateSpeed = 1.6;
    controls.minDistance = 2.6;
    controls.maxDistance = 9.0;
    controls.maxPolarAngle = Math.PI / 2 + 0.15;
    controls.update();

    // =========================================================================
    // 3. STUDIO LIGHTING (High-Contrast 3D Depth)
    // =========================================================================
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.38);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x0f172a, 0.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(5.5, 8, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    // Strong cool blue rim light to carve out the charcoal silhouette
    const rimLight = new THREE.DirectionalLight(0x3b82f6, 1.25);
    rimLight.position.set(-5.5, 3.5, -4.5);
    scene.add(rimLight);

    // Subtle soft fill light on the shadow side
    const fillLight = new THREE.DirectionalLight(0xbfdbfe, 0.45);
    fillLight.position.set(-4, -1.5, 4);
    scene.add(fillLight);

    // =========================================================================
    // 4. HELPER: ROUNDED RECTANGLE EXTRUSION & PROCEDURAL TEXTURES
    // =========================================================================
    function createRoundedBoxGeometry(width, height, depth, radius, smoothness) {
      const shape = new THREE.Shape();
      const eps = 0.00001;
      const r = radius - eps;
      const w = width / 2;
      const d = depth / 2;

      shape.absarc(-w + r, -d + r, r, Math.PI, Math.PI * 1.5, false);
      shape.absarc(w - r, -d + r, r, Math.PI * 1.5, Math.PI * 2, false);
      shape.absarc(w - r, d - r, r, 0, Math.PI * 0.5, false);
      shape.absarc(-w + r, d - r, r, Math.PI * 0.5, Math.PI, false);

      const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: height - radius * 2,
        bevelEnabled: true,
        bevelSegments: smoothness * 2,
        steps: 1,
        bevelSize: radius,
        bevelThickness: radius,
        curveSegments: smoothness
      });

      geometry.center();
      geometry.rotateX(Math.PI / 2);
      return geometry;
    }

    // Soft radial contact shadow texture generated procedurally
    function createContactShadowTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      const gradient = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
      gradient.addColorStop(0, 'rgba(15, 23, 42, 0.52)');
      gradient.addColorStop(0.5, 'rgba(15, 23, 42, 0.22)');
      gradient.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(canvas);
    }

    // Subtle brushed metal canvas texture for top inlay
    function createBrushedMetalTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 650; i++) {
        const y = Math.random() * 256;
        const alpha = 0.04 + Math.random() * 0.08;
        ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(15,23,42,${alpha})`;
        ctx.fillRect(0, y, 256, 1);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      return tex;
    }

    // Knurled grip bump/map for focus & zoom rings
    function createKnurledTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 128;
      canvas.height = 32;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 128, 32);
      for (let x = 0; x < 128; x += 4) {
        ctx.fillStyle = '#64748b';
        ctx.fillRect(x, 0, 1.5, 32);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(x + 1.5, 0, 1.5, 32);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3, 1);
      return tex;
    }

    // =========================================================================
    // 5. PROCEDURAL 3D MULTIMEDIA PROJECTOR MODEL (TWO-TONE INDUSTRIAL)
    // =========================================================================
    const projectorGroup = new THREE.Group();
    scene.add(projectorGroup);

    // Slight tilt up to emulate adjustable front kickstand foot
    projectorGroup.rotation.x = -0.04;

    // Materials — High Contrast Two-Tone Palette
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x334155, // Sleek matte slate-gray / charcoal
      roughness: 0.42,
      metalness: 0.22
    });

    const chassisDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b, // Darker slate lower skirt & bevels
      roughness: 0.48,
      metalness: 0.28
    });

    const brushedSilverMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      map: createBrushedMetalTexture(),
      roughness: 0.26,
      metalness: 0.72
    });

    const anodizedBlackMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a, // Dark anodized aluminum for grilles & barrel
      roughness: 0.36,
      metalness: 0.65
    });

    const cobaltAccentMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb, // CCS OrgHub cobalt blue accent trim
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.12,
      roughness: 0.25,
      metalness: 0.45
    });

    const rubberFootMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.9,
      metalness: 0.05
    });

    const knurledMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      map: createKnurledTexture(),
      bumpMap: createKnurledTexture(),
      bumpScale: 0.03,
      roughness: 0.55,
      metalness: 0.5
    });

    const glossBlackMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.12,
      metalness: 0.8
    });

    const metalPortMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.25,
      metalness: 0.9
    });

    const glassLensMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.32,
      roughness: 0.04,
      metalness: 0.18,
      transmission: 0.58,
      transparent: true,
      opacity: 0.94,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04
    });

    // Main rounded charcoal body
    const bodyGeo = createRoundedBoxGeometry(2.64, 0.86, 1.92, 0.2, 6);
    const bodyMesh = new THREE.Mesh(bodyGeo, chassisMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    projectorGroup.add(bodyMesh);

    // Lower dark chassis skirt for grounded contrast
    const skirtGeo = createRoundedBoxGeometry(2.58, 0.18, 1.86, 0.14, 4);
    const skirtMesh = new THREE.Mesh(skirtGeo, chassisDarkMat);
    skirtMesh.position.set(0, -0.35, 0);
    projectorGroup.add(skirtMesh);

    // Sharp Cobalt-Blue Accent Belt wrapping the front & sides
    const beltGeo = createRoundedBoxGeometry(2.66, 0.045, 1.94, 0.18, 4);
    const beltMesh = new THREE.Mesh(beltGeo, cobaltAccentMat);
    beltMesh.position.set(0, 0.19, 0);
    projectorGroup.add(beltMesh);

    // Contrasting Brushed-Silver Metallic Top Inlay
    const topPlateGeo = createRoundedBoxGeometry(2.38, 0.06, 1.66, 0.15, 5);
    const topPlate = new THREE.Mesh(topPlateGeo, brushedSilverMat);
    topPlate.position.set(0, 0.42, 0);
    topPlate.castShadow = true;
    topPlate.receiveShadow = true;
    projectorGroup.add(topPlate);

    // Right-side dark anodized intake band
    const rightBandGeo = createRoundedBoxGeometry(0.42, 0.88, 1.93, 0.14, 5);
    const rightBand = new THREE.Mesh(rightBandGeo, anodizedBlackMat);
    rightBand.position.set(0.72, 0, 0);
    projectorGroup.add(rightBand);

    // ---- PROMINENT FRONT LENS ASSEMBLY (Front-Left) ----
    const lensGroup = new THREE.Group();
    lensGroup.position.set(-0.62, 0.0, 0.94);
    projectorGroup.add(lensGroup);

    // Deep matte-black outer recessed housing
    const bezelGeo = new THREE.CylinderGeometry(0.4, 0.43, 0.18, 40);
    bezelGeo.rotateX(Math.PI / 2);
    const bezel = new THREE.Mesh(bezelGeo, anodizedBlackMat);
    bezel.position.z = 0.04;
    lensGroup.add(bezel);

    // Cobalt-blue glowing subtle rim ring
    const blueRimGeo = new THREE.TorusGeometry(0.355, 0.016, 16, 48);
    const blueRimMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const blueRim = new THREE.Mesh(blueRimGeo, blueRimMat);
    blueRim.position.z = 0.125;
    lensGroup.add(blueRim);

    // Knurled metallic focus barrel ring
    const barrelRingGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.12, 40);
    barrelRingGeo.rotateX(Math.PI / 2);
    const barrelRing = new THREE.Mesh(barrelRingGeo, knurledMat);
    barrelRing.position.z = 0.11;
    lensGroup.add(barrelRing);

    // Inner brushed metal trim ring
    const trimGeo = new THREE.TorusGeometry(0.28, 0.022, 16, 40);
    const trim = new THREE.Mesh(trimGeo, metalPortMat);
    trim.position.z = 0.16;
    lensGroup.add(trim);

    // Glossy blue-tinted optical glass lens dome
    const lensGeo = new THREE.SphereGeometry(0.26, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.46);
    lensGeo.rotateX(Math.PI / 2);
    const lensGlass = new THREE.Mesh(lensGeo, glassLensMat);
    lensGlass.position.z = 0.06;
    lensGroup.add(lensGlass);

    // Dark inner optical chamber behind glass
    const innerChamberGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.04, 32);
    innerChamberGeo.rotateX(Math.PI / 2);
    const innerChamber = new THREE.Mesh(innerChamberGeo, glossBlackMat);
    innerChamber.position.z = 0.09;
    lensGroup.add(innerChamber);

    // Crisp dual reflection glints inside lens
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 });
    const glint1 = new THREE.Mesh(new THREE.CircleGeometry(0.052, 16), glintMat);
    glint1.position.set(-0.085, 0.085, 0.19);
    const glint2 = new THREE.Mesh(new THREE.CircleGeometry(0.022, 16), glintMat);
    glint2.position.set(0.09, -0.075, 0.185);
    lensGroup.add(glint1, glint2);

    // ---- VOLUMETRIC LIGHT BEAM + FLOATING DUST PARTICLES ----
    const beamLength = 4.6;
    const beamGeo = new THREE.ConeGeometry(1.48, beamLength, 44, 1, true);
    beamGeo.rotateX(-Math.PI / 2);
    beamGeo.translate(0, 0, beamLength / 2);

    const beamCanvas = document.createElement('canvas');
    beamCanvas.width = 64;
    beamCanvas.height = 256;
    const bCtx = beamCanvas.getContext('2d');
    const bGrad = bCtx.createLinearGradient(0, 0, 0, 256);
    bGrad.addColorStop(0, 'rgba(186, 230, 253, 0.56)');
    bGrad.addColorStop(0.28, 'rgba(96, 165, 250, 0.24)');
    bGrad.addColorStop(0.75, 'rgba(59, 130, 246, 0.06)');
    bGrad.addColorStop(1, 'rgba(59, 130, 246, 0)');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(0, 0, 64, 256);
    const beamTexture = new THREE.CanvasTexture(beamCanvas);

    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTexture,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });

    const lightBeam = new THREE.Mesh(beamGeo, beamMat);
    lightBeam.position.set(0, 0, 0.12);
    lightBeam.visible = false;
    lensGroup.add(lightBeam);

    // Floating dust particles inside the projection cone
    const dustCount = 48;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const z = 0.3 + Math.random() * 3.8;
      const maxR = (z / beamLength) * 1.25;
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * maxR;
      dustPositions[i * 3] = Math.cos(angle) * r;
      dustPositions[i * 3 + 1] = Math.sin(angle) * r;
      dustPositions[i * 3 + 2] = z;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 0.045,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    dustPoints.visible = false;
    lensGroup.add(dustPoints);

    // Subtle point light at the lens when beam is ON
    const lensGlowLight = new THREE.PointLight(0x60a5fa, 0, 6.5);
    lensGlowLight.position.set(-0.62, 0.0, 1.45);
    projectorGroup.add(lensGlowLight);

    // ---- TOP KNURLED FOCUS & ZOOM DIALS ----
    const dialRecessGeo = createRoundedBoxGeometry(0.76, 0.05, 0.38, 0.08, 3);
    const dialRecess = new THREE.Mesh(dialRecessGeo, anodizedBlackMat);
    dialRecess.position.set(-0.62, 0.435, 0.54);
    projectorGroup.add(dialRecess);

    const focusRingGeo = new THREE.CylinderGeometry(0.145, 0.145, 0.075, 32);
    const focusRing = new THREE.Mesh(focusRingGeo, knurledMat);
    focusRing.position.set(-0.79, 0.475, 0.54);
    projectorGroup.add(focusRing);

    const zoomRingGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.075, 32);
    const zoomRing = new THREE.Mesh(zoomRingGeo, knurledMat);
    zoomRing.position.set(-0.45, 0.475, 0.54);
    projectorGroup.add(zoomRing);

    // Cobalt dot markers on dials
    const dialCapGeo = new THREE.CylinderGeometry(0.125, 0.125, 0.01, 28);
    const focusCap = new THREE.Mesh(dialCapGeo, anodizedBlackMat);
    focusCap.position.set(-0.79, 0.515, 0.54);
    const zoomCap = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.01, 28), anodizedBlackMat);
    zoomCap.position.set(-0.45, 0.515, 0.54);
    projectorGroup.add(focusCap, zoomCap);

    // ---- TOP CONTROL KEYPAD & ILLUMINATED POWER BUTTON ----
    const keypadBaseGeo = createRoundedBoxGeometry(0.68, 0.03, 0.58, 0.07, 3);
    const keypadBase = new THREE.Mesh(keypadBaseGeo, chassisDarkMat);
    keypadBase.position.set(0.72, 0.445, -0.26);
    projectorGroup.add(keypadBase);

    // Illuminated blue power button
    const pwrRingGeo = new THREE.TorusGeometry(0.075, 0.014, 12, 24);
    pwrRingGeo.rotateX(Math.PI / 2);
    const pwrRing = new THREE.Mesh(pwrRingGeo, new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
    pwrRing.position.set(0.92, 0.465, -0.4);
    projectorGroup.add(pwrRing);

    // Directional navigation buttons
    const navBtnGeo = new THREE.BoxGeometry(0.11, 0.025, 0.11);
    const navPositions = [
      [0.64, 0.465, -0.26],
      [0.64, 0.465, -0.1],
      [0.64, 0.465, -0.42],
      [0.48, 0.465, -0.26],
      [0.8, 0.465, -0.26]
    ];
    navPositions.forEach(([x, y, z]) => {
      const b = new THREE.Mesh(navBtnGeo, brushedSilverMat);
      b.position.set(x, y, z);
      projectorGroup.add(b);
    });

    // Bright LED Status Indicators (Green power LED + Blue signal LED)
    const ledHousingGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.02, 16);
    const ledHousing1 = new THREE.Mesh(ledHousingGeo, anodizedBlackMat);
    ledHousing1.position.set(0.92, 0.45, 0.62);
    const ledHousing2 = new THREE.Mesh(ledHousingGeo, anodizedBlackMat);
    ledHousing2.position.set(0.78, 0.45, 0.62);
    projectorGroup.add(ledHousing1, ledHousing2);

    const ledMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const ledDot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 16), ledMat);
    ledDot.position.set(0.92, 0.462, 0.62);
    const signalDot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 16), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    signalDot.position.set(0.78, 0.462, 0.62);
    projectorGroup.add(ledDot, signalDot);

    // ---- SIDE ANODIZED ALUMINUM VENTILATION GRILLES ----
    const ventGroupLeft = new THREE.Group();
    const ventGroupRight = new THREE.Group();
    const ventBackplateGeo = new THREE.BoxGeometry(0.03, 0.46, 1.14);
    const leftBackplate = new THREE.Mesh(ventBackplateGeo, glossBlackMat);
    leftBackplate.position.set(-1.31, -0.02, 0);
    const rightBackplate = new THREE.Mesh(ventBackplateGeo, glossBlackMat);
    rightBackplate.position.set(1.31, -0.02, 0);
    ventGroupLeft.add(leftBackplate);
    ventGroupRight.add(rightBackplate);

    const slatGeo = new THREE.BoxGeometry(0.045, 0.032, 1.06);
    for (let i = 0; i < 6; i++) {
      const yOffset = -0.19 + i * 0.072;
      const leftSlat = new THREE.Mesh(slatGeo, anodizedBlackMat);
      leftSlat.position.set(-1.32, yOffset, 0);
      ventGroupLeft.add(leftSlat);

      const rightSlat = new THREE.Mesh(slatGeo, anodizedBlackMat);
      rightSlat.position.set(1.32, yOffset, 0);
      ventGroupRight.add(rightSlat);
    }
    projectorGroup.add(ventGroupLeft);
    projectorGroup.add(ventGroupRight);

    // ---- REAR I/O PANEL (HDMI, VGA, USB, Audio, Power Socket) ----
    const ioPlateGeo = new THREE.BoxGeometry(1.92, 0.36, 0.05);
    const ioPlate = new THREE.Mesh(ioPlateGeo, anodizedBlackMat);
    ioPlate.position.set(0, -0.06, -0.95);
    projectorGroup.add(ioPlate);

    // HDMI Ports (2x)
    const hdmiGeo = new THREE.BoxGeometry(0.22, 0.08, 0.06);
    const hdmi1 = new THREE.Mesh(hdmiGeo, metalPortMat);
    hdmi1.position.set(-0.7, -0.02, -0.97);
    const hdmi2 = new THREE.Mesh(hdmiGeo, metalPortMat);
    hdmi2.position.set(-0.4, -0.02, -0.97);
    projectorGroup.add(hdmi1, hdmi2);

    // Classic Blue VGA Port
    const vgaGeo = new THREE.BoxGeometry(0.28, 0.12, 0.06);
    const vgaPort = new THREE.Mesh(vgaGeo, cobaltAccentMat);
    vgaPort.position.set(-0.06, -0.02, -0.97);
    projectorGroup.add(vgaPort);

    // USB-A Port
    const usbGeo = new THREE.BoxGeometry(0.2, 0.09, 0.06);
    const usbPort = new THREE.Mesh(usbGeo, new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.35,
      metalness: 0.5
    }));
    usbPort.position.set(0.26, -0.02, -0.97);
    projectorGroup.add(usbPort);

    // Audio Jack
    const audioGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.06, 16);
    audioGeo.rotateX(Math.PI / 2);
    const audioPort = new THREE.Mesh(audioGeo, metalPortMat);
    audioPort.position.set(0.49, -0.02, -0.97);
    projectorGroup.add(audioPort);

    // AC Power Socket
    const powerGeo = new THREE.BoxGeometry(0.26, 0.16, 0.06);
    const powerPort = new THREE.Mesh(powerGeo, glossBlackMat);
    powerPort.position.set(0.76, -0.04, -0.97);
    projectorGroup.add(powerPort);

    // ---- RUBBERIZED ADJUSTABLE FRONT KICKSTAND & REAR FEET ----
    const kickstandGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.18, 24);
    const kickstand = new THREE.Mesh(kickstandGeo, rubberFootMat);
    kickstand.position.set(0, -0.5, 0.68);
    projectorGroup.add(kickstand);

    const rearFootGeo = new THREE.CylinderGeometry(0.095, 0.105, 0.08, 24);
    const rearFootL = new THREE.Mesh(rearFootGeo, rubberFootMat);
    rearFootL.position.set(-0.92, -0.46, -0.62);
    const rearFootR = new THREE.Mesh(rearFootGeo, rubberFootMat);
    rearFootR.position.set(0.92, -0.46, -0.62);
    projectorGroup.add(rearFootL, rearFootR);

    // Crisp Contact Shadow Plane underneath
    const shadowGeo = new THREE.PlaneGeometry(4.4, 3.3);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.y = -0.66;
    scene.add(shadowPlane);

    // =========================================================================
    // 5B. ADDITIONAL 3D EQUIPMENT MODELS (MICROPHONE, CHAIR, BASKETBALL)
    // =========================================================================
    // --- 2. DYNAMIC MICROPHONE (aligned upright, then tilted as a single unit) ---
    const micGroup = new THREE.Group();
    const micBody = new THREE.Group();

    // Tapered matte-black handle
    const micHandleGeo = new THREE.CylinderGeometry(0.16, 0.11, 1.5, 32);
    const micHandle = new THREE.Mesh(micHandleGeo, anodizedBlackMat);
    micHandle.position.set(0, -0.15, 0);
    micBody.add(micHandle);

    // Metallic bottom XLR connector cap
    const micBottomCapGeo = new THREE.CylinderGeometry(0.11, 0.09, 0.16, 28);
    const micBottomCap = new THREE.Mesh(micBottomCapGeo, metalPortMat);
    micBottomCap.position.set(0, -0.94, 0);
    micBody.add(micBottomCap);

    // Cobalt-blue accent ring near the top of the handle
    const micGripRing = new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.018, 12, 32), cobaltAccentMat);
    micGripRing.position.set(0, 0.42, 0);
    micGripRing.rotation.x = Math.PI / 2;
    micBody.add(micGripRing);

    // On/Off slide switch aligned flush on the front of the handle
    const micSwitchBezel = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.24, 0.04), anodizedBlackMat);
    micSwitchBezel.position.set(0, 0.05, 0.135);
    micBody.add(micSwitchBezel);
    const micSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.045), metalPortMat);
    micSwitch.position.set(0, 0.09, 0.148);
    micBody.add(micSwitch);

    // Metallic collar connecting handle to the ball grille
    const micCollarGeo = new THREE.CylinderGeometry(0.22, 0.16, 0.18, 32);
    const micCollar = new THREE.Mesh(micCollarGeo, brushedSilverMat);
    micCollar.position.set(0, 0.65, 0);
    micBody.add(micCollar);

    // Inner foam windscreen sphere + metallic outer wire mesh grille
    const micFoam = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.95, metalness: 0.05 })
    );
    micFoam.position.set(0, 0.92, 0);
    micBody.add(micFoam);

    const micGrilleMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.3,
      metalness: 0.9,
      wireframe: true
    });
    const micWire = new THREE.Mesh(new THREE.SphereGeometry(0.325, 16, 12), micGrilleMat);
    micWire.position.set(0, 0.92, 0);
    micBody.add(micWire);

    // Classic horizontal metallic band around the middle of the grille
    const micBand = new THREE.Mesh(new THREE.TorusGeometry(0.328, 0.024, 14, 36), cobaltAccentMat);
    micBand.position.set(0, 0.92, 0);
    micBand.rotation.x = Math.PI / 2;
    micBody.add(micBand);

    // Tilt the entire assembled microphone cleanly
    micBody.rotation.z = -0.35;
    micBody.position.set(0.05, -0.05, 0);
    micGroup.add(micBody);

    micGroup.scale.setScalar(1.0);
    micGroup.visible = false;
    scene.add(micGroup);

    // --- 3. EVENT STACKING CHAIR ---
    const chairGroup = new THREE.Group();
    const chairBlueMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      roughness: 0.38,
      metalness: 0.15
    });
    const chairFrameMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.32,
      metalness: 0.78
    });

    // Seat cushion
    const seatGeo = createRoundedBoxGeometry(1.18, 0.12, 1.12, 0.05, 4);
    const seatMesh = new THREE.Mesh(seatGeo, chairBlueMat);
    seatMesh.position.set(0, -0.02, 0);
    chairGroup.add(seatMesh);

    // Curved backrest
    const backGeo = createRoundedBoxGeometry(1.12, 0.78, 0.1, 0.05, 4);
    const backMesh = new THREE.Mesh(backGeo, chairBlueMat);
    backMesh.position.set(0, 0.56, -0.5);
    backMesh.rotation.x = -0.14;
    chairGroup.add(backMesh);

    // 4 Tubular metal legs + backrest supports
    const legGeo = new THREE.CylinderGeometry(0.042, 0.042, 1.12, 16);
    const legPositions = [
      [-0.48, -0.56, 0.44, -0.06],
      [0.48, -0.56, 0.44, -0.06],
      [-0.48, -0.56, -0.44, 0.06],
      [0.48, -0.56, -0.44, 0.06]
    ];
    legPositions.forEach(([x, y, z, rotX]) => {
      const leg = new THREE.Mesh(legGeo, chairFrameMat);
      leg.position.set(x, y, z);
      leg.rotation.x = rotX;
      chairGroup.add(leg);
    });

    const supportGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.75, 16);
    [-0.48, 0.48].forEach((x) => {
      const sup = new THREE.Mesh(supportGeo, chairFrameMat);
      sup.position.set(x, 0.34, -0.46);
      sup.rotation.x = -0.14;
      chairGroup.add(sup);
    });

    chairGroup.position.y = 0.05;
    chairGroup.visible = false;
    scene.add(chairGroup);

    // --- 4. BASKETBALL (Sports Equipment) ---
    const ballGroup = new THREE.Group();
    function createBasketballTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(0, 0, 512, 256);

      // Subtle pebbled grain
      for (let i = 0; i < 2400; i++) {
        const x = Math.random() * 512;
        const y = Math.random() * 256;
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,200,140,0.12)';
        ctx.fillRect(x, y, 2, 2);
      }

      // Black rubber seams
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(0, 128);
      ctx.lineTo(512, 128);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(256, 0);
      ctx.lineTo(256, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(128, 128, 62, 118, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(384, 128, 62, 118, 0, 0, Math.PI * 2);
      ctx.stroke();

      return new THREE.CanvasTexture(canvas);
    }

    const ballGeo = new THREE.SphereGeometry(0.86, 40, 32);
    const ballMat = new THREE.MeshStandardMaterial({
      map: createBasketballTexture(),
      roughness: 0.65,
      metalness: 0.08
    });
    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    ballGroup.add(ballMesh);
    ballGroup.position.y = 0.08;
    ballGroup.visible = false;
    scene.add(ballGroup);

    // Equipment Showcase List
    const showcaseItems = [
      {
        group: projectorGroup,
        category: 'Audio & Visual',
        title: 'Multimedia projector',
        desc: 'Ready for your next presentation',
        baseScale: 1.0,
        hasBeam: true
      },
      {
        group: micGroup,
        category: 'Audio & Sound',
        title: 'Dynamic microphone',
        desc: 'Crisp vocals for events & seminars',
        baseScale: 1.08,
        hasBeam: false
      },
      {
        group: chairGroup,
        category: 'Furniture & Seating',
        title: 'Event stacking chair',
        desc: 'Durable seating for campus assemblies',
        baseScale: 1.0,
        hasBeam: false
      },
      {
        group: ballGroup,
        category: 'Sports Equipment',
        title: 'Official basketball',
        desc: 'Ready for intramurals & practice',
        baseScale: 1.0,
        hasBeam: false
      }
    ];

    function showEquipment(index) {
      state.currentIndex = (index + showcaseItems.length) % showcaseItems.length;
      const active = showcaseItems[state.currentIndex];

      showcaseItems.forEach((item, i) => {
        item.group.visible = (i === state.currentIndex);
      });

      itemCategory.textContent = active.category;
      itemTitle.textContent = active.title;
      itemDesc.textContent = active.desc;

      // Update indicator dots
      carouselDots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === state.currentIndex);
      });

      // Show/hide Beam button only for the projector
      btnBeam.style.display = active.hasBeam ? 'inline-flex' : 'none';
      if (!active.hasBeam && state.beamOn) {
        state.beamOn = false;
        lightBeam.visible = false;
        dustPoints.visible = false;
        beamStatus.textContent = 'OFF';
        beamStatus.className = 'text-amber-300';
        btnBeam.classList.remove('bg-sky-600');
        btnBeam.classList.add('bg-white/10');
        glassLensMat.emissiveIntensity = 0.32;
      }
    }

    // Carousel dot click handlers
    carouselDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-index'), 10);
        showEquipment(idx);
        resetCycleTimer();
      });
    });

    // Auto-cycle timer every 5 seconds
    let cycleTimer = setInterval(() => {
      if (state.autoCycle) {
        showEquipment(state.currentIndex + 1);
      }
    }, 5000);

    function resetCycleTimer() {
      clearInterval(cycleTimer);
      cycleTimer = setInterval(() => {
        if (state.autoCycle) {
          showEquipment(state.currentIndex + 1);
        }
      }, 5000);
    }

    // =========================================================================
    // 6. INTERACTIVE UI CONTROLS LOGIC
    // =========================================================================
    // 1. Toggle Projector Beam
    btnBeam.addEventListener('click', () => {
      state.beamOn = !state.beamOn;
      lightBeam.visible = state.beamOn;
      dustPoints.visible = state.beamOn;
      beamStatus.textContent = state.beamOn ? 'ON' : 'OFF';
      beamStatus.className = state.beamOn ? 'text-emerald-300' : 'text-amber-300';
      btnBeam.classList.toggle('bg-sky-600', state.beamOn);
      btnBeam.classList.toggle('bg-white/10', !state.beamOn);
      glassLensMat.emissiveIntensity = state.beamOn ? 1.25 : 0.32;
    });

    // 2. Toggle Auto-Rotate
    btnRotate.addEventListener('click', () => {
      state.autoRotate = !state.autoRotate;
      controls.autoRotate = state.autoRotate;
      rotateStatus.textContent = state.autoRotate ? 'ON' : 'OFF';
      btnRotate.classList.toggle('bg-blue-600', state.autoRotate);
      btnRotate.classList.toggle('bg-white/10', !state.autoRotate);
    });

    // 2b. Toggle Auto-Cycle (every 5s)
    btnCycle.addEventListener('click', () => {
      state.autoCycle = !state.autoCycle;
      cycleStatus.textContent = state.autoCycle ? 'ON' : 'OFF';
      btnCycle.classList.toggle('bg-emerald-600', state.autoCycle);
      btnCycle.classList.toggle('bg-white/10', !state.autoCycle);
    });

    // 3. Toggle Card View vs Transparent/Embed View
    btnMode.addEventListener('click', () => {
      state.cardMode = !state.cardMode;
      if (state.cardMode) {
        // Card View Mode (Website Hero Aesthetic)
        pageBody.classList.add('hero-bg');
        pageBody.classList.remove('transparent-bg');
        contextHeader.classList.remove('is-hidden');
        heroDecor.classList.remove('opacity-0');
        contextHeader.classList.remove('opacity-0');
        projectorCard.classList.add('bg-white', 'shadow-[0_24px_56px_-12px_rgba(4,24,58,0.42)]', 'card-tilted', 'p-5', 'sm:p-6');
        projectorCard.classList.remove('bg-transparent', 'shadow-none', 'p-0');
        cardTopBar.classList.remove('hidden');
        cardDetails.classList.remove('hidden');
        trackedBadge.classList.remove('hidden');
        viewportFrame.classList.add('bg-gradient-to-b', 'from-[#dbeafe]', 'via-[#eff6ff]', 'to-[#cbd5e1]', 'border', 'border-slate-200/80', 'rounded-2xl', 'h-[270px]', 'sm:h-[310px]');
        viewportFrame.classList.remove('bg-transparent', 'border-0', 'h-[360px]', 'sm:h-[420px]');
        modeLabel.textContent = 'Embed View';
      } else {
        // Transparent / Embed View Mode
        pageBody.classList.remove('hero-bg');
        pageBody.classList.add('transparent-bg');
        contextHeader.classList.add('is-hidden');
        heroDecor.classList.add('opacity-0');
        contextHeader.classList.add('opacity-0');
        projectorCard.classList.remove('bg-white', 'shadow-[0_24px_56px_-12px_rgba(4,24,58,0.42)]', 'card-tilted', 'p-5', 'sm:p-6');
        projectorCard.classList.add('bg-transparent', 'shadow-none', 'p-0');
        cardTopBar.classList.add('hidden');
        cardDetails.classList.add('hidden');
        trackedBadge.classList.add('hidden');
        viewportFrame.classList.remove('bg-gradient-to-b', 'from-[#dbeafe]', 'via-[#eff6ff]', 'to-[#cbd5e1]', 'border', 'border-slate-200/80', 'rounded-2xl', 'h-[270px]', 'sm:h-[310px]');
        viewportFrame.classList.add('bg-transparent', 'border-0', 'h-[360px]', 'sm:h-[420px]');
        modeLabel.textContent = 'Card View';
      }
      // Resize renderer smoothly after layout transition
      setTimeout(handleResize, 50);
    });

    // 4. Reset Camera View
    btnReset.addEventListener('click', () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    });

    // =========================================================================
    // 7. RESPONSIVE RESIZING & ANIMATION LOOP
    // =========================================================================
    function handleResize() {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (width === 0 || height === 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }

    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Subtle floating/hovering idle motion for the active 3D object
      const floatY = Math.sin(elapsed * 2.0) * 0.055;
      const activeItem = showcaseItems[state.currentIndex];
      activeItem.group.position.y = (state.currentIndex === 2 ? 0.05 : state.currentIndex === 3 ? 0.08 : 0) + floatY;
      // Smooth scale-in transition when switching objects
      const currentScale = activeItem.group.scale.x;
      const nextScale = currentScale + (activeItem.baseScale - currentScale) * 0.12;
      activeItem.group.scale.setScalar(nextScale);

      // Gentle spin for the basketball
      if (state.currentIndex === 3) {
        ballMesh.rotation.y = elapsed * 0.65;
        ballMesh.rotation.x = Math.sin(elapsed * 0.5) * 0.2;
      }

      // Smooth fade for volumetric beam, dust particles, and lens glow
      const targetBeamOpacity = state.beamOn ? 0.9 : 0.0;
      beamMat.opacity += (targetBeamOpacity - beamMat.opacity) * 0.1;
      dustMat.opacity += ((state.beamOn ? 0.75 : 0.0) - dustMat.opacity) * 0.1;
      lensGlowLight.intensity += ((state.beamOn ? 2.4 : 0.0) - lensGlowLight.intensity) * 0.1;

      if (state.beamOn) {
        dustPoints.rotation.z = elapsed * 0.18;
      }

      if (beamMat.opacity < 0.01 && !state.beamOn) {
        lightBeam.visible = false;
        dustPoints.visible = false;
      }

      // Gentle pulse on the green power LED
      const ledPulse = 0.8 + Math.sin(elapsed * 3.5) * 0.2;
      ledDot.scale.setScalar(ledPulse);

      controls.update();
      renderer.render(scene, camera);
    }

    window.onload = function () {
      handleResize();
      animate();
    };

})();
