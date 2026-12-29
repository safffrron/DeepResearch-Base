import { tag } from '../explore.js';
import { num } from '../kit.js';
import { centred, exhibit, nameOf, sign } from '../waymarks.js';
import { sheets, board, pct, h } from '../press.js';
export function judge(e) {
  return {real:1/(2-e), js:h(e/2)-h(e)/2};
}
export default function(fig) {
  let sample, guess, score = 0, turns = 0, settings;
  function deal() {
    sample = {shop: Math.random() < .5, index: Math.floor(Math.random() * 4), draw: Math.random()};
    guess = null;
  }
  exhibit(fig, 236, (c, w, h, [k], [what]) => {
    const e = k / 100, {real, js} = judge(e), blind = what === 'one';
    if (settings !== what + k) {
      settings = what + k;
      score = turns = 0;
      deal();
    }
    const wrong = !sample.shop && sample.draw < e;
    const card = sheets[sample.index + (wrong ? 4 : 0)];
    const hidden = blind && guess === null;
    const description = nameOf(card) + (hidden ? ', border hidden' : card[2] > 0 ? ', solid border' : ', dashed border');
    const accuracy = blind ? .5 : (1 + e) / 2;
    const verdict = guess === null ? 'Where did it come from?' :
      (guess === sample.shop ? 'Correct' : 'Miss') + ' · ' + (sample.shop ? 'shop' : 'generator') + (wrong ? ' · wrong border' : ' · legal');
    centred(c, verdict, w / 2, 15, 'ink-strong', 14);
    (hidden ? sign : board)(c, card, w / 2, 82, 61);
    centred(c, description, w / 2, 145);
    centred(c, 'You got ' + score + ' of ' + turns + ' right', w / 2, 171, 'ink-strong');
    tag(c, 'Judge ' + pct(accuracy), w * .25, 207, Math.min(145, w * .47), 'one');
    tag(c, 'All clues ' + pct((1 + e) / 2), w * .75, 207, Math.min(145, w * .47), 'three');
    return '<b>' + verdict + '</b> · ' + description + '. ' + score + ' correct in ' + turns + ' tries. ' +
      (blind ? 'Before the reveal, either source has probability ½.' :
       'Chance of shop given a legal sign <b>' + pct(real) + '</b>. ' + (e ? 'A wrong border proves generation.' : 'A wrong border is impossible.')) +
      ' Best accuracy with these clues <b>' + pct(accuracy) + '</b>. Best game value <b>' + num(-2 + (blind ? 0 : 2 * js), 3) +
      '</b> bits. True Jensen–Shannon divergence <b>' + num(js, 3) + '</b> bits.';
  }, {
    format: [v => v + '%'],
    action(i) {
      if (i === 2) return deal();
      if (guess !== null) return;
      guess = i === 0;
      score += Number(guess === sample.shop);
      turns++;
    }
  });
}
