import { statusLabel, type ProjectStatus } from '../data/content';

type StatusChipProps = {
  status: ProjectStatus;
  /** What the status rests on — "In service since November 2026". */
  note?: string;
  className?: string;
};

/** The mark beside each label. Shape carries the meaning, so the chip reads
 *  without colour: filled for live, ringed for delivered, half for work in
 *  progress, dashed for a concept. */
function Mark({ status }: { status: ProjectStatus }) {
  const base = 'relative inline-block h-2 w-2 shrink-0 rounded-full';
  if (status === 'live') {
    return (
      <span aria-hidden="true" className={`${base} bg-white shadow-[0_0_0_3px_rgba(255,255,255,0.18)]`} />
    );
  }
  if (status === 'completed') {
    return <span aria-hidden="true" className={`${base} border border-white/80`} />;
  }
  if (status === 'in-development') {
    return (
      <span aria-hidden="true" className={`${base} overflow-hidden border border-white/80`}>
        <span className="absolute inset-y-0 left-0 w-1/2 bg-white/80" />
      </span>
    );
  }
  return <span aria-hidden="true" className={`${base} border border-dashed border-white/80`} />;
}

/**
 * A project's status, stated wherever the project appears.
 *
 * Nothing on the site is left to be assumed finished or launched: a live
 * product, a delivered client project, work in progress and a concept each say
 * so, in the same place and the same words everywhere.
 */
export default function StatusChip({ status, note, className }: StatusChipProps) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs uppercase tracking-[0.2em] ${className ?? ''}`}>
      <Mark status={status} />
      <span className="font-medium text-white">{statusLabel[status]}</span>
      {note && <span className="normal-case tracking-normal text-white/60">{note}</span>}
    </p>
  );
}
