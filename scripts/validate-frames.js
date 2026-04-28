#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const FRAMES_DIR = path.join(__dirname, '..', 'public', 'frames');
const TOTAL_FRAMES = 192;

function validateFrames() {
  const missing = [];

  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    const filename = `${i.toString().padStart(5, '0')}.png`;
    const filepath = path.join(FRAMES_DIR, filename);

    if (!fs.existsSync(filepath)) {
      missing.push(filename);
    }
  }

  if (missing.length === 0) {
    console.log(`\u2705 All ${TOTAL_FRAMES} frames are present in ${FRAMES_DIR}`);
    process.exit(0);
  } else {
    console.error(`\u274c Missing ${missing.length} frame(s):`);
    missing.forEach((f) => console.error(`   - ${f}`));
    process.exit(1);
  }
}

validateFrames();

