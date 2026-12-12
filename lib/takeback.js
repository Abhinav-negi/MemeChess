/**
 * Plies a takeback removes so `myColor` is to move again with their last move undone:
 * one if the opponent hasn't replied yet, two if they have. 0 when there's nothing to take back.
 */
export function takebackPlies(game, myColor) {
  const plies = game.turn() === myColor ? 2 : 1;
  return game.history().length >= plies ? plies : 0;
}
