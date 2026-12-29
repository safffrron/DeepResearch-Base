// A controlled counterfactual. The four readers are rules, not fitted networks.
import { direction, exhibit, sign } from '../waymarks.js';
import { label, pin, tag, tile } from '../explore.js';

const rules = ['Follow the mark', 'Always say right', 'Read the arrow', 'Reverse the arrow'];

export function testPair(i, swap) {
  const answers = [-1, 1].map(d => [swap ? -d : d, 1, d, -d][i]);
  const correct = [answers[0] === -1, answers[1] === 1];
  return {answers, correct, changed: answers[0] !== answers[1], both: correct.every(Boolean)};
}

export default function(fig) {
  let swap = false, ink = 1, revealed = false, last;
  const reveal = fig.querySelectorAll('.button')[2];
  exhibit(fig, 282, (c, w, h, _, [i]) => {
    if (last !== i) { last = i; revealed = false; }
    const {answers, correct, changed, both} = testPair(i, swap);
    label(c, 'Which way does it point?', w/2, 15, 'ink-strong', 15);
    for (const [j,d] of [-1,1].entries()) {
      const x = (j+.5)*w/2, r = Math.min(62, w*.19);
      tile(c,x-r-3,77-r*.7-3,2*r+6,1.4*r+6,'ink-3',.22,8);
      sign(c,[d,ink],x,77,r);
      pin(c,x+(swap?-d:d)*.8*r,77-.51*r,'ink-strong',3.5);
      tag(c, direction(answers[j]) + (correct[j] ? '  ✓' : '  ×'), x, 161, 85, correct[j] ? 'three' : 'four');
    }
    label(c, 'Answer flips   ' + (changed ? 'yes' : 'no'), w/2, 200);
    label(c, 'Pair passes   ' + (both ? 'yes' : 'no'), w/2, 222);
    reveal.textContent = revealed ? 'Hide rule' : 'Reveal rule';
    label(c, revealed ? rules[i] : 'What would you change next?', w/2, 259, 'ink-strong', 14);
    return 'Left arrow, right arrow. Marks ' + (swap ? 'oppose' : 'follow') + ' the arrows. Reader ' +
      'ABCD'[i] + ' says <b>' + answers.map(direction).join(', ') + '</b>. ' +
      correct.filter(Boolean).length + ' of 2 correct. ' + (revealed ? rules[i] + '.' : '');
  }, {action(i) {
    if (i === 0) swap = !swap;
    if (i === 1) ink *= -1;
    if (i === 2) revealed = !revealed;
  }});
}
