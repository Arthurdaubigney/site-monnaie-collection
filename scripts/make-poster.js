#!/usr/bin/env node
/** Génère l'image de remplacement (poster) du hero : nuit profonde, reflets dorés. Usage : node scripts/make-poster.js */
const sharp = require('sharp');
const path = require('path');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#040a18"/><stop offset=".55" stop-color="#0a1a38"/><stop offset="1" stop-color="#050d20"/></linearGradient>
    <radialGradient id="gold" cx=".78" cy=".3" r=".5"><stop offset="0" stop-color="#e6c27a" stop-opacity=".55"/><stop offset=".5" stop-color="#b8862e" stop-opacity=".18"/><stop offset="1" stop-color="#b8862e" stop-opacity="0"/></radialGradient>
    <radialGradient id="blue" cx=".15" cy=".85" r=".55"><stop offset="0" stop-color="#2f62dc" stop-opacity=".5"/><stop offset="1" stop-color="#2f62dc" stop-opacity="0"/></radialGradient>
    <radialGradient id="coin" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f6e3b0" stop-opacity=".22"/><stop offset=".6" stop-color="#e6c27a" stop-opacity=".08"/><stop offset="1" stop-color="#e6c27a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#bg)"/>
  <rect width="1920" height="1080" fill="url(#blue)"/>
  <rect width="1920" height="1080" fill="url(#gold)"/>
  <g fill="none" stroke="#f3dfae" stroke-opacity=".16">
    <circle cx="1480" cy="360" r="300"/><circle cx="1480" cy="360" r="262" stroke-opacity=".1"/><circle cx="1480" cy="360" r="170" stroke-opacity=".08"/>
    <circle cx="1480" cy="360" r="300" fill="url(#coin)" stroke="none"/>
  </g>
</svg>`;
sharp(Buffer.from(svg)).webp({ quality: 72 }).toFile(path.join(__dirname, '../public/hero/poster.webp')).then((i) => console.log('poster.webp', i.size, 'octets'));
