// Checks a business data file before the site is built.
// If anything required is missing or wrong, the build stops and every problem is listed.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = process.cwd();
export const DATA_DIR = path.join(ROOT, 'data');

// Which data file to use. Default is the sample; override with BUSINESS_DATA=data/other.json
export function dataFilePath() {
  return path.resolve(ROOT, process.env.BUSINESS_DATA || 'data/sample-business.json');
}

// Minimum list sizes. The home page shows 6 projects and 3 reviews, so those need at least that many.
const MIN = { reviews: 3, services: 1, suburbs: 1, projects: 6 };

const HEX = /^#[0-9a-fA-F]{6}$/;

function luminance(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(h1, h2) {
  const [l1, l2] = [luminance(h1), luminance(h2)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

function get(obj, dotted) {
  return dotted.replace(/\[(\d+)\]/g, '.$1').split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
function isBlank(v) {
  return v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
}

export function validateBusiness(data, dataFile = 'the data file') {
  const problems = [];
  const need = (p, label = p) => {
    if (isBlank(get(data, p))) problems.push(`${label} is missing`);
  };
  const needImage = (p) => {
    need(`${p}.src`);
    need(`${p}.alt`, `${p}.alt (a short description of the photo)`);
    const src = get(data, `${p}.src`);
    if (!isBlank(src) && !/^https?:\/\//.test(src) && !fs.existsSync(path.join(DATA_DIR, src))) {
      problems.push(`${p}.src points to "${src}" but no file exists at data/${src}`);
    }
  };
  const needList = (p, min, eachFields) => {
    const list = get(data, p);
    if (!Array.isArray(list)) {
      problems.push(`${p} is missing (it should be a list)`);
      return;
    }
    if (list.length < min) problems.push(`${p} needs at least ${min} item(s), found ${list.length}`);
    list.forEach((item, i) => eachFields && eachFields(`${p}[${i}]`, item));
  };

  // Brand colours
  for (const c of ['darkColour', 'accentColour', 'accentTextColour']) {
    const v = get(data, `brand.${c}`);
    if (isBlank(v)) problems.push(`brand.${c} is missing`);
    else if (!HEX.test(v)) problems.push(`brand.${c} must be a colour like #bf5014 (found "${v}")`);
  }
  const logo = get(data, 'brand.logo');
  if (!isBlank(logo) && !fs.existsSync(path.join(DATA_DIR, logo))) {
    problems.push(`brand.logo points to "${logo}" but no file exists at data/${logo}`);
  }

  // Business details
  ['business.tradingName', 'business.shortName', 'business.serviceSummary', 'business.serviceArea',
   'business.abn', 'business.yearEstablished', 'business.insurance.headline', 'business.insurance.details',
   'business.metaDescription',
   'licence.qbccNumber', 'licence.licensedName',
   'owner.name', 'owner.role',
   'hero.headline', 'hero.subheadline',
   'contact.phone', 'contact.email', 'contact.quoteFormUrl',
   'google.rating', 'google.reviewCount', 'google.reviewsUrl',
   'social.facebook', 'social.instagram'].forEach((p) => need(p));

  const year = get(data, 'business.yearEstablished');
  if (!isBlank(year) && !(Number.isInteger(year) && year > 1900 && year <= new Date().getFullYear())) {
    problems.push(`business.yearEstablished must be a year like 2012 (found "${year}")`);
  }
  const rating = get(data, 'google.rating');
  if (!isBlank(rating) && !(typeof rating === 'number' && rating >= 1 && rating <= 5)) {
    problems.push(`google.rating must be a number from 1 to 5 (found "${rating}")`);
  }
  const count = get(data, 'google.reviewCount');
  if (!isBlank(count) && !(Number.isInteger(count) && count >= 0)) {
    problems.push(`google.reviewCount must be a whole number (found "${count}")`);
  }
  const email = get(data, 'contact.email');
  if (!isBlank(email) && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    problems.push(`contact.email does not look like an email address (found "${email}")`);
  }

  needImage('owner.photo');
  needImage('hero.image');

  needList('owner.story', 1, (p, item) => { if (isBlank(item)) problems.push(`${p} is empty`); });
  needList('contact.hours', 1, (p) => { need(`${p}.days`); need(`${p}.times`); });
  needList('reviews', MIN.reviews, (p) => { need(`${p}.name`); need(`${p}.text`); });
  needList('services', MIN.services, (p) => { need(`${p}.name`); need(`${p}.description`); });
  needList('suburbs', MIN.suburbs, (p, item) => { if (isBlank(item)) problems.push(`${p} is empty`); });
  needList('projects', MIN.projects, (p) => {
    need(`${p}.title`); need(`${p}.suburb`); need(`${p}.type`); needImage(`${p}.image`);
  });

  // Readability warning (does not stop the build)
  const a = get(data, 'brand.accentColour'), t = get(data, 'brand.accentTextColour');
  if (HEX.test(a || '') && HEX.test(t || '')) {
    const ratio = contrast(a, t);
    if (ratio < 4.5) {
      console.warn(`\n[warning] Button text may be hard to read: brand.accentTextColour on brand.accentColour ` +
        `has a contrast of ${ratio.toFixed(1)} (aim for 4.5 or more). Try a darker accent colour.\n`);
    }
  }

  if (problems.length) {
    const list = problems.map((x) => `  - ${x}`).join('\n');
    const err = new Error(
      `\n\nThe business data file has ${problems.length} problem(s), so the site was not built.\n` +
      `File: ${dataFile}\n\n${list}\n\nFix these in the data file and run the command again.\n`
    );
    err.name = 'BusinessDataError';
    throw err;
  }
  return data;
}

export function loadAndValidate() {
  const file = dataFilePath();
  if (!fs.existsSync(file)) {
    throw new Error(`\n\nCannot find the business data file: ${file}\n`);
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error(
      `\n\nThe business data file is not valid JSON, so the site was not built.\nFile: ${file}\n` +
      `Problem: ${e.message}\nTip: check for a missing comma or quote mark near that spot.\n`
    );
  }
  return validateBusiness(data, path.relative(ROOT, file));
}
