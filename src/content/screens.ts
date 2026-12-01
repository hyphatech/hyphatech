/* HAF's screens as the site plays them: each a frame HAF wrote cell by
   cell (haf-screens/, and its README), and the run cut into the parts
   the page shows, the hero's demo whole and each of the six steps alone. */

import type { Frame } from "../lib/screen";
const files = import.meta.glob<{ default: Frame }>("./haf-screens/*.json", { eager: true });
export const frame = (name: string) => files[`./haf-screens/${name}.json`]!.default;

/* Frames named by a prefix, in order, each shown for `d` seconds. */
const named = (prefix: string, d: number) =>
  Object.keys(files)
    .map((f) => f.match(new RegExp(`${prefix}-(\\d+)\\.json$`))?.[1])
    .filter((n): n is string => n !== undefined)
    .sort()
    .map((n) => [`${prefix}-${n}`, d] as [string, number]);

/* A run of frames shown one after another, each for `d` seconds, the
   last held for `hold`. */
const run = (prefix: string, d: number, hold: number) => {
  const all = named(prefix, d);
  return all.map(([n, x], k) => [n, k === all.length - 1 ? hold : x] as [string, number]);
};

/* The run, a part for each step, every frame HAF's own: the questions
   that settle the request, the PRD read to sign, the application's parts
   scaffolded before a model is called, a stage composed round by round,
   each requirement with the scenarios that proved it, and the release
   tried in the Workbench. Mapping draws no screen of its own, and the page
   shows it as a figure (MappingFigure). */
export const runSteps = {
  intent: [
    ["think-0-0", 1.4],
    ["think-0-1", 1.6],
    ["question-0", 2.6],
    ["think-1-0", 1.2],
    ["think-1-1", 1.4],
    ["question-1", 2.4],
    ["think-2-0", 1.2],
    ["think-2-1", 1.4],
    ["question-2", 2.4],
    ["think-3-0", 1.2],
    ["think-3-1", 1.4],
    ["question-3", 1.8],
    ["own-words", 1],
    ["own-words-typed-0", 0.6],
    ["own-words-typed-1", 0.7],
    ["own-words-typed-2", 1.6],
    ["think-4-0", 1.2],
    ["think-4-1", 1.4],
    ["question-4", 2.4],
    ["think-5-0", 1.2],
    ["think-5-1", 1.4],
    ["question-5", 2.4],
    ["decided", 2.2],
  ] as [string, number][],
  prd: [
    ["signing", 3.5],
    ["signing-read", 3],
    ["signing-read-2", 3],
  ] as [string, number][],
  scaffold: run("scaffold", 1.1, 3),
  composition: run("compose", 0.6, 3),
  validation: run("proof", 2.5, 3),
  release: [
    ["done", 4],
    ["workbench", 2],
    ["workbench-1", 5],
  ] as [string, number][],
};

/* The hero's demo: the whole run, from the projects to the Workbench. */
export const heroChapters: { title: string; frames: [string, number][] }[] = [
  { title: "Projects", frames: [["projects", 2], ["projects-1", 1.2], ["projects-2", 1.4], ["project", 3]] },
  { title: "Intent", frames: runSteps.intent },
  { title: "Sign", frames: runSteps.prd },
  { title: "Build", frames: run("build", 0.45, 2) },
  { title: "Release", frames: [["done", 4], ...runSteps.validation.slice(0, 3)] },
  { title: "Workbench", frames: runSteps.release.slice(1) },
];
