import { analyze, AXES } from './assets/genmark.js';
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN } from './data/samples.js';
for (const [name, s] of [['bad',SAMPLE_BAD_KO],['clean',SAMPLE_CLEAN_KO],['badEN',SAMPLE_BAD_EN]]) {
  const r = analyze(s);
  console.log(name, r.ok, r.score, r.grade, 'rows', r.stats.rows, 'findings', r.findings.length, 'H/M/L', r.stats.highCount, r.stats.medCount, r.stats.lowCount, 'avg', r.stats.avgRow, 'worst', r.stats.worst?.score);
  console.log(' axes', Object.fromEntries(AXES.map(a=>[a.key,r.axes[a.key]])));
  console.log(' codes', r.findings.map(f=>f.code+':'+f.rows.join('/')).join(' | '));
}
