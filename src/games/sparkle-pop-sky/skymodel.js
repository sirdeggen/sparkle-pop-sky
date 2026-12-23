// My Sky is a pure function of the save: nothing about it is stored separately.
import { phaseOfDate } from './moon.js';

/** Elements of My Sky for a save: [{ id, kind, ...data }]. Chapters not made leave plain night. */
export function skyModel(save, today = new Date()) {
  const done = new Set(save.story.done);
  const els = [];
  const has = (id) => done.has(id);
  const lit = has('p04') ? 5 : has('p03') ? 4 : has('p02') ? 3 : has('p01') ? 1 : 0;
  if (has('p01')) els.push({ id: 'hill', kind: 'hill', lit, tell: 'lantern', vars: { n: has('p03') ? 10 : 4 } });
  const ribbons = [];
  if (has('p05')) ribbons.push({ id: 'ribbon.p05', color: '#FFF05A', tell: 'ribbon.p05' });
  if (has('p06')) ribbons.push({ id: 'ribbon.p06', color: '#FF8FA8', tell: 'ribbon.p06' });
  if (has('p07')) ribbons.push({ id: 'ribbon.p07', color: '#7AE6F2', wheel: true, tell: 'ribbon.p07' });
  if (has('p08')) ribbons.push({ id: 'ribbon.p08', color: '#4DE08A', strands: ['#FF4D5E', '#4DE08A', '#4D7CFF'], tell: 'ribbon.p08' });
  if (ribbons.length) els.push({ id: 'aurora', kind: 'aurora', ribbons });
  if (has('p08')) els.push({ id: 'jetty', kind: 'jetty', tell: 'ribbon.p08' });
  const chart = [];
  if (has('p09')) chart.push('cassiopeia');
  if (has('p10')) chart.push('polaris');
  if (has('p11')) chart.push('dipper');
  if (has('p16')) chart.push('greatthread');
  if (chart.length) els.push({ id: 'chart', kind: 'chart', parts: chart });
  if (has('p15')) els.push({ id: 'orion', kind: 'orion', tell: 'orion' });
  if (has('p12')) els.push({ id: 'moons', kind: 'moons', string: !has('p14'), lamp: has('p13'), ring: has('p14'), tonight: has('p14') ? phaseOfDate(today) : null });
  if (has('p17')) els.push({ id: 'bridge', kind: 'bridge', tell: 'bridge' });
  const ch = save.story.choices;
  for (const n of [1, 2, 3, 4]) if (ch[`c${n}`]) els.push({ id: `mark${n}`, kind: 'mark', chapter: n, choice: ch[`c${n}`] });
  if (save.sky.own) els.push({ id: 'own', kind: 'own', picture: save.sky.own, tell: 'own' });
  const old = Math.min(30, save.legacy.skies);
  if (old > 0) els.push({ id: 'old', kind: 'old', n: old });
  for (const n of save.story.rested) els.push({ id: `window${n}`, kind: 'window', chapter: n });
  return els;
}
