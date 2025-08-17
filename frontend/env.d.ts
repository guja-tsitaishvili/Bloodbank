/// <reference types="vite/client" />

// (optional) add any custom env keys you use:
interface ImportMetaEnv {
  readonly VITE_API_BASE?: string;
  // add more VITE_* keys here
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;  // ← you use this
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string; // add this
  // ...other keys
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
