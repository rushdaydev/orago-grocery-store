import fs from 'node:fs';
import path from 'node:path';

const MIME_TYPES = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function loadEnvLocal(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function collectFiles(dirPath, baseDir = dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(fullPath, baseDir));
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (!MIME_TYPES[ext]) continue;
    const relativePath = path
      .relative(baseDir, fullPath)
      .split(path.sep)
      .join('/');
    files.push({
      fullPath,
      relativePath,
      contentType: MIME_TYPES[ext],
    });
  }
  return files;
}

async function main() {
  const rootDir = process.cwd();
  loadEnvLocal(path.join(rootDir, '.env.local'));

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, '');
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl) {
    console.error('Missing NEXT_PUBLIC_SUPABASE_URL in .env.local or environment.');
    process.exit(1);
  }
  if (!serviceRoleKey) {
    console.error(
      'Missing SUPABASE_SERVICE_ROLE_KEY in .env.local or environment. Copy it from Supabase Dashboard -> Project Settings -> API Keys.'
    );
    process.exit(1);
  }

  const assetsDir = path.join(rootDir, 'supabase', 'seed-assets');
  if (!fs.existsSync(assetsDir)) {
    console.error(`Seed assets directory not found: ${assetsDir}`);
    process.exit(1);
  }

  const files = collectFiles(assetsDir);
  if (files.length === 0) {
    console.log('No catalog assets found to upload.');
    return;
  }

  console.log(`Uploading ${files.length} catalog assets to bucket "catalog"...`);

  let uploadedCount = 0;
  for (const file of files) {
    const body = fs.readFileSync(file.fullPath);
    const endpoint = `${supabaseUrl}/storage/v1/object/catalog/${file.relativePath}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${serviceRoleKey}`,
        apikey: serviceRoleKey,
        'Content-Type': file.contentType,
        'x-upsert': 'true',
      },
      body,
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`Failed to upload ${file.relativePath} (${response.status}): ${errorBody}`);
      process.exit(1);
    }

    uploadedCount += 1;
    console.log(`[${uploadedCount}/${files.length}] Uploaded ${file.relativePath}`);
  }

  console.log('All catalog assets uploaded successfully.');
}

main().catch((error) => {
  console.error('Unexpected upload error:', error);
  process.exit(1);
});
