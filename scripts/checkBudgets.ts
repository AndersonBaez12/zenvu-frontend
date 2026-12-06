import fs from 'node:fs';
import path from 'node:path';

const MAX_ASSETS_BYTES = Math.round(1.2 * 1024 * 1024); // 1.20 MB

interface DistBreakdown {
  totalBytes: number;
  jsBytes: number;
  cssBytes: number;
  otherBytes: number;
}

function getDirectorySizeBytes(dirPath: string): number {
  if (!fs.existsSync(dirPath)) {
    return 0;
  }

  let total = 0;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      total += getDirectorySizeBytes(fullPath);
    } else if (entry.isFile()) {
      total += fs.statSync(fullPath).size;
    }
  }
  return total;
}

function collectDistBreakdown(dirPath: string, acc: DistBreakdown): void {
  if (!fs.existsSync(dirPath)) {
    return;
  }

  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectDistBreakdown(fullPath, acc);
    } else if (entry.isFile()) {
      const size = fs.statSync(fullPath).size;
      acc.totalBytes += size;
      const ext = path.extname(entry.name).toLowerCase();
      if (ext === '.js' || ext === '.mjs') {
        acc.jsBytes += size;
      } else if (ext === '.css') {
        acc.cssBytes += size;
      } else {
        acc.otherBytes += size;
      }
    }
  }
}

function formatKb(bytes: number): string {
  return `${(bytes / 1024).toFixed(2)} KiB`;
}

function main(): void {
  const rootDir = process.cwd();
  const publicAssetsDir = path.resolve(rootDir, 'assets');
  const productWebpDir = path.resolve(publicAssetsDir, 'products');
  const srcAssetsDir = path.resolve(rootDir, 'src', 'assets');
  const distDir = path.resolve(rootDir, 'dist');

  if (fs.existsSync(productWebpDir)) {
    const webpFiles = fs
      .readdirSync(productWebpDir)
      .filter((name) => name.toLowerCase().endsWith('.webp'))
      .sort();
    let webpTotal = 0;
    for (const fileName of webpFiles) {
      const sz = fs.statSync(path.join(productWebpDir, fileName)).size;
      webpTotal += sz;
    }
    console.log(
      `[ZENVU Budgets] Fotografías WebP (assets/products/): ${webpFiles.length} archivos | ${formatKb(webpTotal)} / ${formatKb(MAX_ASSETS_BYTES)}`,
    );
  }

  const assetsBytes =
    getDirectorySizeBytes(publicAssetsDir) +
    getDirectorySizeBytes(srcAssetsDir);

  console.log(
    `[ZENVU Budgets] Activos totales (assets/ + src/assets/): ${formatKb(assetsBytes)} / ${formatKb(MAX_ASSETS_BYTES)}`,
  );

  if (assetsBytes > MAX_ASSETS_BYTES) {
    console.error(
      '[ZENVU Budgets] ERROR: Los activos superan el presupuesto máximo de 1.20 MB.',
    );
    process.exit(1);
  }

  if (fs.existsSync(distDir)) {
    const breakdown: DistBreakdown = {
      totalBytes: 0,
      jsBytes: 0,
      cssBytes: 0,
      otherBytes: 0,
    };
    collectDistBreakdown(distDir, breakdown);
    console.log(
      `[ZENVU Budgets] Export web dist/: total=${formatKb(breakdown.totalBytes)} | JS=${formatKb(breakdown.jsBytes)} | CSS=${formatKb(breakdown.cssBytes)} | Otros=${formatKb(breakdown.otherBytes)}`,
    );
  }

  console.log('[ZENVU Budgets] Presupuestos validados correctamente.');
}

main();
