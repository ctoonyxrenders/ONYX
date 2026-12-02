"use client";

import { useEffect } from "react";

// Keeps the CSS variable --app-vh equal to the height of the area the user can actually see.
// On phones, 100vh includes space hidden behind the browser's address bar and does not shrink
// when the on-screen keyboard opens; window.visualViewport does both. Used by .dashboard-chat
// (globals.css) so a chat panel always fits on screen with its input visible.
// While mounted it also adds html.viewport-locked, which sizes the page to that same height so
// the page itself never scrolls: only the message list inside the chat does.
export function useVisibleViewportHeight() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("viewport-locked");
    const vv = window.visualViewport;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const height = vv ? vv.height : window.innerHeight;
        root.style.setProperty("--app-vh", `${Math.round(height)}px`);
      });
    };
    // iOS scrolls the page up when the keyboard opens; keep it at the top so the panel stays put.
    const pin = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
      update();
    };
    update();
    vv?.addEventListener("resize", update);
    vv?.addEventListener("scroll", pin);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      cancelAnimationFrame(frame);
      vv?.removeEventListener("resize", update);
      vv?.removeEventListener("scroll", pin);
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
      root.style.removeProperty("--app-vh");
      root.classList.remove("viewport-locked");
    };
  }, []);
}
