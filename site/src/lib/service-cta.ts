// Tekster til «Bestil …»-knapper på ydelsessider. Deles af ServicePage og ServiceOffers.
import type { Pkg } from './packages';

export const isTilvalg = (p: Pkg) => (p.unit ?? '').includes('tilvalg');
export const bestilHead = (p: Pkg, labels: Record<string, string> = {}) => `Bestil ${labels[p.slug] ?? p.b}${isTilvalg(p) ? ' som tilvalg' : ''}`;
export const bestilTail = (p: Pkg) => `, ${p.p} kr. ekskl. moms`;
export const bestilAria = (p: Pkg, labels: Record<string, string> = {}) => `${bestilHead(p, labels)}${bestilTail(p)}`;
export const bestilHref = (p: Pkg) => `/kontakt/?pakke=${p.slug}`;
