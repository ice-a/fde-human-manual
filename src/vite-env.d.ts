/// <reference types="vite/client" />
declare module 'virtual:entries-*' {
  const entries: import('./data/search').SearchEntry[]
  export default entries
}
