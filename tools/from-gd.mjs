// This site is the Geometry Dash tracker's code with another game in it. This script makes it: it copies the code from
// a checkout of xtrapnation/geometry-dash and changes what's different here. Run it again to bring over improvements
// made there. It never touches the lists (backups/, data/, v/, c/), the pictures or the readme.
//
//   node tools/from-gd.mjs ../gd-tracker-repo
//
// Every change has to fit exactly: when the other site's code has moved on and one doesn't, the script stops and says
// which. At the end it looks for leftovers of the other game.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), FROM = path.resolve(process.argv[2] || path.join(HERE, '../gd-tracker-repo'));
const VERSION = '1.1.0';           // the ?v= behind the site's own files: raise it with every change to css/ or js/
const read = (f) => fs.readFileSync(path.join(FROM, f), 'utf8').replace(/\r\n/g, '\n');
const mine = (f) => { try { return fs.readFileSync(path.join(HERE, f), 'utf8').replace(/\r\n/g, '\n'); } catch { return ''; } };

// ── What's different ──────────────────────────────────────
const UPDATES = `const UPDATES = [
  { version: '1.1', date: '2027-01-02', text: 'The list starts higher on the page, above all on phones. Growth columns say which period they show, and gains and losses have arrows instead of many colours. "Updated" at the top also says when the next numbers come. The tracker has the game\\'s own logo.' },
  { version: '1.0', date: '2026-12-29', text: 'The Terraria tracker is here: subscribers, views, daily growth, rankings, top uploads, compare, milestones and a daily game.' },
];`;

// Is it a Terraria video? (scripts/discover.mjs)
const WORDS = `const STRONG_WORDS = new RegExp([
  'ter+ar+ia(?!r?um)', 'ter+arian', 'террари[яиюей]', 'テラリア', '테라리아', '泰拉瑞亚', '泰拉瑞亞', '泰瑞利亞', 'เทอราเรีย', 'tmod ?loader', '\\\\bcalamity (mod|death|boss|infernum|revengeance)', '\\\\binfernum\\\\b', 'fargo.?s? (souls|mutant)', '\\\\bthorium mod\\\\b', 'supreme calamitas', 'yharon', 'draedon', 'moon ?lord', 'eye of cthulhu', 'wall of flesh', 'skeletron', 'plantera', 'duke fishron', 'empress of light',
].join('|'), 'i');
// Words that only count on a channel that's about the game anyway…
const Terraria = new RegExp([
  '\\\\bboss(es)?\\\\b', 'no.?hit', '\\\\bclass\\\\b', '\\\\bsummon(er|ers|s)?\\\\b', '\\\\bmages?\\\\b', '\\\\brangers?\\\\b', '\\\\bmelee\\\\b', '\\\\brogue\\\\b', '\\\\bhard ?mode\\\\b', '\\\\b(master|expert|legendary|journey|death) mode\\\\b', '\\\\bzenith\\\\b', '\\\\bcalamity\\\\b', '\\\\bcalamitas\\\\b', '\\\\bthorium\\\\b', '\\\\bfargo', '\\\\bmodded\\\\b', '\\\\bmods?\\\\b',
  '\\\\b1\\\\.4(\\\\.\\\\d+)*\\\\b', '\\\\bseeds?\\\\b', '\\\\bworld ?gen', '\\\\bbiomes?\\\\b', '\\\\bcorruption\\\\b', '\\\\bcrimson\\\\b', '\\\\bhallow(ed)?\\\\b', '\\\\bnpcs?\\\\b', '\\\\bpylons?\\\\b', '\\\\bwiring\\\\b', '\\\\bwhips?\\\\b', '\\\\bpickaxe\\\\b', '\\\\bgolem\\\\b', '\\\\bdestroyer\\\\b', '\\\\btwins\\\\b', '\\\\bqueen (bee|slime)\\\\b', '\\\\bking slime\\\\b', '\\\\bcultist\\\\b', '\\\\bpillars?\\\\b', '\\\\bre-?logic\\\\b', '\\\\bredigit\\\\b', '\\\\baccessor(y|ies)\\\\b', '\\\\barmou?r\\\\b', '\\\\bboss rush\\\\b', '\\\\bплантер', '\\\\bкаламити', '\\\\bбосс',
].join('|'), 'i');
// …and not in a video about one of the other games these channels play
const OTHER_GAMES = /minecraft|roblox|stardew|hollow ?knight|silksong|core ?keeper|starbound|noita|dead ?cells|valheim|don.?t starve|elden ?ring|dark ?souls|undertale|deltarune|fortnite|among ?us|palworld|geometry ?dash|binding of isaac|cuphead|\\bark\\b|factorio|satisfactory|\\bgta\\b|zelda|pok[eé]mon/i;
// A title that names one of those games and not this one, whatever tags and hashtags come with it
const aboutAnother = (title) => { const says = title.replace(/#[^\\s#]+/g, ' '); return OTHER_GAMES.test(says) && !STRONG_WORDS.test(says); };
// "terraria" is also what some languages call plants in a glass
const PLANTS = /terr?ariums?\\b|vivariums?\\b|succulents?|\\bterr[aá]rios?\\b|house ?plants?|isopods?/i;`;
const SEARCHES = `const SEARCHES = [
  ['terraria', ''], ['terraria shorts', ''], ['terraria calamity', ''], ['terraria mod', ''], ['terraria boss', ''], ['terraria meme', ''], ['terraria guide', ''],
  ['terraria español', 'es'], ['terraria português', 'pt'], ['террария', 'ru'], ['terraria polska', 'pl'], ['テラリア', 'ja'], ['테라리아', 'ko'],
];`;

