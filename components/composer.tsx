"use client";

import imageCompression from "browser-image-compression";
import Script from "next/script";
import { brandName } from "@/lib/brand";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { legacyPhoto, priceInPaise, maxPhotoBytes, templates, termsVersion, type Category } from "@/lib/catalog";
import GiftScene from "./gift-scene";
import PortraitCrop, { type PhotoFraming } from "./portrait-crop";


type Checkout = { expiresAt: string; token: string; key: string; orderId: string; amount: number };
type RazorpayResult = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type CheckoutOptions = {
  timeout: number;
  key: string; amount: number; currency: string; name: string; order_id: string;
  handler: (result: RazorpayResult) => void;
  modal: { ondismiss: () => void };
  theme: { color: string };
};
declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => { open: () => void };
  }
}
const legacySessionKey = "giftly.checkout";

async function checkoutRequest(url: string, init?: RequestInit) {
  const response = await fetch(url, init);
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error ?? "Couldn’t reach checkout. Please try again.");
  return data;
}

export default function Composer({ category }: { category: Category }) {
  const sessionKey = `${legacySessionKey}.${category}`;
  const template = templates[category];
  const isPortrait = template.scene === "portrait";
  const [agreed, setAgreed] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [checkout, setCheckout] = useState<Checkout>();
  const [giftPath, setGiftPath] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const previewDialog = useRef<HTMLDialogElement>(null);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [originalPhoto, setOriginalPhoto] = useState<File>();
  const [framing, setFraming] = useState<PhotoFraming>();
  const [pendingCrop, setPendingCrop] = useState<File>();
  const primaryInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPhotoUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  useEffect(() => {
    const previousKey = category === "her-photo" ? `${legacySessionKey}.${legacyPhoto}` : legacySessionKey;
    const token = sessionStorage.getItem(sessionKey) ?? sessionStorage.getItem(previousKey) ?? sessionStorage.getItem(legacySessionKey);
    if (!token) return;
    let active = true;
    void checkoutRequest(`/api/checkout/${token}`).then((result) => {
      if (!active || result.category !== category) return;
      sessionStorage.setItem(sessionKey, token);
      for (const key of [previousKey, legacySessionKey]) {
        if (sessionStorage.getItem(key) === token) sessionStorage.removeItem(key);
      }
      if (result.restart) {
        sessionStorage.removeItem(sessionKey);
        setError("This earlier checkout can’t be resumed. If you already paid, check payment help before trying again.");
      } else if (result.path) setGiftPath(result.path);
      else setCheckout(result);
    }).catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [category, sessionKey]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (!selected) return;
    if (!/^image\/(jpeg|png|webp)$/.test(selected.type) || !selected.size) {
      setError("Choose a JPG, PNG, or WebP photo.");
      return;
    }
    setError("");
    setPendingCrop(selected);
  }

  function savePhoto(photo: File, nextFraming?: PhotoFraming) {
    setOriginalPhoto(pendingCrop);
    setFraming(nextFraming);
    setFiles([photo]);
    setPendingCrop(undefined);
  }

  async function confirmPayment(order: Checkout, result: RazorpayResult) {
    setBusy(true);
    setError("");
    setStatus("Verifying your payment…");
    try {
      const target = `/api/checkout/${order.token}`;
      let confirmed = await checkoutRequest(target, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(result),
      });
      for (let attempt = 0; !confirmed.path && attempt < 7; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 1800));
        confirmed = await checkoutRequest(target);
      }
      if (confirmed.path) setGiftPath(confirmed.path);
      else setError("Payment confirmation is pending. Check the status again before retrying payment.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment confirmation is pending.");
    } finally {
      setStatus("");
      setBusy(false);
    }
  }

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!checkout && !message.trim()) { setError("Write a message first."); return; }
    if (!agreed || busy) return;
    if (!checkout && !files.length) {
      setError("Add a photo first.");
      return;
    }
    if (!window.Razorpay) {
      setError("Checkout hasn’t loaded. Check your connection and try again.");
      return;
    }
    setBusy(true);
    setStatus("Preparing checkout…");

    try {
      let order = checkout;
      if (!order) {
        const form = new FormData();
        form.set("category", category);
        form.set("termsAccepted", termsVersion);
        form.set("name", name.trim());
        form.set("message", message.trim());
        for (const file of await Promise.all(files.map((photo) =>
          imageCompression(photo, { maxSizeMB: 0.33, maxWidthOrHeight: 1600, useWebWorker: true })))) {
          if (file.size > maxPhotoBytes) throw new Error("A photo is too large. Choose a smaller image.");
          form.append("photos", file);
        }
        const prepared: Checkout = await checkoutRequest("/api/gifts", { method: "POST", body: form });
        sessionStorage.setItem(sessionKey, prepared.token);
        setCheckout(prepared);
        order = prepared;
      }
      if (order.amount !== priceInPaise(category)) throw new Error("Checkout amount changed. Start a new gift.");
      const timeout = Math.floor((Date.parse(order.expiresAt) - Date.now()) / 1000);
      if (!Number.isFinite(timeout) || timeout < 1) {
        startOver();
        throw new Error("Checkout expired. If you already paid, contact support before trying again.");
      }
      const activeOrder = order;
      setStatus("");
      new window.Razorpay({
        key: activeOrder.key, amount: activeOrder.amount, currency: "INR", name: brandName,
        timeout, order_id: activeOrder.orderId, theme: { color: "#a12749" },
        handler: (result) => { void confirmPayment(activeOrder, result); },
        modal: { ondismiss: () => { setBusy(false); setStatus(""); } },
      }).open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout is temporarily unavailable.");
      setStatus("");
      setBusy(false);
    }
  }

  async function refreshCheckout() {
    if (!checkout) return;
    setError("");
    setBusy(true);
    try {
      const result = await checkoutRequest(`/api/checkout/${checkout.token}`);
      if (result.path) setGiftPath(result.path);
      else setError("Payment hasn’t been confirmed yet.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t check the payment status.");
    } finally {
      setBusy(false);
    }
  }

  function startOver() {
    sessionStorage.removeItem(sessionKey);
    setAgreed(false);
    setCheckout(undefined);
    setGiftPath("");
    setError("");
  }

  if (giftPath) {
    const url = new URL(giftPath, window.location.origin).href;
    return <section className="share-panel">
      <h2>Your gift is ready!</h2>
      <label htmlFor="share-url">Shareable link</label>
      <input id="share-url" readOnly value={url} />
      <div className="share-actions">
        <button className="button" onClick={async () => {
          try { await navigator.clipboard.writeText(url); setStatus("Link copied."); }
          catch { setStatus("Select and copy the link above."); }
        }}>Copy link</button>
        <a className="button button-outline" href={`https://wa.me/?text=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">Share on WhatsApp ↗</a>
        <a className="text-link" href={giftPath}>Open gift ↗</a>
      </div>
      <p role="status">{status}</p>
      <button className="text-button" type="button" onClick={startOver}>Create another gift</button>
    </section>;
  }

  const sample = !files.length;
  const preview = <GiftScene category={category} name={name.trim() || (sample ? template.sampleName : "You")}
    message={message.trim() || (sample ? template.sampleMessage : "A little something, just for you.")}
    photos={sample ? [template.samplePhoto] : photoUrls} />;
  const canPay = agreed && !busy && Boolean(checkout || (files.length && name.trim() && message.trim()));

  return <div className="portrait-studio">
    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
    <form className="gift-form" onSubmit={unlock}>
      {checkout ? <div className="pending-checkout"><h2>Finish your checkout</h2><p>Use your existing order to finish paying or check a payment you already made.</p></div> :
        <fieldset disabled={busy}>
          <h1 className="studio-title">{template.name}</h1>
          <p className="studio-description">{template.description}</p>
          <label htmlFor="recipient">Their name</label>
          <input id="recipient" required pattern=".*\S.*" maxLength={40} placeholder="Their name" value={name} onChange={(event) => setName(event.target.value)} />
          <label htmlFor="note">Your message</label>
          <textarea id="note" required maxLength={600} rows={3} placeholder="Write something only you could say…" value={message} onChange={(event) => setMessage(event.target.value)} />
          <p className="studio-fineprint">One photo required · JPG, PNG or WebP. Your photo stays on your device until checkout.</p>
          {!files.length ?
            <button className="button studio-pick" type="button" onClick={() => primaryInput.current?.click()}>Choose a photo ↗</button> :
            <div className="studio-main-photo">
              {photoUrls[0] && <img src={photoUrls[0]} alt="Selected photo" />}
              <div><strong>Your photo</strong><div className="studio-photo-actions">
                <button className="text-button" type="button" onClick={() => setPendingCrop(originalPhoto)}>Reframe</button>
                <button className="text-button" type="button" onClick={() => primaryInput.current?.click()}>Replace photo</button>
                <button className="text-button" type="button" onClick={() => {
                  setFiles([]);
                  setOriginalPhoto(undefined);
                  setFraming(undefined);
                }}>Remove</button>
              </div></div>
            </div>}
          <input className="studio-file" ref={primaryInput} type="file" aria-label="Choose a photo" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} />
        </fieldset>}
      <div className="consent-row">
        <input id="agree" type="checkbox" checked={agreed} required disabled={busy}
          onChange={event => setAgreed(event.target.checked)} />
        <label htmlFor="agree">I agree to the <a href="/terms" target="_blank" rel="noopener noreferrer">Terms and Conditions</a></label>
      </div>
      <button type="submit" className="button unlock" disabled={!canPay} aria-busy={busy}>
        {busy ? status || "Please wait…" : `Pay ₹${template.price}`}
      </button>
      {checkout && <div className="checkout-actions">
        <button type="button" className="text-button" disabled={busy} onClick={() => void refreshCheckout()}>Check payment status</button>
        <button type="button" className="text-button" disabled={busy} onClick={startOver}>Start a new gift</button>
      </div>}
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
    {pendingCrop && <PortraitCrop file={pendingCrop}
      initialFraming={pendingCrop === originalPhoto ? framing : undefined}
      onCancel={() => setPendingCrop(undefined)}
      portrait={isPortrait} onKeepOriginal={() => savePhoto(pendingCrop)}
      onSave={savePhoto} />}
    <aside className="preview-panel" aria-label="Gift preview">
      <div className="preview-toolbar">
        <h2>{sample ? "Sample preview" : "Live preview"}</h2>
        <button className="text-button" type="button" onClick={() => {
          previewDialog.current?.showModal();
          setShowFullPreview(true);
        }}>Full-screen preview ↗</button>
      </div>
      {!showFullPreview && preview}
      <dialog ref={previewDialog} className="preview-dialog" aria-label="Full-screen gift preview" onClose={() => setShowFullPreview(false)}>
        <div className="preview-dialog-toolbar">
          <button type="button" autoFocus onClick={() => previewDialog.current?.close()}>Close preview <span aria-hidden="true">×</span></button>
        </div>
        {showFullPreview && preview}
      </dialog>
    </aside>
  </div>;
}
