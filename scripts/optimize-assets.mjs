import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import sharp from 'sharp';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const BACKUP_DIR = path.join(ROOT, '_asset-backups');

function getFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...getFiles(full, exts));
    } else if (exts.includes(path.extname(entry.name).toLowerCase())) {
      results.push(full);
    }
  }
  return results;
}

function getDirSizeMB(dir) {
  if (!fs.existsSync(dir)) return 0;
  let bytes = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    bytes += entry.isDirectory() ? getDirSizeMB(full) * 1024 * 1024 : fs.statSync(full).size;
  }
  return bytes / (1024 * 1024);
}

// 1. One-time backup outside public/ so originals are never lost
if (!fs.existsSync(BACKUP_DIR)) {
  console.log('Backing up original assets to _asset-backups/...');
  for (const folder of ['models', 'textures', 'wallpaper']) {
    const src = path.join(PUBLIC_DIR, folder);
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(BACKUP_DIR, folder), { recursive: true });
    }
  }
} else {
  console.log('_asset-backups/ already exists — skipping backup.');
}

const beforeMB = getDirSizeMB(PUBLIC_DIR);

// 2. Optimize 3D models (Meshopt + WebP + simplify + pack .gltf -> .glb)
const modelsDir = path.join(PUBLIC_DIR, 'models');
const modelFiles = getFiles(modelsDir, ['.glb', '.gltf']);

for (const file of modelFiles) {
  const dir = path.dirname(file);
  const ext = path.extname(file).toLowerCase();
  const base = path.basename(file, ext);
  const outGlb = path.join(dir, `${base}.glb`);
  const tmpGlb = path.join(dir, `${base}.__opt__.glb`);

  // Keep node hierarchy intact for animated/rigged props (hinged laptop lid, clock hands)
  const preserveHierarchy = /laptop|clock/i.test(file);
  const hierarchyFlags = preserveHierarchy ? '--flatten false --join false' : '';

  // Cap embedded texture resolution by visual importance
  const texSize = /pen|whale|frame|clock|plant/i.test(file) ? 512 : 1024;

  const cmd = [
    'npx gltf-transform optimize',
    `"${file}"`,
    `"${tmpGlb}"`,
    '--compress meshopt',
    '--texture-compress webp',
    `--texture-size ${texSize}`,
    '--simplify-error 0.001',
    hierarchyFlags,
  ]
    .filter(Boolean)
    .join(' ');

  console.log(`\nOptimizing ${path.relative(ROOT, file)} (max tex: ${texSize}px${preserveHierarchy ? ', preserve hierarchy' : ''})...`);
  execSync(cmd, { stdio: 'inherit' });

  fs.renameSync(tmpGlb, outGlb);

  // If converted from loose .gltf, clean up obsolete .gltf, .bin, and unpacked model textures
  if (ext === '.gltf') {
    fs.rmSync(file, { force: true });
    if (dir !== modelsDir) {
      for (const leftover of getFiles(dir, ['.bin', '.jpg', '.jpeg', '.png'])) {
        fs.rmSync(leftover, { force: true });
      }
      const texSub = path.join(dir, 'textures');
      if (fs.existsSync(texSub) && fs.readdirSync(texSub).length === 0) {
        fs.rmdirSync(texSub);
      }
    }
  }
}

// 3. Convert loose textures & wallpapers to WebP
const imageTargets = [
  ...getFiles(path.join(PUBLIC_DIR, 'textures'), ['.png', '.jpg', '.jpeg']),
  ...getFiles(path.join(PUBLIC_DIR, 'wallpaper'), ['.png', '.jpg', '.jpeg']),
];

for (const imgPath of imageTargets) {
  const outPath = imgPath.replace(/\.(png|jpe?g)$/i, '.webp');
  const isBackdrop = /wallpaper|panorama|city|sky|window/i.test(imgPath);
  const isNormal = /nor_gl|normal/i.test(imgPath);
  const isSmallProp = /porcelain|mug/i.test(imgPath);

  const maxDim = isBackdrop ? 1920 : isSmallProp ? 512 : 1024;
  const quality = isNormal ? 90 : 82;

  const meta = await sharp(imgPath).metadata();
  let pipeline = sharp(imgPath);

  if ((meta.width && meta.width > maxDim) || (meta.height && meta.height > maxDim)) {
    pipeline = pipeline.resize({ width: maxDim, height: maxDim, fit: 'inside', withoutEnlargement: true });
  }

  await pipeline.webp({ quality, effort: 5 }).toFile(outPath);
  fs.rmSync(imgPath, { force: true });
  console.log(`Converted ${path.relative(ROOT, outPath)} (max ${maxDim}px, q=${quality})`);
}

const afterMB = getDirSizeMB(PUBLIC_DIR);
console.log(`\nDone! public/ reduced from ${beforeMB.toFixed(2)} MB -> ${afterMB.toFixed(2)} MB`);