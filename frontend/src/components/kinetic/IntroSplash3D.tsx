"use client";

import { useCallback, useEffect, useState } from "react";
import { KineticOrbitalCore } from "./KineticOrbitalCoreLoader";
import styles from "./intro-splash-3d.module.css";

const introKey = "cc_intro_seen";
const introDuration = 2800;

export function IntroSplash3D() {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  const dismiss = useCallback(() => {
    window.sessionStorage.setItem(introKey, "true");
    setExiting(true);
    document.body.style.overflow = "";
    window.setTimeout(() => setVisible(false), 700);
  }, []);

  useEffect(() => {
    if (window.sessionStorage.getItem(introKey) === "true") return;
    document.body.style.overflow = "hidden";
    const showTimer = window.setTimeout(() => setVisible(true), 0);
    const timer = window.setTimeout(() => dismiss(), introDuration);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(timer);
      document.body.style.overflow = "";
    };
  }, [dismiss]);

  if (!visible) return null;

  return (
    <div className={`${styles.overlay} ${exiting ? styles.exiting : ""}`} role="dialog" aria-label="CollabCircle introduction" aria-modal="true">
      <div className={styles.core}><KineticOrbitalCore mode="intro" /></div>
      <div className={styles.status}>
        <span>INITIALIZING COLLABCIRCLE ECOSYSTEM</span>
        <div className={styles.progress}><span /></div>
      </div>
      <button className={styles.skip} onClick={dismiss} type="button">Skip intro</button>
    </div>
  );
}
