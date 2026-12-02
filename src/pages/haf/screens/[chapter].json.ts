/* Each chapter's frames, one file a chapter, for the hero's demo and the
   six steps alike: the page itself holds only each chapter's first. */

import { chapterFile, chapters, frame } from "@content/screens";
import { toned } from "@lib/screen";

export const getStaticPaths = () =>
  [...new Map(chapters.map((c) => [chapterFile(c.title, c.frames), c])).entries()].map(([chapter, c]) => ({ params: { chapter }, props: { frames: c.frames } }));

export const GET = ({ props }: { props: { frames: [string, number][] } }) => {
  const screens = Object.fromEntries(props.frames.map(([name]) => [name, toned(frame(name).lines)]));
  return new Response(JSON.stringify(screens), { headers: { "Content-Type": "application/json" } });
};
