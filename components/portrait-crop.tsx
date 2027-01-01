"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

type Point = { x: number; y: number };
export type PhotoFraming = { zoom: number; offset: Point };

export default function PortraitCrop({ portrait, file, initialFraming, onCancel, onSave, onKeepOriginal }: {
  portrait: boolean;
  file: File;
  initialFraming?: PhotoFraming;
  onCancel: () => void;
  onKeepOriginal: () => void;
  onSave: (photo: File, framing: PhotoFraming) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointer: Point; from: Point } | null>(null);
  const [source, setSource] = useState("");
  const [ratio, setRatio] = useState(0);
  const [zoom, setZoom] = useState(initialFraming?.zoom ?? 1);
  const [offset, setOffset] = useState<Point>(initialFraming?.offset ?? { x: 0, y: 0 });
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);
  // Match the uploaded aspect ratio for Her Photo. Garden keeps its 4:5 crop.
  const frameRatio = portrait && ratio ? ratio : 0.8;
  const baseWidth = Math.max(1, ratio / frameRatio);
  const baseHeight = Math.max(1, frameRatio / (ratio || frameRatio));
  const width = baseWidth * zoom;
  const height = baseHeight * zoom;

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSource(url);
    dialog.current?.showModal();
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function moveTo(point: Point, nextZoom = zoom) {
    const maxX = (baseWidth * nextZoom - 1) / 2;
    const maxY = (baseHeight * nextZoom - 1) / 2;
    setOffset({ x: Math.max(-maxX, Math.min(maxX, point.x)), y: Math.max(-maxY, Math.min(maxY, point.y)) });
  }

  function dragPhoto(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !frame.current) return;
    const bounds = frame.current.getBoundingClientRect();
    moveTo({
      x: drag.current.from.x + (event.clientX - drag.current.pointer.x) / bounds.width,
      y: drag.current.from.y + (event.clientY - drag.current.pointer.y) / bounds.height,
    });
  }

  function applyCrop() {
    if (!image.current || !ratio) return;
    if (portrait && zoom === 1) {
      onSave(file, { zoom, offset });
      return;
    }
    const longEdge = portrait ? 1600 : 1100;
    const outputWidth = Math.max(1, Math.round(longEdge * Math.min(1, frameRatio)));
    const outputHeight = Math.max(1, Math.round(longEdge / Math.max(1, frameRatio)));
    const canvas = document.createElement("canvas");
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const drawing = canvas.getContext("2d");
    if (!drawing) { setFailure("Couldn’t prepare the crop. Try a different photo."); return; }
    setSaving(true);
    drawing.fillStyle = "#1d2535";
    drawing.fillRect(0, 0, outputWidth, outputHeight);
    drawing.imageSmoothingQuality = "high";
    drawing.drawImage(
      image.current,
      (0.5 + offset.x - width / 2) * outputWidth,
      (0.5 + offset.y - height / 2) * outputHeight,
      width * outputWidth, height * outputHeight,
    );
    canvas.toBlob((blob) => {
      if (blob) onSave(new File([blob], "portrait.jpg", { type: "image/jpeg" }), { zoom, offset });
      else { setSaving(false); setFailure("Couldn’t save the crop. Try a different photo."); }
    }, "image/jpeg", 0.93);
  }

  return <dialog className="crop-dialog" aria-labelledby="crop-heading" ref={dialog} onCancel={(event) => {
    event.preventDefault();
    if (!saving) onCancel();
  }}>
    <h2 id="crop-heading">{portrait ? "Frame your photo" : "Frame your garden photo"}</h2>
    <p>Zoom and drag to frame your photo. You can also use the arrow keys.</p>
    <div ref={frame} className="crop-viewport"
      style={portrait && ratio ? { aspectRatio: frameRatio, width: `min(100%, 425px, ${60 * frameRatio}svh)` } : undefined}
      tabIndex={0} role="group" aria-label="Adjust photo position" onKeyDown={(event) => {
      if (!ratio || !["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      moveTo({
        x: offset.x + (event.key === "ArrowRight" ? 0.035 : event.key === "ArrowLeft" ? -0.035 : 0),
        y: offset.y + (event.key === "ArrowDown" ? 0.035 : event.key === "ArrowUp" ? -0.035 : 0),
      });
    }} onPointerDown={(event) => {
      if (!ratio || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { pointer: { x: event.clientX, y: event.clientY }, from: offset };
    }} onPointerMove={dragPhoto} onLostPointerCapture={() => { drag.current = null; }}>
      {source && <img ref={image} src={source} alt="Photo being framed" draggable={false}
        onLoad={(event) => setRatio(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight)}
        onError={() => setFailure("Couldn’t open this photo. Try a JPG, PNG, or WebP.")}
        style={ratio ? { width: `${width * 100}%`, height: `${height * 100}%`, left: `${(0.5 + offset.x) * 100}%`, top: `${(0.5 + offset.y) * 100}%` } : { visibility: "hidden" }} />}
    </div>
    <label className="crop-zoom">Zoom <input type="range" min={1} max={5} step={0.02} value={zoom}
      onChange={(event) => { const next = Number(event.target.value); setZoom(next); if (ratio) moveTo(offset, next); }} /></label>
    {failure && <p role="alert">{failure}</p>}
    <div className="crop-actions">
      <button className="button button-outline" type="button" disabled={saving} onClick={onCancel}>Cancel</button>
      {!portrait && <button className="button button-outline" type="button" disabled={!ratio || saving} onClick={onKeepOriginal}>Use original</button>}
      <button className="button" type="button" disabled={!ratio || saving} onClick={applyCrop}>Use this framing</button>
    </div>
  </dialog>;
}
