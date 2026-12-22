// Quadro 3D pendurado (modelo da moldura enviada) com a foto da Márcia
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
for (const cv of document.querySelectorAll('canvas[data-quadro]')) {
  const box = cv.parentElement;
  try {
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap;
    const s = new THREE.Scene(); s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(r), .04).texture; s.environmentIntensity = .7;
    s.add(new THREE.HemisphereLight(0xffffff, 0xe6e7ee, 1.1));
    const key = new THREE.DirectionalLight(0xfff3e4, 2.3); key.position.set(-1.5, 2.5, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 12; key.shadow.blurSamples = 16;
    Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.5, bottom: -2, near: .5, far: 10 }); s.add(key);
    const cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.set(0, .3, 5.4);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: .16 })); wall.position.z = -.14; wall.receiveShadow = true; s.add(wall);
    const H = 1.85, top = H / 2 + .55;
    const hang = new THREE.Group(); hang.position.y = top; s.add(hang);
    const q = new THREE.Group(); q.position.y = -top; hang.add(q);
    const metal = new THREE.MeshPhysicalMaterial({ color: 0x111114, metalness: .85, roughness: .32, clearcoat: .4 });
    const nail = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .05, 16), metal); nail.rotation.x = Math.PI / 2; nail.position.set(0, 0, -.08); hang.add(nail);
    const tex = new THREE.TextureLoader().load(cv.dataset.foto || 'marcia_portrait.jpg', t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
    tex.flipY = false;
    new GLTFLoader().load('frame.glb', g => {
      const m = g.scene, b = new THREE.Box3().setFromObject(m), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
      const k = H / sz.y; m.scale.setScalar(k); m.position.set(-c.x * k, -c.y * k, -c.z * k);
      m.traverse(o => { if (!o.isMesh) return; o.castShadow = true;
        if (o.name.startsWith('kartina')) { o.material = new THREE.MeshStandardMaterial({ map: tex, roughness: .45 }); o.position.z += .004 / k; }
        else o.material = metal; });
      q.add(m);
      const W = sz.x * k;
      const pp = new THREE.Mesh(new THREE.PlaneGeometry(W * .99, H * .99), new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: .95 })); pp.position.z = -.012; pp.castShadow = true; q.add(pp);
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshPhysicalMaterial({ transparent: true, opacity: .06, roughness: .03, clearcoat: 1 })); glass.position.z = .02; q.add(glass);
      const wm = new THREE.MeshStandardMaterial({ color: 0x2a2a2e, metalness: .9, roughness: .3 });
      for (const x of [-W * .3, W * .3]) { const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(x, H / 2, -.01), new THREE.Vector3(0, top, -.07)), 1, .004, 6), wm); w.castShadow = true; q.add(w); }
    });
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    addEventListener('resize', size); size();
    let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
    const red = matchMedia('(prefers-reduced-motion: reduce)').matches; let vis = false, ry = 0, rz = 0, intro = 0;
    new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) requestAnimationFrame(t); }).observe(cv);
    function t(time) {
      if (!vis) return; size();
      intro = Math.min(1, intro + .012); const drop = (1 - intro) ** 3;
      const sw = red ? 0 : Math.sin(time * .0011) * .02 * (1 + drop * 6);
      ry += (mx * .28 - ry) * .05; rz += (sw - mx * .04 - rz) * .08;
      hang.rotation.set(my * .05, ry, rz); hang.position.y = top + drop * 2.5;
      r.render(s, cam); requestAnimationFrame(t);
    }
  } catch (e) { box.classList.add('no3d'); cv.remove(); }
}
