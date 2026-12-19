import { createInterface } from 'node:readline';
import { readFileSync } from 'node:fs';
const { rules } = JSON.parse(readFileSync(new URL('./alerts.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
const histories = new Map();
for await (const line of createInterface({ input: process.stdin })) {
  let entry;
  try { entry = JSON.parse(line); } catch { continue; }
  const rule = rules.find(r => r.event === entry.event);
  if (!rule) continue;
  const now = Date.now(), cutoff = now - rule.withinSeconds * 1000;
  const history = (histories.get(rule.event) || []).filter(time => time > cutoff);
  history.push(now);
  if (history.length >= rule.count) {
    console.error(JSON.stringify({ time: new Date(now).toISOString(), alert: rule.event, severity: rule.severity, action: rule.action }));
    histories.delete(rule.event);
  } else histories.set(rule.event, history);
}
