/**
 * Sample people and plans for the phone templates at /preview/phone (ARPIT, 2026-12-20). The place is
 * Arambol, Goa, because the club is going pan-India. Nothing here reaches the demo store.
 */

// fresh photos for each place, person and plan, none reused (ARPIT, 2026-12-20); public/phone/photos/README.md
export const pic = (name: string) => `/phone/photos/${name}.webp`;

export type Viber = {
  id: string;
  name: string;
  age: number;
  from: string;
  line: string;
  likes: string[];
  tint: string;
  hosted: number;
  vouched: number;
  trips: { place: string; pic: string }[];
  cover: string;
};

export type Plan = {
  id: string;
  title: string;
  when: string;
  whenNight: string;
  where: string;
  host: string;
  approves: boolean;
  bring: string;
  going: string[];
  spots: number;
  pic: string;
};

const trips = {
  arambol: { place: "Arambol", pic: pic("place-arambol") },
  kasol: { place: "Kasol", pic: pic("place-kasol") },
  vagator: { place: "Vagator", pic: pic("place-vagator") },
  hampi: { place: "Hampi", pic: pic("place-hampi") },
  rishikesh: { place: "Rishikesh", pic: pic("place-rishikesh") },
  spiti: { place: "Spiti", pic: pic("place-spiti") },
};

/** the tints cycle through the Mela washes, so a face reads as a person, not a button */
export const vibers: Viber[] = [
  {
    id: "tara",
    name: "Tara",
    age: 27,
    from: "Pune",
    line: "Will hike for chai.",
    likes: ["Sunrise people", "Slow cafés", "Treks"],
    tint: "a",
    hosted: 4,
    vouched: 12,
    trips: [
      trips.arambol,
      trips.kasol,
      trips.vagator,
      trips.hampi,
      trips.rishikesh,
    ],
    cover: pic("cover-tara"),
  },
  {
    id: "rohan",
    name: "Rohan",
    age: 29,
    from: "Delhi",
    line: "Brings marshmallows, takes no photos.",
    likes: ["Treks", "Bonfires"],
    tint: "b",
    hosted: 2,
    vouched: 7,
    trips: [trips.kasol, trips.spiti, trips.rishikesh],
    cover: pic("cover-rohan"),
  },
  {
    id: "jas",
    name: "Jas",
    age: 25,
    from: "Chandigarh",
    line: "Knows a guy who knows a shack.",
    likes: ["Live music", "Night markets"],
    tint: "c",
    hosted: 1,
    vouched: 5,
    trips: [trips.vagator, trips.arambol],
    cover: pic("cover-jas"),
  },
  {
    id: "nikhil",
    name: "Nikhil",
    age: 31,
    from: "Bengaluru",
    line: "Up before the sun, asleep before the party.",
    likes: ["Early swims", "Sunrises"],
    tint: "d",
    hosted: 6,
    vouched: 15,
    trips: [trips.arambol, trips.hampi, trips.spiti, trips.kasol],
    cover: pic("cover-nikhil"),
  },
  {
    id: "aisha",
    name: "Aisha",
    age: 26,
    from: "Mumbai",
    line: "Here for the cafés, staying for the people.",
    likes: ["Slow cafés", "Books"],
    tint: "a",
    hosted: 0,
    vouched: 3,
    trips: [trips.hampi, trips.arambol],
    cover: pic("cover-aisha"),
  },
  {
    id: "kabir",
    name: "Kabir",
    age: 28,
    from: "Jaipur",
    line: "Will carry your camera if you carry the snacks.",
    likes: ["Photowalks"],
    tint: "b",
    hosted: 3,
    vouched: 9,
    trips: [trips.spiti, trips.rishikesh, trips.vagator],
    cover: pic("cover-kabir"),
  },
  {
    id: "sana",
    name: "Sana",
    age: 30,
    from: "Kochi",
    line: "Yoga at 7, chaos at 9.",
    likes: ["Yoga", "Beaches"],
    tint: "c",
    hosted: 2,
    vouched: 8,
    trips: [trips.arambol, trips.rishikesh],
    cover: pic("cover-sana"),
  },
  {
    id: "dev",
    name: "Dev",
    age: 24,
    from: "Indore",
    line: "Tour guide for street food only.",
    likes: ["Night markets", "Food"],
    tint: "d",
    hosted: 1,
    vouched: 4,
    trips: [trips.vagator, trips.hampi],
    cover: pic("cover-dev"),
  },
  {
    id: "ira",
    name: "Ira",
    age: 27,
    from: "Kolkata",
    line: "Reads on the beach, judges your playlist.",
    likes: ["Books", "Sunsets"],
    tint: "a",
    hosted: 0,
    vouched: 6,
    trips: [trips.arambol, trips.kasol],
    cover: pic("cover-ira"),
  },
  // more people on your dates (ARPIT, 2026-12-21)
  {
    id: "zara",
    name: "Zara",
    age: 25,
    from: "Hyderabad",
    line: "Here for the sea, staying for the biryani debate.",
    likes: ["Beaches", "Food walks"],
    tint: "b",
    hosted: 1,
    vouched: 4,
    trips: [trips.arambol, trips.hampi],
    cover: pic("cover-zara"),
  },
  {
    id: "arjun",
    name: "Arjun",
    age: 30,
    from: "Chennai",
    line: "Will drive. Won't pick the music.",
    likes: ["Road trips", "Sunrises"],
    tint: "c",
    hosted: 3,
    vouched: 9,
    trips: [trips.spiti, trips.vagator],
    cover: pic("cover-arjun"),
  },
  {
    id: "leela",
    name: "Leela",
    age: 28,
    from: "Jaipur",
    line: "Sketchbook in one hand, chai in the other.",
    likes: ["Art", "Slow cafés"],
    tint: "a",
    hosted: 0,
    vouched: 5,
    trips: [trips.rishikesh, trips.arambol],
    cover: pic("cover-leela"),
  },
  {
    id: "omar",
    name: "Omar",
    age: 31,
    from: "Bhopal",
    line: "Knows a guy for everything. The guy is usually me.",
    likes: ["Swims", "Bonfires"],
    tint: "b",
    hosted: 5,
    vouched: 11,
    trips: [trips.vagator, trips.kasol],
    cover: pic("cover-omar"),
  },
];

