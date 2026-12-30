import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { studio } from "./studio.js";

// The reader owns selection. The renderer keeps view state while another page is open.
export function createViewer(onSelection, getSelection) {
  const $ = (id) => document.getElementById(id);
  const canvas = document.querySelector("canvas"),
    views = [...document.querySelectorAll("[data-view]")];
  let select = (id) => onSelection(id);
  let failed = false;
  function fallback() {
    failed = true;
    $("loading").textContent = "3D unavailable. Choose an assembly from the list.";
    $("hint").textContent = "All nine guides are available without 3D.";
    canvas.hidden = true;
    document.querySelector(".zoom").hidden = true;
    document.querySelector(".angles").hidden = true;
    $("actions").hidden = true;
    $("split").hidden = true;
    $("spacing").hidden = true;
    $("screen").classList.add("still");
    select = (id) => onSelection(id);
  }
  async function display() {
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(28, 1, 0.008, 30);
    const renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.03;
    renderer.setPixelRatio(Math.min(2, Math.max(1.4, devicePixelRatio)));
    const env = studio(),
      pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(env).texture;
    scene.environmentIntensity = 0.92;
    env.dispose();
    pmrem.dispose();
    const sun = new T.DirectionalLight(0xfff3d9, 2.1);
    sun.position.set(3, 6, 4);
    scene.add(sun, new T.HemisphereLight(0xfff9ed, 0x8a7662, 0.81));
    const back = new T.DirectionalLight(0xe4efff, 2);
    back.position.set(-3, 4, -3);
    scene.add(back);
    const shade = new T.Group();
    scene.add(shade);
    function contact(x, z, w, d, a) {
      const paper = document.createElement("canvas");
      paper.width = paper.height = 128;
      const ctx = paper.getContext("2d"),
        g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "#241c13");
      g.addColorStop(0.44, "#241c1380");
      g.addColorStop(1, "#241c1300");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      const mesh = new T.Mesh(
        new T.PlaneGeometry(w, d),
        new T.MeshBasicMaterial({
          map: new T.CanvasTexture(paper),
          transparent: true,
          opacity: a,
          depthWrite: false,
        }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, -0.001, z);
      shade.add(mesh);
    }
    contact(-0.08, 0, 2.08, 0.8, 0.19);
    contact(-0.24, 0.01, 1.2, 0.37, 0.16);
    for (const x of [-0.526, 0.526]) {
      contact(x, 0, 0.44, 0.18, 0.31);
      contact(x, 0, 0.22, 0.068, 0.62);
    }
    for (const z of [-0.114, 0.114]) contact(-0.29, z, 0.16, 0.07, 0.39);
    const model = (await new GLTFLoader().loadAsync($("screen").dataset.model)).scene;
    scene.add(model);
    const parts = {};
    model.traverse((o) => {
      if (o.userData.assembly) parts[o.userData.assembly] = o;
    });
    if (Object.keys(parts).length !== 9) throw Error("Missing assembly");
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = false;
    controls.enablePan = true;
    controls.screenSpacePanning = true;
    controls.minDistance = 0.15;
    controls.maxDistance = 8;
    controls.maxPolarAngle = Math.PI * 0.55;
    controls.zoomSpeed = 0.85;
    controls.rotateSpeed = 0.8;
    const ray = new T.Raycaster(),
      mouse = new T.Vector2();
    let selected = getSelection(),
      isolated = false,
      angle = "study",
      moving = 0,
      frame = 0;
    const render = () => {
      if (!frame && !failed)
        frame = requestAnimationFrame(() => {
          frame = 0;
          renderer.render(scene, camera);
        });
    };
    const changeView = (name) => {
      angle = name;
      document.body.dataset.view = name || "orbit";
      for (const b of views) b.setAttribute("aria-pressed", b.dataset.view === name);
    };
    const stop = () => {
      cancelAnimationFrame(moving);
      moving = 0;
    };
    controls.addEventListener("change", render);
    controls.addEventListener("start", () => {
      stop();
    });
    const aim = (dir, target, distance, instant = false) => {
      stop();
      const end = new T.Spherical().setFromVector3(
        dir.clone().normalize().multiplyScalar(distance),
      );
      const from = new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const start = controls.target.clone(),
        t0 = performance.now();
      end.theta =
        from.theta +
        T.MathUtils.euclideanModulo(end.theta - from.theta + Math.PI, 2 * Math.PI) -
        Math.PI;
      function step(t) {
        const v = T.MathUtils.clamp((t - t0) / 450, 0, 1),
          u = v * v * (3 - 2 * v);
        controls.target.lerpVectors(start, target, u);
        const mix = (a, b) => T.MathUtils.lerp(a, b, u);
        camera.position
          .setFromSphericalCoords(
            mix(from.radius, end.radius),
            mix(from.phi, end.phi),
            mix(from.theta, end.theta),
          )
          .add(controls.target);
        controls.update();
        render();
        moving = v < 1 ? requestAnimationFrame(step) : 0;
      }
      if (instant || matchMedia("(prefers-reduced-motion: reduce)").matches) step(t0 + 500);
      else {
        moving = requestAnimationFrame(step);
      }
    };
    const presets = {
      study: [0.71, 0.235, 1],
      profile: [0, 0.085, 1],
      left: [0, 0.085, -1],
      front: [1, 0.12, 0],
      back: [-1, 0.14, 0],
      rider: [-1, 1.13, 0.001],
    };
    const currentDir = () => camera.position.clone().sub(controls.target);
    // A presentation offset for each complete group. The exported GLB stays assembled.
    const layout = {
      frame: [0, 0, 0],
      controls: [-0.05, 0.265, 0],
      lamp: [0.36, 0.17, 0.035],
      fork: [0.195, -0.018, 0],
      front: [0.42, -0.186, 0],
      rear: [-0.41, -0.155, 0],
      rack: [-0.32, 0.24, 0],
      power: [-0.08, -0.283, -0.075],
      exhaust: [-0.11, -0.215, 0.435],
    };
    const home = Object.fromEntries(
      Object.entries(parts).map(([id, p]) => [id, p.position.clone()]),
    );
    const offsets = Object.fromEntries(
      Object.entries(layout).map(([id, v]) => [id, new T.Vector3(...v)]),
    );
    let separated = false,
      amount = 0,
      spreadFrame = 0,
      returnPose,
      assembledPose;
    const pose = () => ({
      angle,
      dir: currentDir(),
      target: controls.target.clone(),
      aspect: camera.aspect,
    });
    const restore = (p) => {
      if (!p) return orient("study");
      if (p.angle && Math.abs(p.aspect - camera.aspect) > 0.01) return orient(p.angle);
      changeView(p.angle);
      aim(p.dir, p.target, p.dir.length());
    };
    function spread(value, instant = false) {
      cancelAnimationFrame(spreadFrame);
      separated = value;
      const t0 = performance.now(),
        start = amount;
      function progress(t) {
        const u = T.MathUtils.clamp((t - t0) / 450, 0, 1);
        amount = T.MathUtils.lerp(start, Number(value), u * u * (3 - 2 * u));
        for (const [id, part] of Object.entries(parts))
          part.position.copy(home[id]).addScaledVector(offsets[id], amount);
        render();
        spreadFrame = u < 1 ? requestAnimationFrame(progress) : 0;
      }
      if (instant || matchMedia("(prefers-reduced-motion: reduce)").matches) progress(t0 + 500);
      else spreadFrame = requestAnimationFrame(progress);
    }
    function orient(name, instant = false) {
      changeView(name);
      let vector = new T.Vector3(...presets[name]),
        target = new T.Vector3(-0.012, 0.561, 0);
      const ar = camera.aspect;
      let distance = Math.max(2.81, 3.61 / ar);
      if (name === "study") {
        distance = Math.max(2.97, 3.33 / ar);
        target.set(0.025, 0.528, 0);
      }
      if (name === "front" || name === "back") distance = Math.max(3.18, 2 / ar);
      if (name === "rider") {
        distance = Math.max(1.43, 1.83 / ar);
        target.set(0.221, 0.902, 0);
      }
      if (["front", "back"].includes(name)) target.y = 0.535;
      if (separated && !isolated) {
        target.set(0, 0.535, 0);
        distance = Math.max(
          4.02,
          (name === "study" ? 5.18 : name === "front" || name === "back" ? 2.5 : 5.73) / ar,
        );
      }
      if (isolated) {
        const box = new T.Box3().setFromObject(parts[selected]);
        box.getCenter(target);
        const size = box.getSize(new T.Vector3());
        // Frame the projected extents, keeping a little room to orbit.
        const z = vector.clone().normalize(),
          x = new T.Vector3().crossVectors(camera.up, z).normalize();
        const y = new T.Vector3().crossVectors(z, x),
          extent = (v) => size.dot(v.clone().set(Math.abs(v.x), Math.abs(v.y), Math.abs(v.z)));
        distance = Math.max(
          size.length() * 1.2,
          Math.max(extent(x) / ar, extent(y)) * 2.34 + 0.44 * extent(z),
        );
      }
      aim(vector, target, distance, instant);
    }
    const focus = () =>
      orient(
        {
          power: "left",
          rear: "left",
          front: "profile",
          controls: "rider",
          exhaust: "profile",
          frame: "profile",
        }[selected] || "study",
      );
    function update() {
      for (const [id, part] of Object.entries(parts)) {
        part.visible = !isolated || id === selected;
        part.traverse((o) => {
          if (o.isMesh) {
            if (!o.userData.base) o.userData.base = o.material;
            if (selected === id && !isolated && !o.userData.lit) {
              const hot = o.material.clone();
              hot.emissive.set(0xff640d);
              hot.emissiveIntensity = 0.32;
              o.userData.lit = hot;
            }
            o.material = selected === id && !isolated ? o.userData.lit : o.userData.base;
          }
        });
      }
      shade.visible = !isolated && !separated;
      document.body.classList.toggle("isolated", isolated);
      document.body.classList.toggle("separated", separated);
      $("split").hidden = isolated || failed;
      $("split").setAttribute("aria-pressed", separated);
      $("split").textContent = separated ? "Reassemble" : "Separate";
      $("spacing").hidden = !separated || isolated || failed;
      onSelection(selected);
      $("actions").hidden = !selected || failed;
      $("isolate").textContent = isolated ? "In context" : "Isolate";
      $("isolate").setAttribute("aria-pressed", isolated);
      render();
    }
    const clear = () => {
      const back = isolated;
      isolated = false;
      selected = null;
      update();
      if (back) restore(returnPose);
    };
    select = (id) => {
      if (id === selected) return;
      if (!id) return clear();
      selected = id;
      update();
      if (isolated) focus();
    };
    $("isolate").onclick = () => {
      if (!isolated) {
        returnPose = pose();
        spread(separated, true);
      }
      isolated = !isolated;
      update();
      if (isolated) focus();
      else restore(returnPose);
      if (innerWidth <= 1000) window.scrollTo(0, 0);
    };
    $("clear").onclick = () => {
      const id = selected;
      clear();
      if (id) document.querySelector("[data-id=" + id + "]").focus({ preventScroll: true });
    };
    $("split").onclick = () => {
      if (!separated) assembledPose = pose();
      spread(!separated);
      update();
      if (separated) orient("study");
      else restore(assembledPose);
      if (innerWidth <= 1000 && document.querySelector(".art").getBoundingClientRect().top < 70)
        document.querySelector(".art").scrollIntoView({ block: "start" });
    };
    $("reset").onclick = () => {
      isolated = false;
      selected = null;
      spread(false);
      update();
      orient("study");
    };
    for (const b of views)
      b.onclick = () => {
        if (b.dataset.view === "rider" && !isolated) {
          isolated = false;
          spread(false);
          update();
        }
        if (document.querySelector(".art").getBoundingClientRect().top < 55) window.scrollTo(0, 0);
        orient(b.dataset.view);
      };
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || e.target === canvas || $("explore").hidden || failed) return;
      if (isolated) $("isolate").click();
      else if (selected) $("clear").click();
      else if (separated) $("split").click();
    });
    function zoom(f) {
      const v = currentDir();
      aim(v, controls.target.clone(), T.MathUtils.clamp(v.length() * f, 0.15, 8), true);
    }
    $("plus").onclick = () => zoom(0.8);
    $("minus").onclick = () => zoom(1.25);
    canvas.onkeydown = (e) => {
      if (["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.key)) {
        const s = new T.Spherical().setFromVector3(currentDir());
        s.theta += (({ ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0) * Math.PI) / 12;
        s.phi = T.MathUtils.clamp(
          s.phi + ({ ArrowDown: 1, ArrowUp: -1 }[e.key] || 0) * 0.15,
          0.08,
          controls.maxPolarAngle,
        );
        changeView(null);
        aim(new T.Vector3().setFromSpherical(s), controls.target.clone(), s.radius, true);
      } else if (e.key === "+" || e.key === "=") zoom(0.8);
      else if (e.key === "-") zoom(1.25);
      else if (e.key === "Home" || e.key === "Escape") $("reset").click();
      else return;
      e.preventDefault();
    };
    let down;
    canvas.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0) changeView(null);
      down = e.isPrimary && e.button === 0 ? [e.clientX, e.clientY] : null;
    });
    canvas.addEventListener("pointermove", (e) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) {
        down = null;
        changeView(null);
      }
    });
    canvas.addEventListener("pointercancel", () => (down = null));
    canvas.addEventListener("pointerup", (e) => {
      if (!down || failed) return;
      down = null;
      const box = canvas.getBoundingClientRect();
      mouse.set(
        ((e.clientX - box.x) / box.width) * 2 - 1,
        1 - ((e.clientY - box.y) / box.height) * 2,
      );
      ray.setFromCamera(mouse, camera);
      let hit = ray.intersectObjects(
        Object.values(parts).filter((o) => o.visible),
        true,
      )[0]?.object;
      while (hit && !hit.userData.assembly) hit = hit.parent;
      if (hit && !isolated)
        select(hit.userData.assembly === selected ? null : hit.userData.assembly);
    });
    let previousSize = "";
    function resize() {
      const { clientWidth: w, clientHeight: h } = $("screen");
      if (!w || !h) return;
      const size = w + "x" + h;
      if (previousSize === size) return;
      previousSize = size;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (angle) orient(angle, true);
      render();
    }
    new ResizeObserver(resize).observe($("screen"));
    resize();
    update();
    $("loading").hidden = true;
    document.body.dataset.ready = "yes";
    canvas.addEventListener("webglcontextlost", () => {
      fallback();
      $("loading").hidden = false;
    });
  }
  display().catch((e) => {
    console.warn(e);
    fallback();
  });
  return (id) => select(id);
}
