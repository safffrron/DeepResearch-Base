// Inspect all five trials. Within a column the runs are paired by seed.
import { color, line, num, say } from '../kit.js';
import { dot } from '../plane.js';
import { trials } from '../sign-weights.js';
import { centred, exhibit, mean } from '../waymarks.js';

export function summary(values) {
  const centre = mean(values);
  return [centre, Math.sqrt(values.reduce((s, x) => s + (x - centre) ** 2, 0) / (values.length - 1))];
}
const rows = ['Untrained', 'Keep both', 'New ink', 'New direction', 'New ink & tag'];
export default function (fig) {
  let paired = false;
  exhibit(fig, 290, (c, w, h, _, [attribute, level]) => {
    const task = attribute === 'tag' ? 6 : Number(level) + Number(attribute);
    fig.querySelectorAll('.seg')[1].querySelectorAll('button').forEach((b) => { b.disabled = task === 6; });
    if (paired) {
      const deltas = trials.noTag.map((row,j) => row[task] - trials.direction[j][task]);
      const [avg, sd] = summary(deltas);
      const X = v => 47 + v * (w - 116) / 100;
      centred(c, 'Blue keeps the tag. Amber redraws it.', w/2, 14, 'ink-2', w < 300 ? 11 : 12);
      for (const v of [0,50,100]) {
        c.strokeStyle = color('panel-2'); c.lineWidth = 1;
        line(c,[X(v),35],[X(v),242]);
        centred(c, v+'%', X(v), 253);
      }
      deltas.forEach((d,j) => {
        const y = 54 + j*42, start = X(trials.direction[j][task]), end = X(trials.noTag[j][task]);
        say(c,'Seed '+j,1,y,{size:11});
        c.strokeStyle = color('ink-3'); c.lineWidth = 1.7; line(c,[start,y],[end,y]);
        dot(c,[start,y],color('one'),{r:5});
        dot(c,[end,y],color('two'),{r:3.5});
        say(c,(d>0?'+':'')+num(d,1),w-3,y,{align:'right',ink:'ink-2'});
      });
      centred(c,'Change in percentage points at right',w/2,277,'ink-2',11);
      return 'Paired changes in percentage points, seeds 0 to 4. ' + deltas.map(v=>num(v,1)).join(', ') +
        '. Mean <b>'+num(avg,2)+'</b>, sample standard deviation <b>'+num(sd,2)+'</b>.';
    }
    const X = (v) => 96 + v * (w - 112) / 100;
    const chance = task === 6 ? 100 / 32 : 50;
    c.strokeStyle = color('ink-3'); c.setLineDash([2, 3]); line(c, [X(chance), 16], [X(chance), 239]); c.setLineDash([]);
    const results = Object.values(trials).map((runs, i) => {
      const y = 31 + i * 46, values = runs.map((r) => r[task]);
      say(c, rows[i], 1, y, { size: 12 });
      c.fillStyle = color('panel-2'); c.fillRect(X(0), y - 1, X(100) - X(0), 2);
      values.forEach((v, j) => dot(c, [X(v), y + (j - 2) * 6], color('one'), { r: 2.8 }));
      const [m, sd] = summary(values);
      c.strokeStyle = color('two'); c.lineWidth = 2; line(c, [X(m), y - 16], [X(m), y + 16]);
      return '<span class="nb">' + num(m, 1) + ' ± ' + num(sd, 1) + '</span>';
    });
    [0, 25, 50, 75, 100].forEach((p) => centred(c, String(p), X(p), 250, 'ink-2', 11));
    centred(c, task === 6 ? 'Match in 32 using the final code (%)' : 'Correct on new signs (%)', w / 2, 277);
    return (task === 6 ? 'Matching always uses the final code. ' : '') + 'Mean ± sample standard deviation, in row order. <b>' + results.join(' · ') + '</b>.';
  }, {action: i => { paired = i === 0; }});
}
