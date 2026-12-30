# Localizing World

The browser chooses a language on each page load. World tries the browser’s languages in order, matching a registered regional tag first, then its base language. English is the source and final fallback. A Spanish preference such as `es-MX` loads the Spanish catalog and uses Mexican number and date conventions. A missing translation falls back one field at a time. The language never changes the account, game save, search history or server protocol.

## Add or change player text

1. Give each message a stable feature key. Keep the English source at the point of use. Add the equivalent message to each supported catalog in `src/locales/`, including empty states, validation, hints, tooltips and accessible names. Use a complete sentence with named values so a translator can change word order.
2. Use `t` for plain text, and `htmlText` only inside an HTML string. Prefer `textContent`. Keep markup outside the translation. Never translate player names, chat, user-authored labels, source credits or URLs.
3. Keep comparisons, shortcuts, icons, event payloads, storage and lookup keys independent of display text. Format user-facing numbers with `number`, dates with `Intl.DateTimeFormat(locale, options)`, and sorting with the selected locale. Keep machine values and coordinates used for navigation unchanged.
4. Use `{one, other}` or the language’s other plural categories for counts. Pass a numeric `count` and always include `other`. Use the same placeholders across translations. Avoid a string made by joining translated fragments.

```js
import { t, localize } from './i18n.js';

title.textContent = t('art.total', {one:'{count} work', other:'{count} works'}, {count});
const display = localize('fish', fish.id, fish, ['name', 'note']);
```

## Add content

- For a fish, add `fish.<id>.name` and `fish.<id>.note` in the fish catalog and `water.<id>.name` for a new water. Use `fishDetails` in the fishing UI and Journal. Keep the species ID for the catch log and portrait. For a plant or animal, use the display helpers in `src/journal/fieldLabels.js` and keep existing save identifiers intact.
- For built-in art, translate `art.<id>.hint` and `art.<id>.fact`. Add `name` or `title` only where a localized label is appropriate. Preserve official titles, artist names, original aliases, facts and attribution. Keep both original and translated labels searchable.
- For regional art, add the same record ID under `src/locales/<language>/art/<model>.json` with string fields `hint` and `fact`. The reader requests these files only for models in the current results. Never edit generated art-index pages to add translations. Review the hint in context, check the fact against the English source, and retain names, dates, materials and viewing directions.
- For a quest, add `quest.<id>.name`, `quest.<id>.desc` and `quest.<id>.step.<index>`. For each visible objective with a custom label, add `quest.<id>.step.<index>.objective.<index>`. Recheck step and objective numbers after insertions. Check the quest notification, tracker and Journal together. Commissions use `commission.<id>.name` and `.text`.

Run `node tools/locale-report.mjs es` to print field counts and the English source of missing entries. The report covers directly quoted interface messages, slime customization options, fish, waters, built-in and indexed regional art, quests and commissions. Review computed keys, plural variants and hardcoded text on screen. Extend the inventory when adding a new kind of content.

Spanish regional artwork drafts used a local copy of [Helsinki-NLP OPUS-MT](https://huggingface.co/Helsinki-NLP/opus-mt-tc-big-en-es) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), with edits to names, measurements and meaning. Have a fluent reviewer check the descriptions and clues in game before release.

## Add a language and review it

Register a literal import in `src/i18n.js` and create the corresponding locale module. Follow the structure in `src/locales/es.js`. Use only local, trusted files. The game never sends text to a translator. The root document receives the active language and writing direction. Check long labels, plural forms, line breaks and right-to-left reading order at desktop and phone widths. Keep navigation, physical controls and map directions usable.

Use the normal game on loopback with `?lang=es-MX` or `?lang=en` for local review. The guest QA page forwards a language tag too. Outside loopback only the browser preferences apply. Reopen the game with an unsupported language and confirm that it uses the next supported preference or English.

Play through the title and menus. Check Record and View artwork at the same site, search by an original title and its translated name, and inspect a second page of art. Catch a fish and compare its result with Journal → Animals, including the count and best length. Revisit the same journey after changing languages and check that discoveries, progress and player-entered names are unchanged.
