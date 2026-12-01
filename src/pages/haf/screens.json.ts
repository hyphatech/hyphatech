/* Every frame the Factory's page plays, once, for the hero's demo and the
   six steps alike: the page itself holds only each screen's first. */

import { frame, heroChapters, runSteps } from "../../content/screens";
import { toned } from "../../lib/screen";

export const GET = () => {
  const names = new Set([...heroChapters.flatMap((c) => c.frames), ...Object.values(runSteps).flat()].map(([name]) => name));
  const screens = Object.fromEntries([...names].map((name) => [name, toned(frame(name).lines)]));
  return new Response(JSON.stringify(screens), { headers: { "Content-Type": "application/json" } });
};
