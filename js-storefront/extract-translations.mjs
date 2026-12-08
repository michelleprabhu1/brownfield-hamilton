import { translationsEn, translationsDe } from '@spartacus/assets';
import fs from 'fs';
import path from 'path';

// Create i18n directory structure
const assetsDir = './src/assets/i18n';
const enDir = path.join(assetsDir, 'en');
const deDir = path.join(assetsDir, 'de');

if (!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });
if (!fs.existsSync(enDir)) fs.mkdirSync(enDir, { recursive: true });
if (!fs.existsSync(deDir)) fs.mkdirSync(deDir, { recursive: true });

// Extract translations
console.log('Extracting English translations...');
Object.entries(translationsEn).forEach(([key, value]) => {
  const filePath = path.join(enDir, `${key}.json`);
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
  console.log(`  ✓ ${key}.json`);
});

console.log('\nExtracting German translations...');
Object.entries(translationsDe).forEach(([key, value]) => {
  const filePath = path.join(deDir, `${key}.json`);
  fs.writeFileSync(filePath, JSON.stringify(value, null, 2));
  console.log(`  ✓ ${key}.json`);
});

// Create combined files for easier loading
console.log('\nCreating combined translation files...');
fs.writeFileSync(
  path.join(assetsDir, 'en.json'),
  JSON.stringify(translationsEn, null, 2)
);
console.log('  ✓ en.json');

fs.writeFileSync(
  path.join(assetsDir, 'de.json'),
  JSON.stringify(translationsDe, null, 2)
);
console.log('  ✓ de.json');

console.log('\n✅ Translations extracted successfully!');
console.log(`   Location: ${assetsDir}`);
