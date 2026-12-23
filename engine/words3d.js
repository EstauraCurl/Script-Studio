// Floating 3D text boxes, plaques, and callout pills are disabled to keep 3D worlds clean
// and prevent duplicate floating text over captions. Exports remain as safe no-op stubs
// for backwards compatibility with legacy imports.
import * as THREE from './lib/three.module.js';

export function makeWord3D() {
  const g = new THREE.Group();
  g.visible = false;
  return g;
}

export function makePlaque3D() {
  const g = new THREE.Group();
  g.visible = false;
  return g;
}

export function popWord3D(group) {
  if (group) group.visible = false;
}

export function makeTagPill3D() {
  const g = new THREE.Group();
  g.visible = false;
  return g;
}

export function popTagPill3D(group) {
  if (group) group.visible = false;
}
