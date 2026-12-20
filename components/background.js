import React, { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ShaderGradientCanvas, ShaderGradient } from "@shadergradient/react";
import { useThree } from "@react-three/fiber";
const preset = /** @type {const} */ ({
  animate: "on",
  axesHelper: "off",
  bgColor1: "#000000",
  bgColor2: "#000000",
  brightness: 1,
  cAzimuthAngle: 180,
  cDistance: 2.8,
  cPolarAngle: 80,
  cameraZoom: 9.1,
  color1: "#606080",
  color2: "#8d7dca",
  color3: "#212121",
  destination: "onCanvas",
  embedMode: "off",
  envPreset: "city",
  format: "gif",
  fov: 45,
  frameRate: 10,
  gizmoHelper: "hide",
  grain: "on",
  lightType: "3d",
  pixelDensity: 1,
  positionX: 0,
  positionY: 0,
  positionZ: 0,
  range: "disabled",
  rangeEnd: 40,
  rangeStart: 0,
  reflection: 0.1,
  rotationX: 50,
  rotationY: 0,
  rotationZ: -60,
  shader: "defaults",
  type: "waterPlane",
  uAmplitude: 0,
  uDensity: 1.5,
  uFrequency: 0,
  uSpeed: 0.3,
  uStrength: 1.5,
  uTime: 8,
  wireframe: false,
});
function Playback({ host }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let timer,
      visible = false;
    setFrameloop("demand");
    function sync() {
      clearInterval(timer);
      if (
        visible &&
        !document.hidden &&
        !document.documentElement.classList.contains("still")
      )
        timer = setInterval(() => invalidate(), 1000 / preset.frameRate);
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(host);
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    document.addEventListener("visibilitychange", sync);
    invalidate();
    const canvas = host.querySelector("canvas");
    canvas.parentElement.parentElement.id =
      host.parentElement.classList.contains("hero")
        ? "heroGradient"
        : "closingGradient";
    const hide = () => host.classList.remove("loaded");
    canvas.addEventListener("webglcontextlost", hide);
    host.classList.add("loaded");
    return () => {
      canvas.removeEventListener("webglcontextlost", hide);
      clearInterval(timer);
      mo.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [host, setFrameloop, invalidate]);
  return null;
}
function mount(section) {
  const host = document.createElement("div");
  host.className = "water-plane";
  host.setAttribute("aria-hidden", "true");
  section.prepend(host);
  const h = React.createElement;
  createRoot(host).render(
    h(
      ShaderGradientCanvas,
      {
        envBasePath: "/",
        fov: preset.fov,
        pixelDensity: preset.pixelDensity,
        pointerEvents: "none",
        lazyLoad: false,
        children: h(
          React.Suspense,
          { fallback: null },
          h(ShaderGradient, preset),
          h(Playback, { host }),
        ),
      },
    ),
  );
}
const init = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        init.unobserve(entry.target);
        mount(entry.target);
      }
  },
  { rootMargin: "180px" },
);
document.querySelectorAll(".hero,.end").forEach((el) => init.observe(el));
