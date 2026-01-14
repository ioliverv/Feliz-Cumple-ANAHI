let scene, camera, renderer, cakeGroup, animationId;
let startTime = null;
let clickCount = 0;
const ROTATION_SPEED = (2 * Math.PI) / 16;

import { triggerCakeSplatter } from './cake-splatter.js';

export function initCake3D() {
    /* --- 3D SCENE SETUP --- */
    if (typeof THREE === 'undefined') {
        console.warn('Three.js not loaded, skipping 3D cake');
        return;
    }

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2.5, 8.5);
    camera.lookAt(0, 1.2, 0);

    renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.id = 'cake-3d-canvas';
    renderer.domElement.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 9000;
        opacity: 0;
        transition: opacity 2s ease-in-out;
        display: block;
    `;
    document.body.appendChild(renderer.domElement);
    console.log("Renderer appended to body with z-index 9000");

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    renderer.domElement.addEventListener('click', (event) => {
        if (renderer.domElement.style.pointerEvents === 'none') return;

        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(cakeGroup.children, true);

        if (intersects.length > 0) {
            clickCount++;
            console.log(`Cake Clicked! Count: ${clickCount}`);

            if (window.inactivityTimer) clearTimeout(window.inactivityTimer);

            const instructionText = document.querySelector('.instruction-text');

            if (clickCount < 5) {
                window.inactivityTimer = setTimeout(() => {
                    if (instructionText && clickCount < 5) {
                        instructionText.classList.remove('fade-out');
                        instructionText.style.opacity = '1';
                        instructionText.style.transform = 'translateY(0)';
                        instructionText.style.animation = 'flash-pulse 1.5s infinite ease-in-out';
                    }
                }, 4000);
            }

            if (clickCount > 0) {
                if (clickCount === 1) {
                    const title = document.querySelector('.birthday-title');
                    if (title) {
                        title.classList.remove('show-title');
                        title.style.animation = 'none';
                        requestAnimationFrame(() => {
                            title.style.transition = 'all 0.5s ease-out';
                            title.style.opacity = '0';
                            title.style.transform = 'translateY(-100vh)';
                        });
                    }
                }

                if (instructionText) {
                    instructionText.classList.add('fade-out');
                    instructionText.style.opacity = '0';
                    instructionText.style.transform = 'translateY(20px)';
                    instructionText.style.animation = 'none';
                }
            }

            if (clickCount < 5) {
                const currentScale = cakeGroup.scale.x;
                const targetScale = currentScale + 0.15;
                cakeGroup.scale.setScalar(targetScale);

                cakeGroup.rotation.z = (Math.random() - 0.5) * 0.2;
                cakeGroup.rotation.x = (Math.random() - 0.5) * 0.2;
            } else {
                console.log("Three.js Cake Exploding - FILLING SCREEN!");

                if (window.inactivityTimer) clearTimeout(window.inactivityTimer);

                triggerCakeSplatter();

                cakeGroup.userData.isExploding = true;

                const startScale = cakeGroup.scale.x;
                const targetScale = 10;
                const duration = 800;
                const startTime = performance.now();

                const animateExplosion = (currentTime) => {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);

                    const eased = 1 - Math.pow(1 - progress, 3);
                    const currentScale = startScale + (targetScale - startScale) * eased;

                    cakeGroup.scale.setScalar(currentScale);

                    if (progress < 1) {
                        requestAnimationFrame(animateExplosion);
                    } else {
                        setTimeout(() => {
                            const evt = new CustomEvent('threeCakeClicked');
                            document.dispatchEvent(evt);
                        }, 200);
                    }
                };

                requestAnimationFrame(animateExplosion);
            }
        }
    });

    /* --- CAKE CONSTRUCTION --- */
    cakeGroup = new THREE.Group();
    cakeGroup.position.y = -0.8;
    scene.add(cakeGroup);

    createBottomTier();
    createTopTier();
    createCreamDrips();
    createCreamSwirl();
    createSprinkles();
    createStrawberries();
    createCandle();

    setupLighting();

    window.addEventListener('resize', onResize);

    console.log('Three.js 3D Cake initialized');
}

function setupLighting() {
    const ambientLight = new THREE.AmbientLight(0xfff5eb, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    scene.add(directionalLight);

    const warmLight = new THREE.PointLight(0xffd700, 0.4, 20);
    warmLight.position.set(-5, 3, 2);
    scene.add(warmLight);

    const coolLight = new THREE.PointLight(0x87ceeb, 0.3, 20);
    coolLight.position.set(5, 2, -3);
    scene.add(coolLight);

    const spotlight = new THREE.SpotLight(0xffffff, 0.6);
    spotlight.position.set(0, 10, 0);
    spotlight.angle = Math.PI / 6;
    spotlight.penumbra = 0.5;
    spotlight.decay = 1;
    spotlight.distance = 30;
    spotlight.castShadow = true;
    scene.add(spotlight);
}

function createPlate() {
    const plateGeometry = new THREE.CylinderGeometry(2.5, 2.3, 0.15, 64);
    const plateMaterial = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        roughness: 0.2,
        metalness: 0.8,
        emissive: 0xffa500,
        emissiveIntensity: 0.1
    });
    const plate = new THREE.Mesh(plateGeometry, plateMaterial);
    plate.position.y = 0.075;
    plate.receiveShadow = true;
    plate.castShadow = true;
    cakeGroup.add(plate);

    const rimGeometry = new THREE.TorusGeometry(2.4, 0.08, 16, 64);
    const rim = new THREE.Mesh(rimGeometry, plateMaterial);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.15;
    cakeGroup.add(rim);
}

function createBottomTier() {
    const geometry = new THREE.CylinderGeometry(1.8, 1.8, 1.2, 64);

    const material = new THREE.MeshPhysicalMaterial({
        color: 0x36231d,
        roughness: 0.3,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        emissive: 0x1a0505,
        emissiveIntensity: 0.1
    });

    const tier = new THREE.Mesh(geometry, material);
    tier.position.y = 0.6;
    tier.castShadow = true;
    tier.receiveShadow = true;
    cakeGroup.add(tier);

    createFrostingCap(1.8, 1.3);
}

function createTopTier() {
    const geometry = new THREE.CylinderGeometry(1.2, 1.3, 1.0, 64);

    const material = new THREE.MeshPhysicalMaterial({
        color: 0x36231d,
        roughness: 0.3,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        emissive: 0x1a0505,
        emissiveIntensity: 0.1
    });

    const tier = new THREE.Mesh(geometry, material);
    tier.position.y = 1.85;
    tier.castShadow = true;
    tier.receiveShadow = true;
    cakeGroup.add(tier);

    createFrostingCap(1.2, 2.35);
}

function createFrostingCap(radius, yPos) {
    const geometry = new THREE.CylinderGeometry(radius, radius, 0.1, 64);
    const material = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.2,
        metalness: 0.0,
        clearcoat: 0.8,
        clearcoatRoughness: 0.2,
        emissive: 0xffffff,
        emissiveIntensity: 0.05
    });

    const cap = new THREE.Mesh(geometry, material);
    cap.position.y = yPos;
    cap.receiveShadow = true;
    cap.castShadow = true;
    cakeGroup.add(cap);
}

function addSpongeTexture(baseY, radius, height, count) {
    const dotGeometry = new THREE.SphereGeometry(0.02, 6, 6);
    const dotMaterial = new THREE.MeshStandardMaterial({
        color: 0x3a2a1a,
        roughness: 0.9
    });

    for (let i = 0; i < count; i++) {
        const dot = new THREE.Mesh(dotGeometry, dotMaterial);
        const angle = Math.random() * Math.PI * 2;
        const y = baseY - height / 2 + Math.random() * height;

        dot.position.x = radius * Math.cos(angle);
        dot.position.z = radius * Math.sin(angle);
        dot.position.y = y;

        cakeGroup.add(dot);
    }
}

function createCreamDrips() {
    const creamMaterial = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.2,
        metalness: 0.0,
        clearcoat: 0.8,
        clearcoatRoughness: 0.2,
        emissive: 0xffffff,
        emissiveIntensity: 0.05
    });

    const dripHeights = [0.4, 0.6, 0.3, 0.7, 0.5, 0.35, 0.65, 0.45, 0.55, 0.5, 0.4, 0.6];
    dripHeights.forEach((h, i) => {
        const angle = (i / dripHeights.length) * Math.PI * 2;
        createSingleDrip(1.83, 1.35, angle, h, creamMaterial);
    });

    const topDripHeights = [0.3, 0.45, 0.25, 0.5, 0.35, 0.3, 0.4, 0.35];
    topDripHeights.forEach((h, i) => {
        const angle = (i / topDripHeights.length) * Math.PI * 2;
        createSingleDrip(1.23, 2.35, angle, h, creamMaterial);
    });
}

function createSingleDrip(radius, topY, angle, height, material) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.08, -height * 0.3, 0.05, -height * 0.7);
    shape.quadraticCurveTo(0.03, -height * 0.9, 0, -height);
    shape.quadraticCurveTo(-0.03, -height * 0.9, -0.05, -height * 0.7);
    shape.quadraticCurveTo(-0.08, -height * 0.3, 0, 0);

    const extrudeSettings = {
        steps: 1,
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 3
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    const drip = new THREE.Mesh(geometry, material);

    drip.position.x = radius * Math.cos(angle);
    drip.position.z = radius * Math.sin(angle);
    drip.position.y = topY;
    drip.rotation.y = -angle;
    drip.castShadow = true;

    drip.userData.baseY = topY;
    drip.userData.animOffset = Math.random() * Math.PI * 2;

    cakeGroup.add(drip);
}

function createCreamSwirl() {
    const points = [];
    const turns = 3;
    const segments = 50;

    for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const angle = t * turns * Math.PI * 2;
        const radius = 0.4 * (1 - t * 0.7);
        const height = 2.35 + t * 0.8;

        points.push(new THREE.Vector3(
            radius * Math.cos(angle),
            height,
            radius * Math.sin(angle)
        ));
    }

    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeometry = new THREE.TubeGeometry(curve, 64, 0.08, 12, false);

    const creamMaterial = new THREE.MeshStandardMaterial({
        color: 0xfffef5,
        roughness: 0.25,
        metalness: 0.0,
        emissive: 0xfffff0,
        emissiveIntensity: 0.15
    });

    const swirl = new THREE.Mesh(tubeGeometry, creamMaterial);
    swirl.castShadow = true;
    cakeGroup.add(swirl);
}

function createSprinkles() {
    const colors = [0xff4081, 0xffd700, 0x00e5ff, 0x76ff03, 0xff5722, 0xab47bc];
    const sprinkleGeometry = new THREE.CapsuleGeometry(0.015, 0.06, 4, 8);

    for (let i = 0; i < 80; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.4,
            metalness: 0.2,
            emissive: color,
            emissiveIntensity: 0.3
        });

        const sprinkle = new THREE.Mesh(sprinkleGeometry, material);

        const onTopTier = Math.random() > 0.5;
        const radius = onTopTier ? Math.random() * 1.0 : Math.random() * 1.6;
        const angle = Math.random() * Math.PI * 2;
        const baseY = onTopTier ? 2.35 : 1.35;

        sprinkle.position.x = radius * Math.cos(angle);
        sprinkle.position.z = radius * Math.sin(angle);
        sprinkle.position.y = baseY + 0.02;

        sprinkle.rotation.x = Math.random() * Math.PI;
        sprinkle.rotation.z = Math.random() * Math.PI;

        cakeGroup.add(sprinkle);
    }

    for (let i = 0; i < 80; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.4,
            metalness: 0.2,
            emissive: color,
            emissiveIntensity: 0.3
        });

        const sprinkle = new THREE.Mesh(sprinkleGeometry, material);

        const angle = Math.random() * Math.PI * 2;
        const radius = 1.8;
        const yPos = 0.2 + Math.random() * 1.0;

        sprinkle.position.x = radius * Math.cos(angle);
        sprinkle.position.z = radius * Math.sin(angle);
        sprinkle.position.y = yPos;

        sprinkle.rotation.y = angle;
        sprinkle.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.5;
        sprinkle.rotation.z = (Math.random() - 0.5) * 0.3;

        cakeGroup.add(sprinkle);
    }

    for (let i = 0; i < 60; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.4,
            metalness: 0.2,
            emissive: color,
            emissiveIntensity: 0.3
        });

        const sprinkle = new THREE.Mesh(sprinkleGeometry, material);

        const angle = Math.random() * Math.PI * 2;
        const radius = 1.25;
        const yPos = 1.45 + Math.random() * 0.8;

        sprinkle.position.x = radius * Math.cos(angle);
        sprinkle.position.z = radius * Math.sin(angle);
        sprinkle.position.y = yPos;

        sprinkle.rotation.y = angle;
        sprinkle.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.5;
        sprinkle.rotation.z = (Math.random() - 0.5) * 0.3;

        cakeGroup.add(sprinkle);
    }

    for (let i = 0; i < 30; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.4,
            metalness: 0.2,
            emissive: color,
            emissiveIntensity: 0.3
        });

        const sprinkle = new THREE.Mesh(sprinkleGeometry, material);

        const onTopTier = Math.random() > 0.5;
        const radius = onTopTier ? 1.23 + Math.random() * 0.1 : 1.83 + Math.random() * 0.1;
        const angle = Math.random() * Math.PI * 2;
        const baseY = onTopTier ? 2.35 : 1.35;
        const dripHeight = Math.random() * 0.3;

        sprinkle.position.x = radius * Math.cos(angle);
        sprinkle.position.z = radius * Math.sin(angle);
        sprinkle.position.y = baseY - dripHeight;

        sprinkle.rotation.x = Math.random() * Math.PI;
        sprinkle.rotation.z = Math.random() * Math.PI;

        cakeGroup.add(sprinkle);
    }
}

function createStrawberries() {
    const positions = [
        { angle: 0, radius: 1.7, y: 1.4 },
        { angle: Math.PI / 2, radius: 1.7, y: 1.4 },
        { angle: Math.PI, radius: 1.7, y: 1.4 },
        { angle: 3 * Math.PI / 2, radius: 1.7, y: 1.4 },
        { angle: Math.PI / 4, radius: 1.1, y: 2.45 },
        { angle: 3 * Math.PI / 4, radius: 1.1, y: 2.45 },
        { angle: 5 * Math.PI / 4, radius: 1.1, y: 2.45 },
        { angle: 7 * Math.PI / 4, radius: 1.1, y: 2.45 },
    ];

    positions.forEach(pos => {
        const strawberry = createSingleStrawberry();
        strawberry.position.x = pos.radius * Math.cos(pos.angle);
        strawberry.position.z = pos.radius * Math.sin(pos.angle);
        strawberry.position.y = pos.y;
        strawberry.rotation.x = 0.1;
        cakeGroup.add(strawberry);
    });
}

function createSingleStrawberry() {
    const group = new THREE.Group();

    const bodyGeometry = new THREE.SphereGeometry(0.15, 24, 24);
    const positions = bodyGeometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
        let y = positions.getY(i);
        if (y < 0) {
            const factor = 1 - Math.abs(y) * 1.5;
            positions.setX(i, positions.getX(i) * factor);
            positions.setZ(i, positions.getZ(i) * factor);
        }
    }
    bodyGeometry.computeVertexNormals();

    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0xff3838,
        roughness: 0.4,
        metalness: 0.1,
        emissive: 0xff0000,
        emissiveIntensity: 0.15
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    group.add(body);

    const seedGeometry = new THREE.SphereGeometry(0.012, 6, 6);
    const seedMaterial = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        roughness: 0.3,
        metalness: 0.5
    });

    for (let i = 0; i < 30; i++) {
        const seed = new THREE.Mesh(seedGeometry, seedMaterial);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        seed.position.setFromSphericalCoords(0.155, phi, theta);
        if (seed.position.y < 0) {
            const factor = 1 - Math.abs(seed.position.y) * 1.5;
            seed.position.x *= factor;
            seed.position.z *= factor;
        }
        group.add(seed);
    }

    const leafMaterial = new THREE.MeshStandardMaterial({
        color: 0x2ecc71,
        roughness: 0.5,
        side: THREE.DoubleSide
    });

    for (let i = 0; i < 5; i++) {
        const leafShape = new THREE.Shape();
        leafShape.moveTo(0, 0);
        leafShape.quadraticCurveTo(0.04, 0.03, 0.06, 0.08);
        leafShape.quadraticCurveTo(0.03, 0.06, 0, 0.1);
        leafShape.quadraticCurveTo(-0.03, 0.06, -0.06, 0.08);
        leafShape.quadraticCurveTo(-0.04, 0.03, 0, 0);

        const leafGeometry = new THREE.ShapeGeometry(leafShape);
        const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
        leaf.position.y = 0.12;
        leaf.rotation.z = (i / 5) * Math.PI * 2;
        leaf.rotation.x = -0.4;
        group.add(leaf);
    }

    return group;
}

function createCandle() {
    const candleGeometry = new THREE.CylinderGeometry(0.04, 0.05, 0.4, 16);
    const candleMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.6
    });
    const candle = new THREE.Mesh(candleGeometry, candleMaterial);
    candle.position.y = 3.1;
    candle.castShadow = true;
    cakeGroup.add(candle);

    const flameGeometry = new THREE.ConeGeometry(0.03, 0.12, 12);
    const flameMaterial = new THREE.MeshStandardMaterial({
        color: 0xff9800,
        emissive: 0xff5722,
        emissiveIntensity: 2,
        transparent: true,
        opacity: 0.9
    });
    const flame = new THREE.Mesh(flameGeometry, flameMaterial);
    flame.position.y = 3.38;
    flame.userData.isFlame = true;
    cakeGroup.add(flame);

    const flameLight = new THREE.PointLight(0xff9800, 0.5, 3);
    flameLight.position.y = 3.4;
    cakeGroup.add(flameLight);
}

function onResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

export function showCake3D() {
    if (renderer) {
        renderer.domElement.style.pointerEvents = 'auto';

        clickCount = 0;
        if (cakeGroup) {
            cakeGroup.scale.set(1, 1, 1);
            cakeGroup.rotation.set(0, 0, 0);
        }

        requestAnimationFrame(() => {
            renderer.domElement.style.opacity = '1';
        });

        startTime = null;
        if (!animationId) {
            animate();
        }
    }
}

export function hideCake3D() {
    if (renderer) {
        renderer.domElement.style.opacity = '0';
        renderer.domElement.style.pointerEvents = 'none';
    }
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}

/* --- ANIMATION LOOP --- */
function animate(timestamp) {
    if (!renderer) {
        animationId = null;
        return;
    }

    if (!startTime) startTime = timestamp || performance.now();
    const elapsed = ((timestamp || performance.now()) - startTime) / 1000;

    cakeGroup.rotation.y = elapsed * ROTATION_SPEED;

    if (!cakeGroup.userData.isExploding) {
        const pulseSpeed = 2.5;
        const pulseProgress = (elapsed % pulseSpeed) / pulseSpeed;

        if (clickCount === 0) {
            const pulseScale = 1 + Math.sin(pulseProgress * Math.PI * 2) * 0.04;
            cakeGroup.scale.setScalar(pulseScale);
        }
    }

    const flame = cakeGroup.children.find(child => child.userData.isFlame);
    if (flame) {
        const flickr = 1 + Math.sin(elapsed * 20) * 0.1 + Math.cos(elapsed * 45) * 0.1;
        flame.scale.set(flickr, flickr, flickr);
    }

    renderer.render(scene, camera);
    animationId = requestAnimationFrame(animate);
}
