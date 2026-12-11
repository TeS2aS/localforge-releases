// Outil autonome (Node 22+, sans dépendance) du dépôt de publication LocalForge.
//   manifest : node tools/sign-release.mjs manifest --version 0.1.1 --notes notes.md --file LocalForge-Setup-x64.exe --url <url> [--platform win32-x64]
//   catalog  : node tools/sign-release.mjs catalog --file catalog.json
// Clé privée Ed25519 (PEM) : variable d'environnement LOCALFORGE_SIGNING_KEY ou --key <fichier>.
import fs from 'node:fs';
import crypto from 'node:crypto';

const [cmd, ...rest] = process.argv.slice(2);
const arg = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : d; };
const keyPem = process.env.LOCALFORGE_SIGNING_KEY || (arg('--key') && fs.readFileSync(arg('--key'), 'utf8'));
if (!keyPem) { console.error('Clé privée absente (LOCALFORGE_SIGNING_KEY ou --key).'); process.exit(1); }
const key = crypto.createPrivateKey(keyPem);
const signFile = (file) => { const sig = crypto.sign(null, fs.readFileSync(file), key).toString('base64'); fs.writeFileSync(file + '.sig', sig); return sig; };

if (cmd === 'manifest') {
  const version = arg('--version').replace(/^v/, '');
  const file = arg('--file');
  const buf = fs.readFileSync(file);
  const manifest = {
    app: 'LocalForge', version, date: new Date().toISOString().slice(0, 10),
    notes: arg('--notes') && fs.existsSync(arg('--notes')) ? fs.readFileSync(arg('--notes'), 'utf8') : (arg('--notes-text') || ''),
    assets: { [arg('--platform', 'win32-x64')]: { url: arg('--url'), sha256: crypto.createHash('sha256').update(buf).digest('hex'), size: buf.length } },
  };
  const out = arg('--out', 'manifest.json');
  fs.writeFileSync(out, JSON.stringify(manifest, null, 2));
  signFile(out);
  console.log(`Manifeste signé : ${out} (+ .sig)`, manifest.assets);
} else if (cmd === 'catalog') {
  const file = arg('--file', 'catalog.json');
  const c = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (c.schema !== 1 || !Number.isInteger(c.version) || !Array.isArray(c.models)) { console.error('Catalogue invalide'); process.exit(1); }
  signFile(file);
  console.log(`Catalogue v${c.version} signé (${c.models.length} modèles) : ${file}.sig`);
} else {
  console.error('Commande : manifest | catalog'); process.exit(1);
}
