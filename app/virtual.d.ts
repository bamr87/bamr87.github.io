// The modules scripts/site/vite-plugin.mjs compiles from _data/ and the Markdown collections.
declare module 'virtual:site/meta' {
  const value: import('./data/types').SiteMeta;
  export default value;
}
declare module 'virtual:site/fleet' {
  const value: import('./data/types').Fleet;
  export default value;
}
declare module 'virtual:site/roadmap' {
  const value: import('./data/types').RoadmapItem[];
  export default value;
}
declare module 'virtual:site/resume' {
  const value: import('./data/types').Resume;
  export default value;
}
declare module 'virtual:site/content' {
  const value: import('./data/types').DocSummary[];
  export default value;
}
declare module 'virtual:site/features' {
  const value: import('./data/types').Feature[];
  export default value;
}
declare module 'virtual:site/demos' {
  const value: import('./data/types').Demos;
  export default value;
}
declare module '*.module.css' {
  const classes: Record<string, string>;
  export default classes;
}
