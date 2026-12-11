import * as THREE from "three";
// Shared mutable scene state (scrubbed by GSAP, read every frame by the 3D rig).
export const S = { disperse: 0, burst: 0, active: "", hue: "#00D9FF", open: (_id: string) => {} };
export const BG = new THREE.Color("#ECE7DE"), FG = new THREE.Color("#0A0A0A");
