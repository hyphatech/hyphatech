export type Run = [string, string | null, string | null, boolean];
export type Frame = { cols: number; rows: number; lines: Run[][] };
export type Lines = Run[][];

/* Garoa's greys as Hypha's warm night; role colours stay as HAF draws
   them, and the terminal's own ground is dropped. */
const warm: Record<string, string> = {
  "#151719": "#15120e",
  "#1c1e20": "#1a150f",
  "#26282a": "#262019",
  "#313436": "#322b22",
  "#414346": "#3d362c",
  "#c7cdd6": "#d9d3c9",
  "#dae1ea": "#f2f0ec",
  "#8d949f": "#948c83",
  "#767d88": "#7b7369",
};
const tone = (c: string | null) => (c ? (warm[c] ?? c) : null);
export const toned = (lines: Lines): Lines =>
  lines.map((line) => line.map(([text, fg, bg, bold]) => [text, tone(fg), bg === "#1c1e20" ? null : tone(bg), bold]));

/* Box strokes and blocks are drawn so they join cell to cell; glyphs HAF
   Mono lacks are held to one cell so a fallback face never shifts a row. */
const split = /(─+|━+|[╸│┃╭╮╰╯├┤┼█▀▄▌▐▁▂▃▅▆▇⏸⏵⏺✎⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏•])/u;
const tall = /^[┃█▀▄▌▐]$/;
const blocks = "█▀▄▌▐";
/* A sparkline's eighths, ▁ to ▇, each filled from the cell's foot. */
const eighths = "▁▂▃▄▅▆▇";
const lacking = /^[⏸⏵⏺✎⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏]$/u;
const turn = /^[⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏]$/u;
const strokes: Record<string, string> = { "│": "v", "╭": "tl", "╮": "tr", "╰": "bl", "╯": "br", "├": "l", "┤": "r", "┼": "x" };

const escape = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const cell = (part: string) => {
  if (part[0] === "─") return `<span class="bx bx-h" style="width:${part.length}ch"></span>`;
  /* The heavy stroke of a meter, which HAF Mono lacks, and its half end. */
  if (part[0] === "━") return `<span class="bx bx-h bx-heavy" style="width:${part.length}ch"></span>`;
  if (part === "╸") return `<span class="bx bx-hl bx-heavy"></span>`;
  if (strokes[part]) return `<span class="bx bx-${strokes[part]}"></span>`;
  if (part.length === 1 && eighths.includes(part) && part !== "▄") return `<span class="glyph-block glyph-eighth" style="--fill:${(eighths.indexOf(part) + 1) * 12.5}%"></span>`;
  if (part.length === 1 && blocks.includes(part)) return `<span class="glyph-block glyph-block-${blocks.indexOf(part)}"></span>`;
  if (part === "•") return `<span class="dot">•</span>`;
  const kinds = [tall.test(part) && "tall", lacking.test(part) && "cell", turn.test(part) && "spin"].filter(Boolean);
  return kinds.length ? `<span class="${kinds.join(" ")}">${part}</span>` : escape(part);
};

export const frameHtml = (lines: Lines) =>
  lines
    .map(
      (line) =>
        `<p>${line
          .map(([text, fg, bg, bold]) => {
            const style = `${fg ? `color:${fg};` : ""}${bg ? `background:${bg};` : ""}`;
            const parts = text.split(split).filter((p) => p !== "").map(cell).join("");
            return `<span${style ? ` style="${style}"` : ""}${bold ? ` class="b"` : ""}>${parts}</span>`;
          })
          .join("")}</p>`,
    )
    .join("");

let screens: Promise<Record<string, Lines>> | undefined;
export const loadScreens = () =>
  (screens ??= fetch("/haf/screens.json").then((r) => {
    if (!r.ok) throw new Error(`HAF's screens: ${r.status}`);
    return r.json();
  }));
