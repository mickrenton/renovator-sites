// Run with: npm run check-data
import { loadAndValidate, dataFilePath } from '../src/lib/validate.mjs';
try {
  loadAndValidate();
  console.log(`All good: ${dataFilePath()} has everything the template needs.`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
