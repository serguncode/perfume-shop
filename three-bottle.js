/* ============================================================
   NOIR — three-bottle.js
   Интерактивная 3D-банка духов на Three.js (ES-модуль).

   Что здесь есть:
   — флакон из примитивов: корпус LatheGeometry со стеклянным
     материалом (transmission / roughness / ior / clearcoat),
     жидкость внутри, латунная крышка и горловина, этикетка;
    — отражения через RoomEnvironment + PMREMGenerator (HDRI не нужен);
     — три источника света: key / fill / rim;
    — OrbitControls (вращение мышью); автовращение здесь НЕ включено —
      внешним вращением управляет script.js через window.bottleModel
      (скролл hero доворачивает банку на 360°, потом — медленный фон);
    — анимация «парения» (плавное покачивание);
    — адаптив (ResizeObserver + корректный pixelRatio);
    — fallback: если WebGL/CDN недоступны, остаётся CSS-3D флакон.

    Подключение (в index.html): importmap + <script type="module">.
    ============================================================ */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ---------- Точки входа в DOM ---------- */
const mount = document.getElementById('bottle3d');

if (mount && window.WebGLRenderingContext) {
  initBottle(mount).catch((err) => {
    // 3D не поднялся — показываем CSS-версию (она в DOM по умолчанию)
    console.warn('Noir 3D: fallback на CSS-флакон.', err);
  });
}

/* ============================================================
    Основная сцена
    ============================================================ */
