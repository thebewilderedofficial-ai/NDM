import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildServiceIconModel, BuiltIconModel } from "./threeIconModels";

export interface RegisteredIconHandle {
  setHovered: (hovered: boolean) => void;
  setPointerTilt: (nx: number, ny: number) => void;
  setVisible: (visible: boolean) => void;
  dispose: () => void;
}

interface IconEntry {
  id: number;
  serviceId: string;
  targetCanvas: HTMLCanvasElement;
  targetCtx: CanvasRenderingContext2D;
  sizePx: number;
  scene: THREE.Scene;
  model: BuiltIconModel;
  hovered: boolean;
  visible: boolean;
  pointerX: number;
  pointerY: number;
  currentRotX: number;
  currentRotY: number;
  currentScale: number;
  spinAngle: number;
  floatPhase: number;
  dirty: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") || probe.getContext("webgl");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

class SharedThreeIconEngine {
  private renderer: THREE.WebGLRenderer | null = null;
  private envTexture: THREE.Texture | null = null;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl = false;
  private webglSupported = true;
  private entries = new Map<number, IconEntry>();
  private nextId = 1;
  private rafId = 0;
  private timeoutId = 0;
  private lastTimeMs = 0;
  private renderBusy = false;
  private renderDirty = false;
  private reducedMotion = false;
  private dpr = 1;
  private bufferSize = 0;

  constructor() {
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    this.camera.position.set(0, 0.12, 4.1);
    this.camera.lookAt(0, 0, 0);
  }

  private ensureInitialized(): boolean {
    if (!this.webglSupported) return false;
    if (this.renderer) return true;

    try {
      this.isSoftwareGl = detectSoftwareWebGL();
      this.reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        alpha: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setClearColor(0x000000, 0);
      this.dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(1);

      const pmrem = new THREE.PMREMGenerator(renderer);
      this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      this.renderer = renderer;
      document.addEventListener("visibilitychange", this.handleVisibilityChange);
      return true;
    } catch {
      this.webglSupported = false;
      return false;
    }
  }

  private createSceneForIcon(serviceId: string): {
    scene: THREE.Scene;
    model: BuiltIconModel;
  } {
    const scene = new THREE.Scene();
    if (this.envTexture) {
      scene.environment = this.envTexture;
    }

    // Warm/cool studio three-point lighting rig
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(3.2, 4.2, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.35);
    rimLight.position.set(-3.5, 1.8, -2.5);
    scene.add(rimLight);

    const model = buildServiceIconModel(serviceId);
    const [rx, ry, rz] = model.restRotation;
    model.root.rotation.set(rx, ry, rz);
    scene.add(model.root);

    return { scene, model };
  }

  public registerIcon(
    serviceId: string,
    targetCanvas: HTMLCanvasElement,
    sizePx: number
  ): RegisteredIconHandle | null {
    if (!this.ensureInitialized() || !this.renderer) return null;

    const targetCtx = targetCanvas.getContext("2d");
    if (!targetCtx) return null;

    const pixelDim = Math.max(64, Math.round(sizePx * this.dpr));
    targetCanvas.width = pixelDim;
    targetCanvas.height = pixelDim;

    const { scene, model } = this.createSceneForIcon(serviceId);
    const id = this.nextId++;

    const entry: IconEntry = {
      id,
      serviceId,
      targetCanvas,
      targetCtx,
      sizePx,
      scene,
      model,
      hovered: false,
      visible: true,
      pointerX: 0,
      pointerY: 0,
      currentRotX: model.restRotation[0],
      currentRotY: model.restRotation[1],
      currentScale: 1,
      spinAngle: 0,
      floatPhase: (id * 1.37) % (Math.PI * 2),
      dirty: true,
    };

    this.entries.set(id, entry);
    this.ensureLoopOrRender();

    return {
      setHovered: (hovered: boolean) => {
        if (entry.hovered === hovered) return;
        entry.hovered = hovered;
        if (!hovered) {
          entry.pointerX = 0;
          entry.pointerY = 0;
        }
        entry.dirty = true;
        this.ensureLoopOrRender();
      },
      setPointerTilt: (nx: number, ny: number) => {
        entry.pointerX = THREE.MathUtils.clamp(nx, -1, 1);
        entry.pointerY = THREE.MathUtils.clamp(ny, -1, 1);
        entry.dirty = true;
        if (this.isSoftwareGl || this.reducedMotion) {
          this.requestOnDemandRender();
        }
      },
      setVisible: (visible: boolean) => {
        if (entry.visible === visible) return;
        entry.visible = visible;
        if (visible) {
          entry.dirty = true;
          this.ensureLoopOrRender();
        }
      },
      dispose: () => {
        this.unregisterIcon(id);
      },
    };
  }

  private unregisterIcon(id: number): void {
    const entry = this.entries.get(id);
    if (!entry) return;
    entry.model.dispose();
    entry.scene.clear();
    this.entries.delete(id);

    if (this.entries.size === 0) {
      this.teardownRenderer();
    }
  }

