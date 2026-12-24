/** The ways /preview/blocks tries (plain data, so server pages can list them) */
export const WAYS = {
  row: { name: "A second row", line: "A smaller row of block tabs under the chapter tabs. One block at a time, Next at the end." },
  swipe: { name: "Swipe between blocks", line: "Blocks sit side by side like pages. Swipe sideways or tap a name; dots show where you are." },
  menu: { name: "Block menu", line: "The block's name sits under the chapter tabs; tap it for a list of the chapter's blocks. Back and Next at the end." },
  jump: { name: "One page, jump row", line: "Every block stays on one long page; a row of names follows you, lights the block you're in, and jumps on tap." },
} as const;
export type Way = keyof typeof WAYS;
