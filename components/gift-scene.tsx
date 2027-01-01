"use client";

import { useEffect, useState } from "react";
import GardenScene from "./garden-scene";
import { templates, type Category } from "@/lib/catalog";

type Props = { category: Category; name: string; message: string; photos: string[] };
type PortraitWindow = Window & { setPortrait?: (source: string, settings: object) => void };

export default function GiftScene({ category, name, message, photos }: Props) {
  const [index, setIndex] = useState(0);
  const current = index < photos.length ? index : 0;
  const source = photos[current];
  const sample = source === templates[category].samplePhoto;
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (templates[category].scene === "garden") return <GardenScene name={name} message={message} photos={photos} />;

  return <section className="experience her-photo" aria-label={templates[category].name}>
    {ready && source && <iframe key={source} title="Animated portrait" src="/portrait/index.html"
        onLoad={event => {
          const win = event.currentTarget.contentWindow as PortraitWindow;
          win.setPortrait?.(source, {
            fullPhoto: !sample,
            eyes: !sample ? [] : [.48, .68].map(x => ({
              x, y: .265, w: .14, h: .05,
            })),
            face: { x: sample ? .58 : .5, y: .4, w: .28, h: .29 },
          });
        }} />}
    <h2>For {name}</h2>
    <p className="portrait-message" dir="auto" tabIndex={0}>{message}</p>
    {photos.length > 1 && <div className="experience-actions">
      <button onClick={() => setIndex((current + 1) % photos.length)}>Photo {current + 1} / {photos.length} →</button>
    </div>}
  </section>;
}
