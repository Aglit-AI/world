// folk/hours.js - real seconds from one hour of the game's day to another. The long day has uneven hours (daylight/clock.js); a plain one is even.
import { C } from '../../../../core.js';
import { DAY_SECONDS, secondsBetween } from '../../../../rendering/daylight/clock.js';
export const seconds = (from, to) => (C.DAY_LENGTH === DAY_SECONDS ? secondsBetween(from, to) : ((to - from + 24) % 24) * C.DAY_LENGTH / 24);
