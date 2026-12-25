'use strict'
// Run score stays uncapped by enemy health. Each doubling contributes another
// 17 damage once scoring outgrows the early, near-linear portion of the curve.
const Balance = Object.freeze({
 hp:[600,665,735,810,920,1050],
 attack:[17,19,21,24,26,29],
 rest:14,
 damage(points){return Math.floor(17*Math.log2(1+Math.max(0,points)/800))}
})