async function initBottle(mount) {
  /* ---------- Рендерер ---------- */
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true, // прозрачный фон — цвет даёт CSS-градиент за canvas
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  mount.appendChild(renderer.domElement);
  renderer.domElement.classList.add('bottle-canvas');

  /* ---------- Сцена и камера ---------- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0.35, 6.2);

  // Окружение: процедурная студийная комната вместо HDRI-файла.
  // Даёт стеклу честные отражения и блики без внешних ассетов.
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;

  /* ---------- Освещение: key / fill / rim ---------- */
  // Key — тёплый основной, формирует объём и главный блик
  const keyLight = new THREE.DirectionalLight(0xffe8c4, 2.6);
  keyLight.position.set(3.2, 4.2, 3.6);
  scene.add(keyLight);

  // Fill — холодный отражённый, смягчает тени с теневой стороны
  const fillLight = new THREE.DirectionalLight(0xbcd0e8, 0.75);
  fillLight.position.set(-4.2, 1.2, 2.4);
  scene.add(fillLight);

  // Rim — латунный контровой, рисует светящийся край стекла
  const rimLight = new THREE.SpotLight(0xd8b877, 22, 18, Math.PI / 5, 0.6, 1.6);
  rimLight.position.set(-1.8, 3.4, -4.2);
  scene.add(rimLight);

  // Мягкая заполняющая база, чтобы стекло не проваливалось в чёрное
  scene.add(new THREE.HemisphereLight(0xf0e2c8, 0x1a1410, 0.5));

  /* ---------- Группа флакона ---------- */
  const bottle = new THREE.Group();
  scene.add(bottle);

  /* Корпус. Профиль вращения: плоские грани, мягкое плечо, узкое горло.
     LatheGeometry даёт гладкое «бутылочное» тело без внешних моделей. */
  const bodyProfile = [
    [0.001, 0.000], [0.520, 0.000], [0.600, 0.020], [0.640, 0.060],
    [0.660, 0.140], [0.670, 0.400], [0.670, 0.900], [0.660, 1.120],
    [0.630, 1.240], [0.560, 1.330], [0.430, 1.400], [0.280, 1.440],
    [0.205, 1.470], [0.185, 1.530], [0.182, 1.640], [0.196, 1.680],
    [0.200, 1.700]
  ].map((p) => new THREE.Vector2(p[0], p[1]));

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0.0,
    roughness: 0.05,        // почти зеркальное стекло → резкие блики
    transmission: 1.0,      // физическая прозрачность со сквозным лучом
    thickness: 0.9,         // толщина стенки: даёт янтарное поглощение
    ior: 1.52,              // обычный крон-стекло
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    attenuationColor: new THREE.Color(0xd8a94f), // тёплый тон стекла
    attenuationDistance: 2.4,
    envMapIntensity: 1.35,
    transparent: true
  });

  const body = new THREE.Mesh(new THREE.LatheGeometry(bodyProfile, 72), glassMat);
  bottle.add(body);

  /* Жидкость — отдельный меш чуть меньше корпуса.
     Цвет задаём напрямую: стекло + объём дают эффект янтаря. */
  const liquidProfile = [
    [0.001, 0.030], [0.470, 0.030], [0.550, 0.060], [0.580, 0.130],
    [0.590, 0.400], [0.590, 0.780], [0.560, 0.860], [0.001, 0.880]
  ].map((p) => new THREE.Vector2(p[0], p[1]));

  const liquid = new THREE.Mesh(
    new THREE.LatheGeometry(liquidProfile, 64),
    new THREE.MeshPhysicalMaterial({
      color: 0xc98a2e,
      metalness: 0,
      roughness: 0.18,
      transmission: 0.85,
      thickness: 1.6,
      ior: 1.36,
      attenuationColor: new THREE.Color(0x8a4f12),
      attenuationDistance: 0.9,
      transparent: true,
      opacity: 0.96
    })
  );
  bottle.add(liquid);

  /* Горловина и латунное кольцо */
  const brass = new THREE.MeshStandardMaterial({
    color: 0xb08d57,
    metalness: 1.0,
    roughness: 0.24,
    envMapIntensity: 1.5
  });

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.07, 48), brass);
  collar.position.y = 1.695;
  bottle.add(collar);

  const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 12, 48), brass);
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.y = 1.505;
  bottle.add(neckRing);

  /* Крышка: цилиндр + скруглённая шляпка */
  const capGroup = new THREE.Group();
  capGroup.position.y = 1.72;

  const capBody = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.46, 48), brass);
  capBody.position.y = 0.23;
  capGroup.add(capBody);

  const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.235, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), brass);
  capTop.position.y = 0.46;
  capTop.scale.y = 0.42;
  capGroup.add(capTop);

  // Тонкая тёмная проставка между стеклом и латунью
  const capBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.05, 40),
    new THREE.MeshStandardMaterial({ color: 0x1c1611, metalness: 0.6, roughness: 0.5 })
  );
  capBase.position.y = 0.02;
  capGroup.add(capBase);

  bottle.add(capGroup);

  /* Этикетка — текстура из canvas (никаких внешних файлов) */
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.66, 0.4),
    new THREE.MeshBasicMaterial({ map: makeLabelTexture(), transparent: true, depthWrite: false })
  );
  label.position.set(0, 0.62, 0.675);
  label.renderOrder = 2;
  bottle.add(label);

  /* Контактная тень под флаконом — мягкий радиальный градиент.
     Дешевле и ровнее, чем shadowMap на прозрачном стекле. */
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false, opacity: 0.5 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.02;
  scene.add(shadow);

  // Центрируем группу по высоте кадра
  bottle.position.y = -0.72;

  /* ---------- Управление: только вращение мышью ---------- */
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0.18, 0);  // смотрим чуть выше центра флакона
  controls.enableZoom = false;     // зум оставим скроллу страницы
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.rotateSpeed = 0.55;
  controls.minPolarAngle = Math.PI * 0.30;
  controls.maxPolarAngle = Math.PI * 0.62;
  // Автовращение камеры ВЫКЛЮЧЕНО: поворотом модели управляет script.js
  // через window.bottleModel (скролл hero → 360°, дальше — медленный фон).
  controls.autoRotate = false;

  // На тач-устройствах не перехватываем вертикальный свайп — иначе
  // страница не скроллится. Вращение берёт на себя скролл.
  if (window.matchMedia('(pointer: coarse)').matches) {
    controls.enableRotate = false;
  }

  /* ---------- Resize ---------- */
  function resize() {
    const w = mount.clientWidth || 1;
    const h = mount.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 2 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // На узких экранах отводим камеру, чтобы флакон влез по высоте
    camera.position.z = w < 560 ? 7.4 : 6.2;
    camera.updateProjectionMatrix();
  }
  resize();
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(mount);
  } else {
    window.addEventListener('resize', resize);
  }

  /* ---------- Цикл ---------- */
  const clock = new THREE.Clock();
  const BASE_Y = -0.72;   // базовая высота флакона в кадре
  let running = true;

  // Рендерим только когда блок в кадре — экономим батарею
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        running = entries[0].isIntersecting;
        if (running) clock.getDelta();
      },
      { threshold: 0 }
    ).observe(mount);
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!running) return;

    const t = clock.getElapsedTime();
    const reduce = prefersReducedMotion();

    // Парение: плавное покачивание вверх-вниз + минимальный дрейф наклона.
    // rotation.y ЗДЕСЬ НЕ ТРОГАЕМ — её выставляет script.js (скролл hero,
    // затем медленное фоновое вращение). Иначе два источника будут спорить.
    const bob = reduce ? 0 : Math.sin(t * 0.9) * 0.045;
    const tilt = reduce ? 0 : Math.sin(t * 0.6) * 0.02;

    bottle.position.y = BASE_Y + bob;
    bottle.rotation.x = tilt + 0.02;
    bottle.rotation.z = reduce ? 0 : Math.sin(t * 0.45) * 0.012;

    // Тень следует за парением: выше флакон — шире и бледнее
    shadow.scale.setScalar(1 - bob * 0.6);
    shadow.material.opacity = 0.5 - bob * 1.4;

    controls.update();
    renderer.render(scene, camera);
  }
  frame();

  // Модель наружу — единственная точка управления вращением из script.js
  window.bottleModel = bottle;

  // Отметка для CSS: 3D готов, прячем запасной CSS-флакон
  document.documentElement.classList.add('has-3d');
}

/* ============================================================
   Хелперы
   ============================================================ */

// prefers-reduced-motion — уважаем системную настройку
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Этикетка рисуется на canvas: файл не нужен, текст читаем в 3D
function makeLabelTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 310;
  const g = c.getContext('2d');

  g.clearRect(0, 0, c.width, c.height);

  // Тонкая латунная рамка
  g.strokeStyle = 'rgba(176, 141, 87, 0.75)';
  g.lineWidth = 3;
  g.strokeRect(24, 24, c.width - 48, c.height - 48);

  g.fillStyle = '#e8dcc4';
  g.textAlign = 'center';
  g.font = '400 92px Georgia, serif';
  g.fillText('NOIR', c.width / 2, 150);

  g.fillStyle = 'rgba(176, 141, 87, 0.9)';
  g.font = '400 26px Georgia, serif';
  g.fillText('C E N D R E', c.width / 2, 205);

  g.fillStyle = 'rgba(200, 190, 170, 0.6)';
  g.font = '400 20px Georgia, serif';
  g.fillText('EXTRAIT · PARIS', c.width / 2, 252);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Мягкая радиальная тень под флаконом
function makeShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 8, 128, 128, 124);
  grd.addColorStop(0, 'rgba(0,0,0,0.62)');
  grd.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
