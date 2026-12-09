"use client";

/** the club's promise in three numbered points, after Vibers Connect's "A stay that already feels like yours" */
const POINTS = [
  { n: "01", title: "Verified Vibers", line: "Real people, checked. No ghosts, no bots, no weird vibes." },
  { n: "02", title: "Venues with soul", line: "Events only happen at Vibers Connect verified places, with staff who show up." },
  { n: "03", title: "Plans over profiles", line: "Skip the endless scrolling. Say yes to a sunset, meet people there." },
];

export function Promise() {
  return (
    <section aria-labelledby="promise-title" className="mt-16 border-t-2 border-ink pt-8">
      <p className="kicker">The Vibers Club promise</p>
      <h2 id="promise-title" className="mt-2 font-display text-[1.9rem] leading-[1] font-bold tracking-[-0.03em] md:text-[2.6rem]">
        A trip that already feels like yours.
      </h2>
      <ol className="m-0 mt-8 grid list-none gap-8 p-0 md:grid-cols-3">
        {POINTS.map((p) => (
          <li key={p.n} className="border-t border-ink pt-4">
            <span className="font-display text-[2.4rem] leading-none font-bold text-accent" aria-hidden="true">
              {p.n}
            </span>
            <h3 className="mt-3 font-display text-[1.25rem] leading-tight font-bold tracking-[-0.02em]">{p.title}</h3>
            <p className="mt-2 text-sm text-ink2">{p.line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
