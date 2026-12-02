// The letter bag and the rack: 60 letters a round, 7 on the rack, refilled from the bag
// as words are played. A tile is { letter, wild, used }: a wild tile shows a star and plays
// as any letter the player types.
import { BAG_COUNTS, RACK_SIZE } from './config.js';

/** A shuffled bag of the round's 60 letters, from BAG_COUNTS. */
export function buildBag(random) {
  const letters = [];
  for (const [letter, count] of Object.entries(BAG_COUNTS)) {
    for (let index = 0; index < count; index += 1) letters.push(letter);
  }
  for (let index = letters.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [letters[index], letters[swap]] = [letters[swap], letters[index]];
  }
  return letters;
}

/** Draw `size` tiles off the bag into a fresh rack. */
export function drawRack(bag, size) {
  const rack = [];
  while (rack.length < size && bag.length > 0) {
    rack.push({ letter: bag.pop(), wild: false, used: false });
  }
  return rack;
}

/** Top the rack back up to 7 tiles from the bag. */
export function refillRack(state) {
  while (state.rack.length < RACK_SIZE && state.bag.length > 0) {
    state.rack.push({ letter: state.bag.pop(), wild: false, used: false });
  }
}

/**
 * Stage a fixed rack (screenshot scenes only): the named letters become the rack, each one
 * taken out of the bag where it is there, so the letters-left count stays honest.
 */
export function stageRack(state, letters) {
  state.current = [];
  state.rack = letters.map((letter) => ({ letter, wild: letter === '★', used: false }));
  for (const letter of letters) {
    if (letter === '★') continue;
    const at = state.bag.indexOf(letter);
    if (at !== -1) state.bag.splice(at, 1);
  }
}
