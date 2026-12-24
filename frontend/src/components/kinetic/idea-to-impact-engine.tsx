"use client";

import Link from "next/link";
import { ArrowRight, RotateCcw, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { KineticOrbitalCore } from "./KineticOrbitalCoreLoader";
import styles from "./idea-to-impact-engine.module.css";

type Stage = {
  title: string;
  verb: string;
  description: string;
};

type Blueprint = {
  title: string;
  summary: string;
  nextMove: string;
  resources: Array<{ label: string; href: string }>;
};

const stages: Stage[] = [
  {
    title: "Research",
    verb: "Frame the question",
    description: "Turn the initial thought into a clearer opportunity.",
  },
  {
    title: "Engineering",
    verb: "Shape the system",
    description: "Translate the opportunity into a practical build path.",
  },
  {
    title: "Security",
    verb: "Protect the outcome",
    description: "Make trust, privacy, and resilience part of the design.",
  },
  {
    title: "Impact",
    verb: "Move it into the world",
    description: "Connect the work to people, products, and measurable value.",
  },
];

const prompts = [
  "Build a secure AI product",
  "Teach students about cyber safety",
  "Turn research into a useful tool",
];

function createBlueprint(idea: string): Blueprint {
  const normalized = idea.toLowerCase();
  const isLearning = /learn|student|school|teach|course|education/.test(normalized);
  const isSecurity = /security|secure|cyber|privacy|protect|threat/.test(normalized);
  const isProduct = /product|tool|app|platform|software|build|system|website/.test(normalized);
  const isAi = /ai|machine learning|model|automation|intelligent/.test(normalized);

  if (isLearning) {
    return {
      title: "A learning-led impact trajectory",
      summary: "Your idea has a strong human outcome. Start by defining the audience, then turn the learning goal into a safe and practical experience.",
      nextMove: "Define the first learner journey and the one behaviour you want to change.",
      resources: [
        { label: "Explore eLearn", href: "/elearn" },
        { label: "See Project Spark", href: "/campaigns/ideas-made-to-move-people/project-spark-1" },
      ],
    };
  }

  if (isSecurity) {
    return {
      title: "A trust-first build trajectory",
      summary: "Your idea depends on confidence. Build the useful experience and the protective layer together, so security is part of the product rather than an afterthought.",
      nextMove: "List the most sensitive data and the highest-impact failure before choosing the stack.",
      resources: [
        { label: "Explore ShieldCircle", href: "/products/shieldcircle" },
        { label: "Explore cybersecurity", href: "/#solutions-services-heading" },
      ],
    };
  }

  if (isAi) {
    return {
      title: "An intelligent system trajectory",
      summary: "Your idea can become more than a feature: it can become a useful, responsible system with a clear human reason for existing.",
      nextMove: "Choose the smallest valuable workflow and define where human judgment stays in control.",
      resources: [
        { label: "Explore DevKitCircle", href: "/products/devkitcircle" },
        { label: "Explore engineering", href: "/#solutions-services-heading" },
      ],
    };
  }

  return {
    title: isProduct ? "A product-to-impact trajectory" : "A possibility-to-impact trajectory",
    summary: "Your idea now has a path: clarify the problem, build the smallest useful system, make trust visible, and take it to the people it is meant to serve.",
    nextMove: "Write the first version of the problem in one sentence, then define what a meaningful outcome looks like.",
    resources: [
      { label: "Explore products", href: "/products" },
      { label: "Explore CollabCircle", href: "/about-us" },
    ],
  };
}

export function IdeaToImpactEngine() {
  const [idea, setIdea] = useState("");
  const [submittedIdea, setSubmittedIdea] = useState("");
  const [activeStage, setActiveStage] = useState<number | null>(null);
  const [processing, setProcessing] = useState(false);
  const [blueprint, setBlueprint] = useState<Blueprint | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const timers = useRef<number[]>([]);
  const lastPointerActivation = useRef(0);
  const buildButtonRef = useRef<HTMLButtonElement>(null);
  const resetButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const clearTimers = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);

  const startTrajectory = useCallback((rawIdea: string) => {
    const cleanIdea = rawIdea.trim();
    if (!cleanIdea || processing) return;

    clearTimers();
    setSubmittedIdea(cleanIdea);
    setBlueprint(null);
    setProcessing(true);
    setActiveStage(0);

    stages.slice(1).forEach((_, index) => {
      timers.current.push(window.setTimeout(() => setActiveStage(index + 1), 460 * (index + 1)));
    });

    timers.current.push(window.setTimeout(() => {
      setBlueprint(createBlueprint(cleanIdea));
      setProcessing(false);
      setActiveStage(3);
    }, 1850));
  }, [clearTimers, processing]);

  const submitIdea = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    startTrajectory(idea);
  }, [idea, startTrajectory]);

  const activateFromPointer = useCallback(() => {
    const now = performance.now();
    if (now - lastPointerActivation.current < 250) return;
    lastPointerActivation.current = now;
    startTrajectory(idea);
  }, [idea, startTrajectory]);

  const resetEngine = useCallback(() => {
    clearTimers();
    setIdea("");
    setSubmittedIdea("");
    setBlueprint(null);
    setProcessing(false);
    setActiveStage(null);
  }, [clearTimers]);

  const closeEngine = useCallback(() => {
    clearTimers();
    setProcessing(false);
    setActiveStage(null);
    setIsOpen(false);
  }, [clearTimers]);

  useEffect(() => {
    const handleWindowPointer = (event: PointerEvent) => {
      const isInside = (button: HTMLButtonElement | null) => {
        if (!button) return false;
        const bounds = button.getBoundingClientRect();
        return event.clientX >= bounds.left
          && event.clientX <= bounds.right
          && event.clientY >= bounds.top
          && event.clientY <= bounds.bottom;
      };

      if (!processing && isInside(buildButtonRef.current)) activateFromPointer();
      if (isInside(resetButtonRef.current)) resetEngine();
      if (isInside(closeButtonRef.current)) closeEngine();
    };

    window.addEventListener("pointerdown", handleWindowPointer, true);
    return () => window.removeEventListener("pointerdown", handleWindowPointer, true);
  }, [activateFromPointer, closeEngine, processing, resetEngine]);

  return (
    <div
      className={`${styles.engine} ${isOpen ? styles.engineOpen : ""}`}
      onPointerDownCapture={(event) => {
        if ((event.target as HTMLElement).closest("[data-build-trajectory]")) activateFromPointer();
        if ((event.target as HTMLElement).closest("[data-reset-trajectory]")) resetEngine();
        if ((event.target as HTMLElement).closest("[data-close-trajectory]")) closeEngine();
      }}
    >
      <div className={styles.visual}>
        <KineticOrbitalCore activeStage={activeStage} mode="hero" onActivate={() => setIsOpen(true)} />
      </div>

      {isOpen ? <div className={styles.console}>
        {!blueprint ? (
          <>
            <div className={styles.consoleHeading}>
              <div>
                <span className={styles.kicker}><Sparkles size={12} /> Idea-to-Impact Engine</span>
                <h2>{processing ? "Your idea is moving through the system." : "Give the system something to build."}</h2>
              </div>
              <div className={styles.consoleTools}>
                <span className={styles.stepCount}>{processing ? "PROCESSING" : "01 / 01"}</span>
                <button aria-label="Close trajectory console" className={styles.close} data-close-trajectory="true" onClick={closeEngine} ref={closeButtonRef} type="button"><X size={15} /></button>
              </div>
            </div>

            {processing ? (
              <div className={styles.stageRail} aria-live="polite">
                {stages.map((stage, index) => (
                  <div className={`${styles.stage} ${activeStage === index ? styles.stageActive : ""} ${activeStage !== null && index < activeStage ? styles.stageComplete : ""}`} key={stage.title}>
                    <span className={styles.stageDot}>{index + 1}</span>
                    <span><strong>{stage.title}</strong><small>{activeStage === index ? stage.verb : stage.description}</small></span>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <p className={styles.intro}>Describe a challenge, ambition, or unfinished thought. We will turn it into a CollabCircle trajectory.</p>
                <form className={styles.form} onSubmit={submitIdea}>
                  <label className={styles.srOnly} htmlFor="impact-idea">Your idea or challenge</label>
                  <input id="impact-idea" maxLength={140} onChange={(event) => setIdea(event.target.value)} placeholder="I want to..." value={idea} />
                  <button
                    data-build-trajectory="true"
                    ref={buildButtonRef}
                    onClick={activateFromPointer}
                    type="submit"
                  >
                    <span>{processing ? "Building..." : "Build trajectory"}</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
                <div className={styles.prompts}>
                  {prompts.map((prompt) => <button key={prompt} onClick={() => setIdea(prompt)} type="button">{prompt}</button>)}
                </div>
              </>
            )}
          </>
        ) : (
          <div className={styles.result}>
            <div className={styles.resultTop}>
              <div>
                <span className={styles.kicker}><Sparkles size={12} /> Trajectory created</span>
                <h2>{blueprint.title}</h2>
              </div>
              <button aria-label="Start another trajectory" className={styles.reset} data-reset-trajectory="true" onClick={resetEngine} ref={resetButtonRef} type="button"><RotateCcw size={15} /></button>
              <button aria-label="Close trajectory console" className={styles.close} data-close-trajectory="true" onClick={closeEngine} ref={closeButtonRef} type="button"><X size={15} /></button>
            </div>
            <p className={styles.submitted}><span>Your idea</span> “{submittedIdea}”</p>
            <div className={styles.resultBody}>
              <p>{blueprint.summary}</p>
              <div className={styles.nextMove}><span>Next move</span><strong>{blueprint.nextMove}</strong></div>
            </div>
            <div className={styles.resourceLinks}>
              {blueprint.resources.map((resource) => <Link href={resource.href} key={resource.href}>{resource.label}<ArrowRight size={14} /></Link>)}
            </div>
          </div>
        )}
      </div> : null}
    </div>
  );
}