// The mods on the page "who plays which mod" (scripts/lists.mjs)
const TOPICS = `export const TOPICS = {
  days: 90, h1: 'Terraria mod YouTubers', short: 'Who plays which mod', small: 'who plays which mod',
  es: 'Youtubers de mods de Terraria', ru: 'Ютуберы, которые играют с модами Terraria', pt: 'Youtubers de mods de Terraria',
  why: 'Looking for a Calamity or Fargo playthrough that is going on right now? A mod is here when at least five channels have it in the title of a new video.',
  list: [
    { id: 'calamity', name: 'Calamity', words: /(?<!umbral )calamity|calamitas|infernum|каламити|инфернум|カラミティ|칼라미티|灾厄/i, note: 'This includes Infernum, an add-on for Calamity.' }, { id: 'fargo', name: 'Fargo', words: /\\bfargo|фарго/i }, { id: 'thorium', name: 'Thorium', words: /thorium|ториум/i },
    { id: 'spirit', name: 'Spirit', words: /\\bspirit (classic|reforged|mod)\\b/i }, { id: 'starlight', name: 'Starlight River', words: /starlight river/i },
  ],
};`;

const COLOURS = [['#29c2ee', '#a6d945'], ['#6ad8f7', '#c9ee86'], ['#03202b', '#172200'], ['#066c91', '#4a6900'], ['#055a78', '#3b5400'],
  ['rgba(41, 194, 238', 'rgba(166, 217, 69'], ['rgba(41,194,238', 'rgba(166,217,69'], ['rgba(9, 145, 192', 'rgba(110, 150, 20']];
