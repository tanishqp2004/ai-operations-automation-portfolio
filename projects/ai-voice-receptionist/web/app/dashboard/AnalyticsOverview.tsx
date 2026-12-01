"use client";

type AnalyticsAppointment = {
  starts_at: string;
  status: string;
  services: { name: string }[] | null;
};

function percent(value: number, total: number) {
  return total ? Math.round((value / total) * 100) : 0;
}

export default function AnalyticsOverview({
  appointments,
  timezone
}: {
  appointments: AnalyticsAppointment[];
  timezone: string;
}) {
  const completed = appointments.filter((item) => item.status === "completed").length;
  const cancelled = appointments.filter((item) => item.status === "cancelled").length;
  const noShows = appointments.filter((item) => item.status === "no_show").length;
  const active = appointments.filter((item) => ["pending", "confirmed"].includes(item.status)).length;
  const resolvedAppointments = completed + cancelled + noShows;
  const attendedOrMissed = completed + noShows;
  const completionRate = percent(completed, resolvedAppointments);
  const cancellationRate = percent(cancelled, appointments.length);
  const noShowRate = percent(noShows, attendedOrMissed);

  const dateKey = (date: Date) => new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit"
  }).format(date);
  const chartDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = dateKey(date);
    return {
      key,
      label: new Intl.DateTimeFormat("en-IN", { timeZone: timezone, weekday: "short" }).format(date),
      count: appointments.filter((item) => dateKey(new Date(item.starts_at)) === key).length
    };
  });
  const maxDaily = Math.max(1, ...chartDays.map((day) => day.count));
  const services = new Map<string, number>();
  for (const appointment of appointments) {
    const name = appointment.services?.[0]?.name || "Unassigned service";
    services.set(name, (services.get(name) || 0) + 1);
  }
  const popular = [...services.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const topServiceCount = Math.max(1, ...popular.map(([, count]) => count));

  return (
    <section className="section" aria-labelledby="analytics-heading">
      <div className="sectionhead" style={{marginBottom:12}}>
        <div>
          <div className="eyebrow">Clinic performance</div>
          <h2 id="analytics-heading" style={{font:"700 20px Manrope",margin:"5px 0"}}>Analytics overview</h2>
          <p className="muted" style={{margin:"4px 0 0"}}>Appointment activity over the last 30 days · Clinic local time ({timezone})</p>
        </div>
        <span className="pill">Last 30 days</span>
      </div>
      <div className="grid" style={{gridTemplateColumns:"repeat(4,minmax(0,1fr))"}}>
        <div className="card"><div className="label">Total appointments</div><div className="stat">{appointments.length}</div><div className="label">Scheduled in this period</div></div>
        <div className="card"><div className="label">Completion rate</div><div className="stat">{completionRate}%</div><div className="label">{completed} completed · resolved only</div></div>
        <div className="card"><div className="label">Cancellation rate</div><div className="stat">{cancellationRate}%</div><div className="label">{cancelled} cancelled</div></div>
        <div className="card"><div className="label">No-show rate</div><div className="stat">{noShowRate}%</div><div className="label">{noShows} marked as no-show</div></div>
      </div>
      <div className="grid" style={{gridTemplateColumns:"1.2fr .8fr",marginTop:16}}>
        <div className="card">
          <div className="sectionhead"><h2>Daily appointment volume</h2><span className="label">Last 7 days</span></div>
          {appointments.length === 0 ? <p className="muted">No appointment activity in this period yet. New bookings will appear here.</p> : (
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,minmax(0,1fr))",gap:10,alignItems:"end",height:174,paddingTop:12}}>
              {chartDays.map((day) => (
                <div key={day.key} style={{display:"flex",height:"100%",flexDirection:"column",alignItems:"center",justifyContent:"flex-end",gap:7}}>
                  <strong style={{fontSize:12}}>{day.count}</strong>
                  <div title={day.count + " appointments"} style={{width:"100%",maxWidth:34,height:Math.max(5,(day.count/maxDaily)*112),background:"var(--green)",borderRadius:"7px 7px 3px 3px",opacity:day.count ? 1 : .16}}/>
                  <span className="label">{day.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card">
          <div className="sectionhead"><h2>Popular services</h2><span className="label">By bookings</span></div>
          {popular.length === 0 ? <p className="muted">Service popularity will appear once appointments are booked.</p> : (
            <div style={{display:"grid",gap:15}}>
              {popular.map(([name,count]) => (
                <div key={name}>
                  <div style={{display:"flex",justifyContent:"space-between",gap:8,fontSize:12,marginBottom:6}}><strong>{name}</strong><span className="muted">{count}</span></div>
                  <div style={{height:7,borderRadius:99,background:"var(--paper)",overflow:"hidden"}}><div style={{height:"100%",width:(count/topServiceCount*100)+"%",background:"var(--green)",borderRadius:99}}/></div>
                </div>
              ))}
            </div>
          )}
          <p className="muted" style={{marginTop:18}}>Active upcoming appointments: <strong>{active}</strong></p>
        </div>
      </div>
      <p className="muted" style={{marginTop:8}}>Rates use all appointments scheduled in the selected 30-day period. They are operational indicators, not clinical outcomes.</p>
    </section>
  );
}
