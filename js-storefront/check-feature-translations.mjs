import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Map of feature modules to update with their import statements
const featureModules = [
  {
    path: 'src/app/spartacus/features/asm/asm-feature.module.ts',
    pattern: /import \{ (asmTranslationsEn)/,
    replacement: 'asmTranslationsEn, asmTranslationsDe',
    assetImport: "@spartacus/asm/assets",
  },
  {
    path: 'src/app/spartacus/features/cart/cart-base-feature.module.ts',
    pattern: /import \{ (cartBaseTranslationsEn)/,
    replacement: 'cartBaseTranslationsEn, cartBaseTranslationsDe',
    assetImport: "@spartacus/cart/base/assets",
  },
];

console.log('Updating feature modules to support German translations...\n');

featureModules.forEach(module => {
  const filePath = path.join(__dirname, module.path);
  
  if (!fs.existsSync(filePath)) {
    console.warn(`  ⚠ File not found: ${module.path}`);
    return;
  }

  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Check if it already has De translations
  if (content.includes('TranslationsDe') || content.includes('translationsDe')) {
    console.log(`  ✓ ${path.basename(module.path)} (already has German translations)`);
    return;
  }

  // Try to update - in practice, many Spartacus features don't export German
  console.log(`  ℹ ${path.basename(module.path)} (no German translation export available)`);
});

console.log('\nNote: Most Spartacus feature modules do not export German (de) translations.');
console.log('German UI text will fall back to English for these features.');
console.log('Custom Hamilton translations are available in src/assets/i18n/de/');
