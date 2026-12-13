// Gives every page the checked business data, plus a few helpers.
import { loadAndValidate } from './validate.mjs';

export const biz = loadAndValidate();

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

// Turn a site path like "/projects" into the right address, including the base folder.
export function link(path = '/') {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  return BASE + (path.startsWith('/') ? path : '/' + path);
}

export const telHref = 'tel:' + biz.contact.phone.replace(/[^\d+]/g, '');
export const mailHref = 'mailto:' + biz.contact.email;
export const quoteFormSrc = link(biz.contact.quoteFormUrl);
export const ratingText = `${biz.google.rating.toFixed(1)} on Google (${biz.google.reviewCount} reviews)`;
// Stars rounded to the nearest whole star, so the display always matches the real rating.
const filled = Math.round(biz.google.rating);
export const starsText = '★'.repeat(filled) + '☆'.repeat(5 - filled);
