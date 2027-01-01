import { categories, demoPath, templates } from "@/lib/catalog";
import Link from "next/link";
export const metadata = { title: "About us" };
export default function About() {
  return <>
    <p className="eyebrow">ABOUT GIFUTORI</p>
    <h1>A little more than a photo.</h1>
    <p>Sometimes a picture brings back a whole evening. The song on the way home, the last slice of cake, the joke only two of you remember. gifutori gives you a place to put that memory into words.</p>
    <h2>Find a scene for your story</h2>
    {categories.map(key => <p key={key}><Link href={demoPath(key)}>{templates[key].name}</Link> — {templates[key].description}</p>)}
    <p>Choose the scene that feels like them, add your photo and write the part only you could write.</p>
    <Link className="button" href="/#templates">Browse gifts ↗</Link>
  </>;
}
