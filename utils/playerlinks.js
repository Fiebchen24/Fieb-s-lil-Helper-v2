const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '../data');
const linksFile = path.join(dataDir, 'playerLinks.json');

function ensureFile() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(linksFile)) fs.writeFileSync(linksFile, '[]');
}

function loadLinks() {
  ensureFile();
  return JSON.parse(fs.readFileSync(linksFile, 'utf8'));
}

function saveLinks(links) {
  ensureFile();
  fs.writeFileSync(linksFile, JSON.stringify(links, null, 2));
}

function upsertLink({ userId, epic, platform = 'pc', region = 'EU' }) {
  const links = loadLinks();
  const existing = links.find(x => x.userId === userId);

  if (existing) {
    existing.epic = epic;
    existing.platform = platform;
    existing.region = region;
  } else {
    links.push({ userId, epic, platform, region });
  }

  saveLinks(links);
}

module.exports = { loadLinks, saveLinks, upsertLink };