export type Member = { id: string; nick: string; role: string; sv: string };
export type Place = { id: string; n: string; c: string; lng: number; lat: number; m: string };
export type Item = { time: string; title: string; p: string; note: string };
export type Day = { title: string; items: Item[] };
export type Flight = {
  k: string; a: string; an: string; b: string; bn: string;
  air: string; no: string; dep: string; arr: string; ref: string; bag: string;
};
export type Survey = {
  n: string; w: string; top: string; t2: string;
  sc: Record<string, number>;
  info: string[][];
};
export type Weather = {
  temp?: number | string; sky?: string; hi?: number | string; lo?: number | string;
  rain?: string; wind?: string; hum?: string; at?: string; src?: string; note?: string;
};
export type Trip = {
  v: number;
  weather: Weather;
  brand: string; kicker: string; title: string; intro: string;
  start: string; end: string;
  members: Member[];
  days: Day[];
  places: Place[];
  flights: Flight[];
  homes: Record<string, { from?: string; how?: string }>;
  meet: string;
  stay: { name: string; addr: string; cin: string; cout: string; room: string; ref: string };
  car: { co: string; model: string; pick: string; ret: string; ins: string; ref: string };
  food: { when: string; name: string; memo: string; state: string }[];
  budget: { k: string; plan: number; spent: number }[];
  survey: Survey[];
  /** 적용된 데이터 보충 id (lib/patches.ts) */
  applied?: string[];
};

export type Role = "family" | "editor";

export type Reply = { id: string; post: string; who: string; text: string; at: number };
export type Post = {
  id: string; who: string; day: number; place: string; pid: string;
  rate: number; text: string; photos: string[]; at: number;
  replies: Reply[];
};
