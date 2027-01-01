"use client";

import { fireflyPortrait } from "./firefly-portrait";
import { useEffect, useRef, useState } from "react";

type GardenProps = { name: string; message: string; photos: string[] };
type Stage = "flight" | "sky" | "walk";

type GardenFrame = React.RefObject<HTMLIFrameElement | null>;
type GardenWindow = Window & {
  setGardenPortrait?: (active: boolean) => void;
};

function StarPhoto({ src, number, garden }: { src: string; number: number; garden: GardenFrame }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const target = canvas.current!;
    const image = new Image();
    let frame = 0;
    const valley = garden.current?.contentWindow as GardenWindow | null;
    let start: number | undefined;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      const { width, height } = target.getBoundingClientRect();
      if (!width || !height) return;
      try {
        const draw = fireflyPortrait(target, image, width, height, Math.min(devicePixelRatio, 2));
        valley?.setGardenPortrait?.(true);
        if (reduced) { draw(5000); return; }
        start ??= performance.now();
        const origin = start;
        let next = 0;
        const animate = (now: number) => {
          if (now >= next) {
            const settled = draw(now - origin);
            next = now + (settled ? 50 : 30);
          }
          frame = requestAnimationFrame(animate);
        };
        frame = requestAnimationFrame(animate);
      } catch {
        setFailed(true);
      }
    });
    image.crossOrigin = "anonymous";
    image.onload = () => observer.observe(target);
    image.onerror = () => setFailed(true);
    image.src = src;
    return () => {
      valley?.setGardenPortrait?.(false);
      observer.disconnect();
      image.onload = image.onerror = null;
      cancelAnimationFrame(frame);
    };
  }, [src, garden]);

  return <div className="star-photo">
    {failed ? <span role="status">Couldn’t load this memory.</span> :
      <canvas ref={canvas} role="img" aria-label={`Memory ${number} drawn by fireflies`} />}
  </div>;
}

function SkyMessage({ name, message, photos, replay, explore, garden }: GardenProps & {
  garden: GardenFrame;
  replay: () => void; explore?: () => void;
}) {
  const pages = message.trim().split(/\s+/).reduce<string[]>((lines, word) => {
    const last = lines.length - 1;
    if (last < 0 || lines[last].length + word.length > 59) lines.push(word);
    else lines[last] += " " + word;
    return lines;
  }, []);
  const [step, setStep] = useState(0);
  const last = pages.length + photos.length - 1;
  const current = Math.min(step, last);
  const photo = current - pages.length;
  const words = (pages[current] ?? "").split(" ");
  const interval = Math.min(440, 3000 / words.length);

  useEffect(() => {
    if (current >= last) return;
    const timer = window.setTimeout(() => setStep(current + 1),
      photo >= 0 ? 9000 : words.length * interval + 3400);
    return () => clearTimeout(timer);
  }, [current, last, photo, words.length, interval]);

  return <>
    <div className={photo >= 0 ? "sky-writing showing-photo" : "sky-writing"} aria-live="polite">
      <span className="sky-name">For {name}</span>
      {photo < 0 ? <p key={current} dir="auto">
        {words.map((word, i) => <span key={i}><span className="sky-word"
          style={{ animationDelay: `${i * interval}ms` }}>{word}</span>{" "}</span>)}
      </p> : <StarPhoto garden={garden} key={photos[photo]} src={photos[photo]} number={photo + 1} />}
    </div>
    <div className="sky-controls">
      {current > 0 && <button onClick={() => setStep(current - 1)}>← Back</button>}
      {current < last ? <button onClick={() => setStep(current + 1)}>Next →</button> :
        <button onClick={replay}>Play again</button>}
      {explore && <button onClick={explore}>Explore garden</button>}
    </div>
  </>;
}

export default function GardenScene({ name, message, photos }: GardenProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [stage, setStage] = useState<Stage>("flight");
  const [supported, setSupported] = useState<boolean>();
  const [run, setRun] = useState(0);
  const [skipping, setSkipping] = useState(false);
  useEffect(() => {
    if (!supported || stage !== "flight") return;
    const fallback = window.setTimeout(() => {
      setSupported(false);
      setStage("sky");
    }, skipping ? 6500 : 38000);
    const timer = skipping ? window.setInterval(() => {
      const win = frame.current?.contentWindow;
      if (win && "setTime" in win) win.dispatchEvent(new Event("garden-skip"));
    }, 200) : undefined;
    return () => { clearTimeout(fallback); clearInterval(timer); };
  }, [supported, stage, skipping]);

  useEffect(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    setSupported(Boolean(gl));
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    if (!gl) setStage("sky");
    function receive(event: MessageEvent) {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow &&
          event.data === "garden-sky") setStage("sky");
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  function replay() {
    setSkipping(false);
    setRun(value => value + 1);
    setStage(supported ? "flight" : "sky");
  }

  return <section className={`experience her-garden garden-${stage}`} aria-label="Her Garden">
    {supported && <iframe key={run} ref={frame} title="Flower valley" allowFullScreen
      src={`/valley/index.html?q=low${stage === "walk" ? "" : "&reel&nog"}`} />}
    {stage === "flight" && <>
      <h2>For {name}</h2>
      <div className="sky-controls"><button disabled={skipping} onClick={() => setSkipping(true)}>{skipping ? "Finding the stars…" : "Skip to starlight ✧"}</button></div>
    </>}
    {stage === "sky" && <SkyMessage garden={frame} key={`${run}-${message}`} name={name} message={message} photos={photos}
      replay={replay} explore={supported ? () => setStage("walk") : undefined} />}
    {stage === "walk" && <div className="sky-controls"><button onClick={replay}>Play again</button></div>}
  </section>;
}
