import { randomInt } from 'node:crypto';
import { spaceRules } from '../src/net/spaceRules.js';

export const {gameMessage,stopGame}=spaceRules(randomInt);