export const me: Viber = {
  id: "me",
  name: "Meher",
  age: 26,
  from: "Lucknow",
  line: "First solo trip. Be nice.",
  likes: ["Sunsets", "Thalis", "Long walks"],
  tint: "b",
  hosted: 0,
  vouched: 2,
  trips: [trips.rishikesh, trips.kasol],
  cover: pic("cover-me"),
};

export const plans: Plan[] = [
  {
    id: "bonfire",
    title: "Bonfire. No playlist debates.",
    when: "Tonight, 8 PM",
    whenNight: "8 PM",
    where: "Behind Lazy Dog café",
    host: "tara",
    approves: true,
    bring: "a story, not a speaker. Marshmallows are on Rohan.",
    going: ["rohan", "jas", "nikhil", "aisha"],
    spots: 2,
    pic: pic("plan-bonfire"),
  },
  {
    id: "sunrise",
    title: "Sunrise or bust",
    when: "Sat, 5:40 AM",
    whenNight: "Sat, 5:40 AM",
    where: "Hampta viewpoint",
    host: "nikhil",
    approves: false,
    bring: "a torch and low expectations of sleep.",
    going: ["sana", "ira"],
    spots: 3,
    // Manali first (ARPIT, 2026-12-24): a mountain sunrise, not a beach one
    pic: pic("plan-sunrise-manali"),
  },
  {
    id: "shack",
    title: "Café set, small crowd",
    when: "Fri, 9 PM",
    whenNight: "In 40 min",
    where: "Old Manali, Drifters café",
    host: "jas",
    approves: false,
    bring: "dancing shoes and a warm layer.",
    going: ["dev", "kabir", "rohan"],
    spots: 4,
    pic: pic("plan-shack"),
  },
  {
    id: "walk",
    title: "Ridge walk, slow pace",
    when: "Sun, 7 AM",
    whenNight: "Sun, 7 AM",
    where: "Meet at Vashisht temple",
    host: "kabir",
    approves: true,
    bring: "water, and patience for photo stops.",
    going: ["aisha", "tara"],
    spots: 4,
    pic: pic("plan-walk"),
  },
  {
    id: "swim",
    title: "River walk, no heroics",
    when: "Today, 5:30 PM",
    whenNight: "Tomorrow, 5:30 PM",
    where: "Along the Beas, Old Manali bridge",
    host: "omar",
    approves: false,
    bring: "good shoes and a friend who can count heads.",
    going: ["zara", "leela"],
    spots: 3,
    pic: pic("plan-river"),
  },
  {
    id: "camp",
    title: "One night under the stars",
    when: "Sat, 6 PM",
    whenNight: "Sat, 6 PM",
    where: "Solang meadows campsite",
    host: "arjun",
    approves: true,
    bring: "a warm layer. Tents are sorted.",
    going: ["ira", "kabir"],
    spots: 5,
    pic: pic("plan-camp"),
  },
];

/** how many Vibers are in town each day of your trip, for the day scrubber */
export const week = [
  { day: "Mon", n: 9 },
  { day: "Tue", n: 14 },
  { day: "Wed", n: 11 },
  { day: "Thu", n: 6 },
  { day: "Fri", n: 17 },
  { day: "Sat", n: 21 },
  { day: "Sun", n: 8 },
];

export const replyIdeas = [
  "Window seat is mine",
  "Best thali near the beach?",
  "Sunset at the cliff later?",
];

export const byId = (id: string) => vibers.find((v) => v.id === id) ?? me;
export const initials = (name: string) => name.slice(0, 2).toUpperCase();
