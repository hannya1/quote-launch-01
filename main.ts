// Quote the Launch: Most Engaging Post Wins — entry program (Node 22+, stdlib only).
//
// This bounty is won by one public X post, not by code: the post promotes the
// make.fun launch, carries #LaunchPost and one of the entrant's play codes, has
// a picture or video attached, and is scored on likes + reposts + quotes.
// This program validates the plan in POSTS.json (the draft text and its
// required mentions) and the published link in POST.json, then copies both
// files to the output directory and prints a per-post summary.
//
// The published URL stays "TO_BE_PUBLISHED" until the post goes live on X;
// the validator accepts that placeholder and only checks a real URL's shape.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const PLACEHOLDER = 'TO_BE_PUBLISHED';
const EXPECTED_ACCOUNT = 'riskiPadilah0';
const HASHTAG = '#LaunchPost';
const PLAY_CODE = 'makefun-cartoon-bee-soybean';
const POST_URL_RE = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;
const MAX_POST_CHARS = 280;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function readJson(name: string): unknown {
  let raw: string;
  try {
    raw = readFileSync(join(BOT_DIR, name), 'utf8');
  } catch (err) {
    fail(`could not read ${name} from ${BOT_DIR}: ${(err as Error).message}`);
  }
  try {
    return JSON.parse(raw!);
  } catch (err) {
    fail(`${name} is not valid JSON: ${(err as Error).message}`);
  }
}

// A published URL is either the placeholder (post not live yet) or a real
// status link from the entrant's own account. Anything else is rejected.
function checkPublishedUrl(value: unknown, where: string): string | null {
  if (typeof value !== 'string') {
    fail(`${where} must be a string URL or ${PLACEHOLDER}, got ${typeof value}`);
  }
  if (value === PLACEHOLDER) {
    return null;
  }
  const match = POST_URL_RE.exec(value);
  if (match === null) {
    fail(`${where} is not an https://x.com/<handle>/status/<id> URL: ${value}`);
  }
  if (match[2].toLowerCase() !== EXPECTED_ACCOUNT.toLowerCase()) {
    fail(`${where} is from @${match[2]}, expected @${EXPECTED_ACCOUNT}: ${value}`);
  }
  return match[3];
}

const plan = readJson('POSTS.json');
if (typeof plan !== 'object' || plan === null || Array.isArray(plan)) {
  fail('POSTS.json must be a JSON object');
}
const planObj = plan as Record<string, unknown>;

if (planObj.account !== EXPECTED_ACCOUNT) {
  fail(`POSTS.json account must be ${EXPECTED_ACCOUNT}, got ${String(planObj.account)}`);
}
if (planObj.hashtag !== HASHTAG) {
  fail(`POSTS.json hashtag must be ${HASHTAG}, got ${String(planObj.hashtag)}`);
}
if (planObj.play_code !== PLAY_CODE) {
  fail(`POSTS.json play_code must be ${PLAY_CODE}, got ${String(planObj.play_code)}`);
}
if (typeof planObj.launch_reference_url !== 'string' || !planObj.launch_reference_url.startsWith('https://')) {
  fail('POSTS.json launch_reference_url must be an https URL');
}
if (!Array.isArray(planObj.posts)) {
  fail('POSTS.json must hold a "posts" array');
}
const posts = planObj.posts as unknown[];
if (posts.length !== 1) {
  fail(`this bounty takes exactly 1 post, POSTS.json names ${posts.length}`);
}

const publishedIds: string[] = [];
posts.forEach((entry, index) => {
  const where = `posts[${index}]`;
  if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
    fail(`${where} must be an object with draft_text and published_url`);
  }
  const post = entry as Record<string, unknown>;
  const text = post.draft_text;
  if (typeof text !== 'string' || text.length === 0) {
    fail(`${where}.draft_text must be a non-empty string`);
  }
  if (text.trim() !== text) {
    fail(`${where}.draft_text has leading or trailing whitespace`);
  }
  // No line inside the draft may carry leading or trailing spaces either:
  // a padded line looks sloppy on X and is easy to miss in a long string.
  text.split('\n').forEach((line, lineIndex) => {
    if (line.trim() !== line) {
      fail(`${where}.draft_text line ${lineIndex + 1} has leading or trailing whitespace`);
    }
  });
  if (text.length > MAX_POST_CHARS) {
    fail(`${where}.draft_text is ${text.length} chars, over the ${MAX_POST_CHARS} limit`);
  }
  if (!/(^|\s)#launchpost(\s|$)/i.test(text)) {
    fail(`${where}.draft_text must carry ${HASHTAG} as a whole word`);
  }
  if (!text.includes(PLAY_CODE)) {
    fail(`${where}.draft_text must carry the play code ${PLAY_CODE}`);
  }
  if (!text.includes('make.fun') && !text.toLowerCase().includes('@makefunai')) {
    fail(`${where}.draft_text must mention make.fun or @makefunai`);
  }
  const statusId = checkPublishedUrl(post.published_url, `${where}.published_url`);
  if (statusId !== null) {
    publishedIds.push(statusId);
  }
  console.log(`post ${index + 1}/${posts.length}: ${text.length} chars, ${HASHTAG} + play code present — draft valid`);
});

const link = readJson('POST.json');
if (typeof link !== 'object' || link === null || Array.isArray(link)) {
  fail('POST.json must be a JSON object with a "url" field');
}
const linkId = checkPublishedUrl((link as Record<string, unknown>).url, 'POST.json url');
if (linkId !== null) {
  publishedIds.push(linkId);
}
// The published link in POST.json and any live URL in POSTS.json must never
// name the same status twice: one post is entered from one account, and a
// copy-paste that points both files at the same post would waste the entry.
if (new Set(publishedIds).size !== publishedIds.length) {
  fail('two published URLs point at the same X status id');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
for (const name of ['POSTS.json', 'POST.json']) {
  const source = join(BOT_DIR, name);
  const target = join(OUTPUT_DIR, name);
  try {
    copyFileSync(source, target);
  } catch (err) {
    fail(`${name} could not be copied to ${target}: ${(err as Error).message}`);
  }
  if (readFileSync(target, 'utf8') !== readFileSync(source, 'utf8')) {
    fail(`copied ${name} at ${target} does not match the source`);
  }
}

console.log(`OK: 1 draft post for @${EXPECTED_ACCOUNT} validated, files copied to ${OUTPUT_DIR}`);
