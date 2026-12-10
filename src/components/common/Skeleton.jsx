export default function Skeleton({ rows = 5 }) {
  return (
    <div className="skelgroup" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => <div key={i} className="skel" style={{ width: `${100 - (i % 3) * 12}%` }} />)}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="stack" aria-busy="true" aria-label="Loading dashboard">
      <div className="cards">{Array.from({ length: 5 }, (_, i) => <div key={i} className="skel tall" />)}</div>
      <div className="grid2"><div className="skel chart" /><div className="skel chart" /></div>
    </div>
  );
}