  private teardownRenderer(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.timeoutId) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = 0;
    }
    this.renderBusy = false;
    this.renderDirty = false;
    document.removeEventListener("visibilitychange", this.handleVisibilityChange);
    if (this.envTexture) {
      this.envTexture.dispose();
      this.envTexture = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
    this.bufferSize = 0;
  }

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
      if (this.timeoutId) {
        window.clearTimeout(this.timeoutId);
        this.timeoutId = 0;
      }
      this.lastTimeMs = 0;
    } else if (this.entries.size > 0) {
      this.ensureLoopOrRender();
    }
  };

  private hasVisibleEntries(): boolean {
    for (const entry of this.entries.values()) {
      if (entry.visible) return true;
    }
    return false;
  }

  private ensureLoopOrRender(): void {
    if (!this.renderer || document.hidden || !this.hasVisibleEntries()) return;

    if (this.isSoftwareGl || this.reducedMotion) {
      this.requestOnDemandRender();
      return;
    }

    if (!this.rafId) {
      this.lastTimeMs = performance.now();
      this.rafId = requestAnimationFrame(this.tickGpu);
    }
  }

  private afterSoftwareDraw(cb: () => void): void {
    if (!this.renderer) {
      cb();
      return;
    }
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === "function") {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (!this.renderer) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.timeoutId = window.setTimeout(cb, 80);
        }
      };
      this.timeoutId = window.setTimeout(poll, 5);
    } else {
      this.timeoutId = window.setTimeout(cb, 80);
    }
  }

  private requestOnDemandRender(): void {
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = 0;
      this.renderDirty = false;
      this.renderAllVisible(0.016, true);
      const done = () => {
        this.renderBusy = false;
        if (this.renderDirty) this.requestOnDemandRender();
      };
      if (this.isSoftwareGl) {
        this.afterSoftwareDraw(done);
      } else {
        done();
      }
    });
  }

  private tickGpu = (nowMs: number): void => {
    this.rafId = 0;
    if (!this.renderer || document.hidden || !this.hasVisibleEntries()) {
      this.lastTimeMs = 0;
      return;
    }

    const delta = Math.min(0.05, Math.max(0.001, (nowMs - (this.lastTimeMs || nowMs)) / 1000));
    this.lastTimeMs = nowMs;

    this.renderAllVisible(delta, false);
    this.rafId = requestAnimationFrame(this.tickGpu);
  };

  private renderAllVisible(delta: number, snapStatic: boolean): void {
    const renderer = this.renderer;
    if (!renderer) return;

    const webglCanvas = renderer.domElement;

    for (const entry of this.entries.values()) {
      if (!entry.visible) continue;
      if (snapStatic && !entry.dirty) continue;

      const targetDim = entry.targetCanvas.width;
      if (this.bufferSize !== targetDim) {
        renderer.setSize(targetDim, targetDim, false);
        this.bufferSize = targetDim;
      }

      const [restX, restY, restZ] = entry.model.restRotation;

      if (snapStatic) {
        const tiltX = entry.hovered ? entry.pointerY * 0.35 : 0;
        const tiltY = entry.hovered ? entry.pointerX * 0.45 : 0;
        entry.model.root.rotation.set(restX + tiltX, restY + tiltY, restZ);
        entry.model.root.position.set(0, 0, 0);
        entry.model.root.scale.setScalar(entry.hovered ? 1.07 : 1);
        entry.dirty = false;
      } else {
        entry.floatPhase += delta * 1.45;
        const spinRate = entry.hovered ? 0.95 : 0.34;
        entry.spinAngle += delta * spinRate;

        const targetRotX =
          restX + (entry.hovered ? entry.pointerY * 0.34 : Math.sin(entry.floatPhase * 0.7) * 0.06);
        const targetRotY =
          restY +
          Math.sin(entry.spinAngle) * (entry.hovered ? 0.48 : 0.36) +
          (entry.hovered ? entry.pointerX * 0.42 : 0);
        const targetScale = entry.hovered ? 1.08 : 1.0;

        entry.currentRotX = THREE.MathUtils.damp(entry.currentRotX, targetRotX, 7.5, delta);
        entry.currentRotY = THREE.MathUtils.damp(entry.currentRotY, targetRotY, 7.5, delta);
        entry.currentScale = THREE.MathUtils.damp(entry.currentScale, targetScale, 8.5, delta);

        entry.model.root.rotation.set(entry.currentRotX, entry.currentRotY, restZ);
        entry.model.root.position.y = Math.sin(entry.floatPhase) * 0.045;
        entry.model.root.scale.setScalar(entry.currentScale);

        if (entry.model.accentGroup) {
          entry.model.accentGroup.rotation.z += delta * (entry.hovered ? 0.9 : 0.35);
          entry.model.accentGroup.rotation.y += delta * (entry.hovered ? 0.65 : 0.25);
        }
      }

      renderer.clear();
      renderer.render(entry.scene, this.camera);

      entry.targetCtx.clearRect(0, 0, targetDim, targetDim);
      entry.targetCtx.drawImage(webglCanvas, 0, 0, targetDim, targetDim);
    }
  }
}

export const threeIconEngine = new SharedThreeIconEngine();
