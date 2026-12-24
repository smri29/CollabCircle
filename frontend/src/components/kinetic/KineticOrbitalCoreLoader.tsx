"use client";

import dynamic from "next/dynamic";

export const KineticOrbitalCore = dynamic(
  () => import("./KineticOrbitalCore").then((module) => module.KineticOrbitalCore),
  { ssr: false, loading: () => <div aria-hidden="true" style={{ minHeight: "100%" }} /> },
);
