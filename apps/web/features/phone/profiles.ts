import { pic } from "./data";

/**
 * What the full profile adds for the people in the phone club (ARPIT, 2026-12-21): two photos of
 * their own (fresh, used nowhere else; public/phone/photos/README.md), languages and what two
 * other Vibers said after a plan.
 */
export type PhoneExtras = { photos: string[]; speaks: string[]; vouches: { from: string; text: string; plan: string }[] };

const strip = (id: string) => [pic(`strip-${id}-1`), pic(`strip-${id}-2`)];

export const phoneExtras: Record<string, PhoneExtras> = {
  tara: { photos: strip("tara"), speaks: ["Hindi", "Marathi", "English"], vouches: [{ from: "nikhil", text: "Got us up the hill before sunrise. Annoying, correct.", plan: "Sunrise at the cliff" }, { from: "aisha", text: "Found the café with the good chai. Shared it. Legend.", plan: "Café crawl" }] },
  rohan: { photos: strip("rohan"), speaks: ["Hindi", "English"], vouches: [{ from: "omar", text: "Brought marshmallows for eleven people. We were six.", plan: "Bonfire on the beach" }, { from: "tara", text: "Carried my bag up the last bit. Didn't make it a story.", plan: "Kasol trail" }] },
  jas: { photos: strip("jas"), speaks: ["Punjabi", "Hindi", "English"], vouches: [{ from: "zara", text: "The shack was real. The guy was real. Great night.", plan: "Night market" }, { from: "dev", text: "Knew the band. The band knew him. Front row.", plan: "Live music at the shack" }] },
  nikhil: { photos: strip("nikhil"), speaks: ["Kannada", "English"], vouches: [{ from: "sana", text: "Swam at 6. Made it look easy. It was not.", plan: "Early swim" }, { from: "arjun", text: "On time, every time. Slightly smug about it.", plan: "Sunrise at the cliff" }] },
  aisha: { photos: strip("aisha"), speaks: ["Urdu", "Hindi", "English"], vouches: [{ from: "leela", text: "Lent me a book and didn't ask for it back. Yet.", plan: "Café crawl" }, { from: "tara", text: "Picks the café. Never wrong.", plan: "Slow morning" }] },
  kabir: { photos: strip("kabir"), speaks: ["Hindi", "English"], vouches: [{ from: "ira", text: "Took the only photo of me I like.", plan: "Photowalk" }, { from: "rohan", text: "Did carry the camera. Also ate the snacks.", plan: "Photowalk" }] },
  sana: { photos: strip("sana"), speaks: ["Hindi", "Gujarati", "English"], vouches: [{ from: "nikhil", text: "Yoga at 7 was real. So was the chaos at 9.", plan: "Beach yoga" }, { from: "zara", text: "Calm in a crowd. Rare.", plan: "Sunset swim" }] },
  dev: { photos: strip("dev"), speaks: ["Hindi", "English"], vouches: [{ from: "jas", text: "Fed six of us for less than a cab ride.", plan: "Street food walk" }, { from: "omar", text: "Knows which stall. Knows which day.", plan: "Night market" }] },
  ira: { photos: strip("ira"), speaks: ["Bengali", "Hindi", "English"], vouches: [{ from: "aisha", text: "Judged my playlist. Fixed it, honestly.", plan: "Sunset on the rocks" }, { from: "kabir", text: "Quiet, sharp, very good company.", plan: "Photowalk" }] },
  zara: { photos: strip("zara"), speaks: ["Telugu", "Urdu", "English"], vouches: [{ from: "jas", text: "Won the biryani debate. We all lost.", plan: "Food walk" }, { from: "sana", text: "First in the sea, last out.", plan: "Sunset swim" }] },
  arjun: { photos: strip("arjun"), speaks: ["Tamil", "English"], vouches: [{ from: "rohan", text: "Drove eight hours. Never once picked the music.", plan: "Road to Spiti" }, { from: "leela", text: "Safe driver, good stops.", plan: "Day trip" }] },
  leela: { photos: strip("leela"), speaks: ["Hindi", "Rajasthani", "English"], vouches: [{ from: "ira", text: "Drew all of us. We look better on paper.", plan: "Sketch and chai" }, { from: "aisha", text: "Gentle company, great eye.", plan: "Café crawl" }] },
  omar: { photos: strip("omar"), speaks: ["Hindi", "Urdu", "English"], vouches: [{ from: "dev", text: "Knew a guy. The guy was him. Bonfire sorted.", plan: "Bonfire on the beach" }, { from: "nikhil", text: "Looked after the group all night.", plan: "Night swim" }] },
};
