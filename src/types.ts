export interface WishParams {
  name: string;
  animationIndex: number;
  messageIndex: number;
  lang: string;
}

export interface AnimationDef {
  id: string;
  name: string;
  icon: string;
  theme: 'gold' | 'neon' | 'ice';
  ownYear?: boolean;
  ownName?: boolean;
  textTop?: boolean;
}

export interface MessageDef {
  lang: string;
  dir?: 'rtl' | 'ltr';
  cls?: string;
  wish: string;
  hny: string;
  text: string;
  gate: string;
  open: string;
  share: string;
}

export interface Localization {
  name: string;
  dir?: 'rtl' | 'ltr';
  h1: string;
  h1b: string;
  sub: string;
  cd: string;
  units: string[];
  done: string;
  make: string;
  s1: string;
  ph: string;
  err: string;
  s2: string;
  s3: string;
  go: string;
  live: string;
  ready: string;
  rt: string;
  rs: string;
  wa: string;
  more: string;
  copy: string;
  tip: string;
  again: string;
  own: string;
  owns: string;
  another: string;
  anothers: string;
  barwa: string;
  barmake: string;
  gift: string;
  how: string;
  h: [string, string][];
  copied: string;
  tag: string;
}
