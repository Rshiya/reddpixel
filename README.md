# ReddPixel | Adaptive 3D portfolio

A React and TypeScript portfolio that pairs a WebGL scene with a separate HTML interface. The first rendering decision happens before the canvas mounts.

## Follow the loading sequence

1. [App.tsx](src/App.tsx) reads the GPU tier and viewport width. Mobile devices, screens narrower than 768 CSS pixels and GPUs in tiers 0–1 take the lighter path.
2. [The experience store](src/stores/useExperience.ts) shares that hardware profile with the scene.
3. [Experience.tsx](src/world/Experience.tsx) disables canvas antialiasing and shadows on the lighter path and fixes the pixel ratio at 1.5. The other path allows a ratio up to 2.

## Compare the two paths

Load the page in a desktop browser and reload it with mobile emulation enabled. Resizing an already loaded tab alone may leave the original profile in place.

[Portfolio website](https://reddpixel.com) · [Studio version](https://github.com/R3dPixelStudio/reddpixel) · [JavaScript motion study](https://github.com/rshiyamdg-baw/redpixel)

## Run locally

With Node.js and npm installed, run these commands from the repository root.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` for a production bundle.