const TEXT = [
  ['most-subscribed-geometry-dash-youtubers', 'most-subscribed-terraria-youtubers'], ['youtubers-de-geometry-dash', 'youtubers-de-terraria'],
  ['geometry-dash-youtubers-to-watch', 'terraria-youtubers-to-watch'], ['geometry-dash-youtubers-who-stopped', 'terraria-youtubers-who-stopped'], ['small-geometry-dash-youtubers', 'small-terraria-youtubers'], ['most-viewed-geometry-dash-videos', 'most-viewed-terraria-videos'], ['geometry-dash-mod-youtubers', 'terraria-mod-youtubers'], ['youtubery-geometry-dash', 'youtubery-terraria'],
  ['channelranks.com/geometry-dash', 'channelranks.com/terraria'], ['/geometry-dash/', '/terraria/'], ['\\/geometry-dash\\/', '\\/terraria\\/'], ['Geometry Dash', 'Terraria'], ['по Геометри Даш', 'по Террарии'], ['Геометри Даш', 'Террария'],
  ['gd-tracker-v2-', 'terraria-tracker-'], ['gd-favs', 'terraria-favs'], ['gd-compact', 'terraria-compact'], ['gd-hidecols', 'terraria-hidecols'], ['gd-showcols', 'terraria-showcols'], ['gd-sugg', 'terraria-sugg'], ['gd-game', 'terraria-game'],
  ['`gd-youtubers-', '`terraria-youtubers-'], ['`gd-tracker-$', '`terraria-tracker-$'], [/\bGD\b/g, 'Terraria'],
];   // (the theme, the owner's sign-in and the visitor's number are the same on all of channelranks.com: gd-theme, gd-owner, gd-vid, gd-notrack, …)
// file → [[find, replace, how many times (1 when left out)], …], done before the changes above
const FILES = {
  'index.html': [
    [/(id="version-txt">)v[\d.]+/, (m, a) => `${a}v${/version: '([\d.]+)'/.exec(UPDATES)[1]}`],      // (js/app.js writes the same)
    // (the nightly update keeps the number right, in both trackers)
    [/for [\d,]+\+? Geometry Dash YouTubers/g, () => `for ${/for ([\d,]+\+?) Terraria YouTubers/.exec(mine('index.html'))?.[1] || '300+'} Geometry Dash YouTubers`, 3],
    ['"alternateName":"ChannelRanks GD"', '"alternateName":"ChannelRanks Terraria"'],
    ['placeholder="e.g. RobTopGames"', 'placeholder="e.g. ChippyGaming"'], ['placeholder="https://www.youtube.com/@RobTopGames"', 'placeholder="https://www.youtube.com/@ChippyGaming"'],
    [/\?v=1\.\d+(\.\d+)?/g, `?v=${VERSION}`, 0],
  ],
  '404.html': [],
  'css/site.css': [], 'css/admin.css': [],
  'js/core.js': [
    ["doc: 'tracker/data',        ", "doc: 'games/terraria',      "], ["['Terraria', '/terraria/backups", "['{other-name}', '{other-path}backups"], [/historyStart: '[\d-]+',/, () => `historyStart: '${/historyStart: '([\d-]+)'/.exec(mine('js/core.js'))?.[1] || '2026-12-24'}',`],
    [/const UPDATES = \[\n[\s\S]*?\n\];/, () => UPDATES],
  ],
  'js/public.js': [['${FS_ROOT}/suggestions?', '${FS_URL}/suggestions?']],
  'js/admin.js': [['Saved in tracker/data → reviewDismissed', 'Saved in games/terraria → reviewDismissed'], ['const SUGGESTIONS = `${FS_ROOT}/suggestions`;', 'const SUGGESTIONS = `${FS_URL}/suggestions`;'],
    ["LAND_GAMES[game] || 'Geometry Dash'", "LAND_GAMES[game] || '{other-name}'"], ["['/terraria/', 'Terraria']]", "['{other-path}', '{other-name}']]"]],
  'js/creator.js': [],
  'js/visits.js': [
    // one visitor count for all of channelranks.com; the first page says which game it was
    ['const x = { r: visitSource(), l: land,', "const x = { r: visitSource(), l: `tr ${land}`,"], ["|| 'creators');\n    let z", "|| 'creators');     // (at most 16 characters with the \"tr \" in front)\n    let z"],
  ],
  'js/data.js': [
    // the very first day, which the other tracker doesn't have any more
    ['It needs ${w} days of daily snapshots.', "It needs ${w === 1 ? 'two nights' : `${w} days`} of daily snapshots."],
    ["${overdue ? '' : `<span class=\"pn-meter\">", "${overdue || w === 1 ? '' : `<span class=\"pn-meter\">"],
    ['    <button class="btn sm" type="button" data-win-switch="1">Show 24h</button>`;', '    ${w === 1 ? \'\' : \'<button class="btn sm" type="button" data-win-switch="1">Show 24h</button>\'}`;'],
  ],
  'js/app.js': [], 'js/game.js': [], 'js/charts.js': [], 'js/list.js': [], 'js/milestones-page.js': [], 'js/milestones.js': [], 'js/overview.js': [], 'js/pack.js': [], 'js/share.js': [],
  'scripts/creator-page.mjs': [[/export const OWN = .*;/, () => "export const OWN = { UCq3QzpKNapKhCl4jpgQB44w: \"the channel of Terraria's developer\" };"]], 'scripts/site-data.mjs': [], 'scripts/indexnow.mjs': [],
  'scripts/clean-history.mjs': [], 'scripts/units.mjs': [], 'scripts/kept.mjs': [], 'scripts/most-viewed.mjs': [], 'scripts/new-lists.mjs': [], 'scripts/tests/new-lists.test.mjs': [],
  'scripts/game.mjs': [],
  'scripts/lists.mjs': [
    ["NOW_LIST = '',", "NOW_LIST = 'geometry-dash-mod-youtubers/',"],
    ["PORTUGUESE_LIST = ''", "PORTUGUESE_LIST = 'pt/youtubers-de-geometry-dash/'"],
    ['export const TOPICS = null;', TOPICS],
    ['/geometry\\s?dash/i.test(text)', '/ter+aria|террари|テラリア|테라리아|泰拉瑞/i.test(text)'],
    [/const GAMES = \[\n[\s\S]*?\n\];/, () => "const GAMES = [\n  ['{other-name}', '{other-path}', '{other-list}/', '{other-es}/'],\n  ['Gorilla Tag', '/gorilla-tag/', 'most-subscribed-gorilla-tag-youtubers/', 'es/youtubers-de-gorilla-tag/'],\n];"],
    [/const GAME_WORDS = .*\nexport const GAME_WORDS_ARE = .*/, () => "const GAME_WORDS = /ter+arian?\\b|террари|テラリア|테라리아|泰拉瑞|tmod ?loader|calamity|calamitas|infernum|fargo|thorium|moon ?lord|cthulhu|wall of flesh|skeletron|plantera|fishron|\\bboss(es)?\\b|\\bzenith\\b|hard ?mode|\\b(master|expert|legendary) mode/i;\nexport const GAME_WORDS_ARE = 'Terraria (or something in it, such as a boss or a mod)';"],
  ],
  'scripts/more-lists.mjs': [
  ],
  'scripts/list-pages.mjs': [
    ["const DEVELOPER = 'UCz_yk8mDSAnxJq0ar66L4sw';    // RobTopGames, who makes the game", "const DEVELOPER = 'UCq3QzpKNapKhCl4jpgQB44w';    // Re-Logic, who makes the game"], ["page: 'most subscribed'", "page: 'top list'"],
  ],
  'scripts/update-stats.mjs': [["process.env.FS_DOC || 'tracker/data'", "process.env.FS_DOC || 'games/terraria'"], ['Firestore tracker/data      the', 'Firestore games/terraria     the'], ['(default tracker/data)', '(default games/terraria)']],
  'scripts/discover.mjs': [
    [/const GD = new RegExp\(\[\n[\s\S]*?\]\.join\('\|'\), 'i'\);\nconst GD_STRONG = new RegExp\(\[\n[\s\S]*?\]\.join\('\|'\), 'i'\);/, () => WORDS],
    ['// ── Is it a GD channel? (same rules as the December 2026 import) ──', '// ── Is it a GD channel? (scripts/import.mjs goes by the same rules) ──'], ['the big December 2026 import was', 'the first import was (scripts/import.mjs)'],
    ["    title: v.snippet?.title || '', at:", "    about: (v.snippet?.description || '').slice(0, 600), title: v.snippet?.title || '', at:"],
    [/const nameGD = .*;/, () => "const nameGD = /terr?aria|terrarian|террари|テラリア|테라리아/i.test(ch.title) || /terr?aria/i.test(ch.handle || '') || (/terr?aria|террари|テラリア|테라리아|泰拉瑞/i.test(ch.description || '') && !PLANTS.test(ch.description || ''));"],
    ['GD_STRONG.test(v.text)).length', 'STRONG_WORDS.test(v.text)).length'],
    ['  const weakOk = nameGD || strong >= 0.2;', "  const says = vids.filter((v) => !PLANTS.test(v.text) && (STRONG_WORDS.test(v.text) || STRONG_WORDS.test(v.about))).length / vids.length;\n  const weakOk = strong >= 0.2 || (nameGD && says >= 0.1);      // a name alone isn't enough: plants in a glass, a pet shop"],
    ['v.gd = GD_STRONG.test(v.text) || (weakOk && GD.test(v.text));', 'v.gd = !PLANTS.test(v.text) && !aboutAnother(v.title) && (STRONG_WORDS.test(v.text) || (!OTHER_GAMES.test(v.text) && (STRONG_WORDS.test(v.about) || (weakOk && GD.test(v.text)))));'],
    [/const aboutGame = .*;/, () => 'const aboutGame = (title) => STRONG_WORDS.test(title) && !aboutAnother(title) && !PLANTS.test(title);'],
    [/const SEARCHES = \[\n[\s\S]*?\n\];/, () => SEARCHES],
    ['    .filter((x) => x.meta.source === \'visitor\' || (parseInt(x.it.statistics?.subscriberCount) || 0) >= MIN_SUBS)\n', '    .filter((x) => x.meta.source === \'visitor\' || (parseInt(x.it.statistics?.subscriberCount) || 0) >= MIN_SUBS)\n    .filter((x) => x.meta.source === \'visitor\' || keep.get(x.id)?.looksGD !== false)     // a close call from the import had a longer look there: it waits for the owner\n'],
    ['videos: vids.length, gdViews,', 'videos: vids.length, last: vids[0]?.at || 0, gdViews,'],
    ['`${ROOT}/tracker/data`', '`${ROOT}/games/terraria`'], ['stored in tracker/data', 'stored in games/terraria'], ['const SUGGESTIONS = `${ROOT}/suggestions`;', 'const SUGGESTIONS = `${ROOT}/games/terraria/suggestions`;'], ['(Firestore collection `suggestions`)', '(Firestore collection `games/terraria/suggestions`)'],
    ['async function checkChannel(ch, now) {', 'export async function checkChannel(ch, now, pages = 1) {'], ['// One channel: last 50 uploads (titles,', '// One channel: last 50 uploads, or more with more pages (titles,'],
    [/  const list = await yt\(`playlistItems[\s\S]*?const vids = \(det\.items \|\| \[\]\)\.map\(/, () => `  const items = [];
  for (let page = 1, token = ''; page <= pages && token != null; page++) {
    const list = await yt(\`playlistItems?part=contentDetails&maxResults=50&playlistId=UU\${ch.id.slice(2)}\${token && '&pageToken=' + token}\`);
    const ids = (list.items || []).map((it) => it.contentDetails?.videoId).filter(Boolean);
    if (ids.length) items.push(...((await yt(\`videos?part=snippet,statistics,contentDetails&id=\${ids.join(',')}&maxResults=50\`)).items || []));
    token = list.nextPageToken ?? null;
  }
  if (!items.length) return { videos: 0 };
  const vids = items.map(`], ['const looksGD = ', 'export const looksGD = '], ['async function getAccessToken(', 'export async function getAccessToken('], ['async function yt(', 'export async function yt('], ["let units = 0, use = 'suggested';", "export let units = 0, use = /import\\.mjs$/.test(process.argv[1]) ? 'import' : 'suggested';"], ['const packAvatar = ', 'export const packAvatar = '],
    ['(CLEAR ? clearHandled() : main())', "if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) (CLEAR ? clearHandled() : main())"], ["import path from 'node:path';", "import path from 'node:path';\nimport { pathToFileURL } from 'node:url';"],
  ],
  '.github/workflows/update-stats.yml': [
    ['          BUDGET: 800 ', '          BUDGET: 300 '],
    ["- cron: '5 7 * * *'\n    - cron: '5 8 * * *'\n    - cron: '5 11 * * *'", "- cron: '50 7 * * *'\n    - cron: '50 8 * * *'\n    - cron: '50 11 * * *'"],
    ['    # GitHub\'s clock is UTC', '    # After the other two trackers on channelranks.com, which use the same YouTube key.\n    # GitHub\'s clock is UTC'], ['(07:05 UTC = midnight PDT in summer, 08:05 UTC = midnight PST in winter)', '(07:50 UTC = after midnight PDT in summer, 08:50 UTC = after midnight PST in winter)'], ['(07:05 UTC in winter)', '(07:50 UTC in winter)'],
    ["        type: boolean\n        default: false\n\npermissions", "        type: boolean\n        default: false\n      import:\n        description: 'Make the list from backups/import-seed.json, or add the channels that are left in it'\n        type: boolean\n        default: false\n      limit:\n        description: 'With the one above: only this many of the biggest (empty: all that are left)'\n        type: string\n        default: ''\n      budget:\n        description: 'With import: stop looking after this many YouTube units (empty: no limit)'\n        type: string\n        default: ''\n      find:\n        description: 'With import: first search YouTube for more channels (60 of the 100 searches a day)'\n        type: boolean\n        default: false\n\npermissions"],
    ['the backup file (and store milestone card images)\n  issues: write              # milestone notifications are opened as issues', 'the backup file'],
    ['|| hour === "23");', '|| hour === "23" || !last);   // (no list yet: see "import")\n            let left = 0;                 // channels from the import list that nobody has looked at yet\n            try { left = JSON.parse(fs.readFileSync("backups/import-report.json", "utf8")).left; } catch (e) {}'],
    ['`skip=${skip ? "true" : "false"}\\n`);', '`skip=${skip ? "true" : "false"}\\nleft=${left > 0 ? "true" : "false"}\\n`);'],
    ['      - name: Fetch stats and save to Firestore\n', `      - name: Add the channels from the import list
        id: import
        # by hand, or on its own in the next nightly update while channels are left (the day's YouTube limit doesn't fit them all)
        if: github.event.inputs.import == 'true' || (steps.gate.outputs.skip != 'true' && steps.gate.outputs.left == 'true')
        continue-on-error: \${{ github.event.inputs.import != 'true' }}   # the night's numbers matter more
        timeout-minutes: 10
        run: node scripts/import.mjs
        env:
          LIMIT: \${{ github.event.inputs.limit || (github.event_name == 'schedule' && '150') || '' }}   # at night 150 at most: all trackers share the units
          BUDGET: \${{ github.event.inputs.budget || '' }}
          FIND: \${{ github.event.inputs.find == 'true' && '1' || '' }}
          FIREBASE_SERVICE_ACCOUNT: \${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          YT_API_KEY: \${{ secrets.YT_API_KEY }}

      - name: Fetch stats and save to Firestore
`],
    ['          MILESTONE_OBSERVATIONS_PATH: ${{ runner.temp }}/milestone-observations.json\n          BACKUP_PATH', '          BACKUP_PATH'],
    [/      - name: Queue subscriber milestones\n[\s\S]*?(?=      - name: Look for new channels)/, ''], [/      - name: Count visitors \(private[\s\S]*?(?=      - name: Commit backup)/, ''], [/\n      - name: Install milestone card dependencies\n[\s\S]*$/, () => `
      # The steps above never stop the update, so without this nobody would see that one of them went wrong
      - name: Did everything work?
        if: steps.discover.outcome == 'failure' || steps.viewed.outcome == 'failure' || steps.import.outcome == 'failure'
        run: |
          echo "::error::Tonight's numbers are published, no need to run it again. What went wrong: new channels (\${{ steps.discover.outcome }}), most viewed videos (\${{ steps.viewed.outcome }}), channels from the import list (\${{ steps.import.outcome || 'skipped' }})."
          exit 1
`],
    ['backups/drift.json backups/most-viewed.json bot/milestones-state.json index.html', 'backups/drift.json backups/most-viewed.json backups/import-report.json backups/import-seed.json js/core.js index.html'],
  ],
  'site.webmanifest': [['"GD Ranks"', '"Terraria Ranks"']],
  'dabe202c539e21816916a0ae0517c850.txt': [],
};
// {other-name} and {other-path} in the changes above: the other game itself, put in at the very end, after the check for leftovers
const OTHER = [['{other-name}', 'Geometry Dash'], ['{other-short}', 'GD'], ['{other-path}', '/geometry-dash/'], ['{other-list}', 'most-subscribed-geometry-dash-youtubers'], ['{other-es}', 'es/youtubers-de-geometry-dash']];
// allowed to mention the other game: where a visitor came from, and the list of other games. (The list and the suggestions of the other
// tracker are never allowed.)
const LEFTOVER = /[Gg]eometry|Геометри|tracker\/data\b|\$\{(FS_)?ROOT\}\/suggestions|\bGD\b|[Rr]ob[Tt]op|\bgd-(?!theme|vid|owner|excl|notrack|visit|vbasic|yt-tracker|tracker-ytkey)/, FINE = /gdbrowser|OTHER_GAMES/;

// ── Do it ─────────────────────────────────────────────────
const inner = (html, id) => {          // [from, to] of what's inside the element with this id
  const open = new RegExp(`<([a-z][a-z0-9]*)\\b[^>]*\\sid="${id}"[^>]*>`).exec(html); if (!open) return null;
  const tags = new RegExp(`<(/?)${open[1]}\\b[^>]*>`, 'g'), from = tags.lastIndex = open.index + open[0].length;
  for (let d = 1, t = tags.exec(html); t; t = tags.exec(html)) { d += t[1] ? -1 : 1; if (!d) return [from, t.index]; } return null;
};
const NIGHTLY = ['upd-text', 'brand-count', 'k-count', 'k-count-sub', 'k-subs', 'k-subs-sub', 'k-views', 'k-views-sub', 'k-active', 'k-active-sub', 'count', 'k-meter', 'movers-list'];
function carryOver(html) {             // the numbers and rows in the page are the nightly update's: keep the ones that are here
  const old = mine('index.html');
  for (const id of NIGHTLY) { const a = inner(html, id), b = old && inner(old, id); if (!a) throw new Error(`index.html: no #${id}`); html = html.slice(0, a[0]) + (b ? old.slice(...b) : '') + html.slice(a[1]); }
  const cut = (s) => { const a = s.indexOf('<!-- TOP100:START'); return a < 0 ? null : [s.indexOf('-->', a) + 3, s.indexOf('<!-- TOP100:END -->')]; };
  const a = cut(html), b = cut(old); html = html.slice(0, a[0]) + (b ? old.slice(...b) : '\n          ') + html.slice(a[1]);
  const links = /<!-- LISTS:START -->[\s\S]*?<!-- LISTS:END -->/;       // which lists there are is different here too
  if (!links.test(html)) throw new Error('index.html: no LISTS markers');
  html = html.replace(links, () => links.exec(old)?.[0] || '<!-- LISTS:START --><!-- LISTS:END -->');
  return html.replace(/(<input id="search"[^>]* placeholder=")[^"]*"/, `$1${/<input id="search"[^>]* placeholder="([^"]*)"/.exec(old)?.[1] || 'Search creators…'}"`);
}
const count = (s, f) => (typeof f === 'string' ? s.split(f).length - 1 : (s.match(new RegExp(f.source, f.flags.includes('g') ? f.flags : f.flags + 'g')) || []).length);
let bad = 0; const complain = (t) => { bad++; console.log('PROBLEM', t); }, out = new Map();
for (const [file, changes] of Object.entries(FILES)) {
  let s = read(file);
  if (file === 'index.html') s = carryOver(s);
  for (const [find, to, times = 1] of changes) {
    const n = count(s, find); if (times ? n !== times : !n) complain(`${file}: "${String(find).slice(0, 70)}" is there ${n} times instead of ${times || 'at least once'}`);
    s = typeof find === 'string' ? s.split(find).join(to) : s.replace(find, to);
  }
  for (const [find, to] of [...TEXT, ...COLOURS]) s = typeof find === 'string' ? s.split(find).join(to) : s.replace(find, to);
  s.split('\n').forEach((line, i) => { if (LEFTOVER.test(line) && !FINE.test(line)) complain(`${file}:${i + 1} still says ${LEFTOVER.exec(line)[0]}: ${line.trim().slice(0, 140)}`); });
  for (const [find, to] of OTHER) s = s.split(find).join(to);
  out.set(file, s);
}
const known = new Set(Object.keys(FILES)), skipped = ['js/', 'css/', 'scripts/'].flatMap((d) => fs.readdirSync(path.join(FROM, d)).filter((f) => /\.\w+$/.test(f) && !known.has(d + f)).map((f) => d + f)).filter((f) => f !== 'scripts/analytics.mjs')      // (visits are counted over there, for the whole address);
if (skipped.length) complain('new files over there, not in FILES: ' + skipped.join(', '));
if (bad) { console.log(`${bad} problems, nothing written`); process.exit(1); }
for (const [file, s] of out) { fs.mkdirSync(path.dirname(path.join(HERE, file)), { recursive: true }); fs.writeFileSync(path.join(HERE, file), s); }
console.log(`${out.size} files written`);
