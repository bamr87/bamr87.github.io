// A career on one time axis: one row per employer, one bar per role, education
// underneath. One hue; the current roles take the stronger step, and the role
// in focus takes the second series colour. Selecting a bar scrolls to that role
// in the list below, which carries everything the bars cannot.
import { useElementSize } from '@mantine/hooks';
import type { Resume } from '../data/types';
import { monthYear } from '../lib/format';
import classes from './CareerTimeline.module.css';

const ym = (s: string) => {
  const [y, m] = s.split('-').map(Number);
  return y + ((m || 1) - 1) / 12;
};

export function CareerTimeline({ resume, selected, onSelect }: { resume: Resume; selected: string | null; onSelect: (id: string) => void }) {
  const { ref, width: measured } = useElementSize();
  const width = Math.max(measured, 640); // below this the chart scrolls sideways instead of crushing its labels
  const now = new Date();
  const end = now.getUTCFullYear() + (now.getUTCMonth() + 1) / 12;
  const start = Math.floor(Math.min(...resume.experience.map((e) => ym(e.startDate)), ...resume.education.map((e) => ym(e.startDate))));

  // One row per employer, in order of each employer's latest start.
  const employers: string[] = [];
  for (const e of [...resume.experience].sort((a, b) => (a.startDate < b.startDate ? 1 : -1))) if (!employers.includes(e.company)) employers.push(e.company);

  const LABEL = 178;
  const ROW = 34;
  const TOP = 24;
  const plotW = width - LABEL - 16;
  const x = (t: number) => LABEL + ((t - start) / (end - start)) * plotW;
  const rows = employers.length + 1;
  const height = TOP + rows * ROW + 12;
  const years: number[] = [];
  for (let y = start; y <= end; y += width < 820 ? 4 : 2) years.push(y);

  return (
    <div className={classes.wrap} ref={ref}>
      <svg width={width} height={height} role="group" aria-label={`Career timeline, ${start} to today: ${resume.experience.length} roles at ${employers.length} employers`}>
        {years.map((y) => (
          <g key={y} aria-hidden>
            <line className={classes.gridLine} x1={x(y)} x2={x(y)} y1={TOP - 4} y2={height - 8} />
            <text className={classes.axisLabel} x={x(y)} y={12} textAnchor="middle">{y}</text>
          </g>
        ))}
        {employers.map((company, row) => {
          const y = TOP + row * ROW + 6;
          return (
            <g key={company}>
              <text className={classes.rowLabel} x={LABEL - 12} y={y + 11} dy="0.32em" textAnchor="end">{company.replace(/ (International|Global Solutions|Industries|LLC|Inc\.)$/, '')}</text>
              {resume.experience.filter((e) => e.company === company).map((e) => {
                const x1 = x(ym(e.startDate));
                const x2 = x(e.endDate ? ym(e.endDate) : end);
                const w = Math.max(6, x2 - x1 - 2); // a 2px gap between touching roles
                return (
                  <g
                    key={e.id}
                    className={classes.role}
                    data-current={e.current}
                    data-on={selected === e.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${e.position}, ${e.company}, ${monthYear(e.startDate)} to ${monthYear(e.endDate)}`}
                    onClick={() => onSelect(e.id)}
                    onKeyDown={(ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        onSelect(e.id);
                      }
                    }}
                  >
                    <title>{`${e.position} · ${monthYear(e.startDate)} to ${monthYear(e.endDate)}`}</title>
                    <rect className={classes.bar} x={x1} y={y} width={w} height={22} rx={4} />
                  </g>
                );
              })}
            </g>
          );
        })}
        <g className={classes.study}>
          <text className={classes.rowLabel} x={LABEL - 12} y={TOP + employers.length * ROW + 17} dy="0.32em" textAnchor="end">Education</text>
          {resume.education.map((e) => {
            const x1 = x(ym(e.startDate));
            const w = Math.max(6, x(ym(e.endDate)) - x1 - 2);
            return (
              <g key={e.id}>
                <title>{`${e.degree}, ${e.field} · ${e.institution} · ${monthYear(e.startDate)} to ${monthYear(e.endDate)}`}</title>
                <rect className={classes.bar} x={x1} y={TOP + employers.length * ROW + 6 + (e.degree === 'Study Abroad' ? 14 : 0)} width={w} height={e.degree === 'Study Abroad' ? 8 : 22} rx={4} />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
