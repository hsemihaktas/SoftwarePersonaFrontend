import { useCalendarDay } from "../hooks/useCalendarDay";
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Briefcase, TrendingUp, Trophy, Percent, LayoutDashboard, ChartNoAxesCombined, Clock3, Info } from 'lucide-react';
import { useBoard } from '../hooks/useBoard';
import { useTheme } from '../hooks/useTheme';
import ThemeToggle from '../components/ThemeToggle';
import { calculateStats } from '../utils/stats';

const COLORS = ['#6273df', '#a58ad4', '#55a990', '#cc8895'];
const PRIORITIES = { 'Yüksek': '#6273df', 'Orta': '#a58ad4', 'Düşük': '#83bba9' };

export default function StatsPage() {
  useCalendarDay();
  const { board } = useBoard();
  const { theme, toggle } = useTheme();
  const { total, active, offered, conversionRate, colData, priorityData, avgDaysData } = calculateStats(board);
  const maxDays = Math.max(1, ...avgDaysData.map(d => d.days));
  const hasWaiting = avgDaysData.some(d => d.days > 0);
  const summary = [
    { label:'Toplam başvuru', value:total, detail:'Panondaki tüm başvurular', Icon:Briefcase },
    { label:'Aktif süreç', value:active, detail:'Reddedilmeyen başvurular', Icon:TrendingUp },
    { label:'Alınan teklif', value:offered, detail:'Teklif aşamasındaki başvurular', Icon:Trophy },
    { label:'Teklif oranı', value:`%${conversionRate}`, detail:`${total} başvurudan ${offered} teklif`, Icon:Percent },
  ];
  return (
    <div className="analytics-page">
      <header className="analytics-header">
        <div className="analytics-nav">
          <Link to="/" className="analytics-brand" aria-label="JobTrack ana sayfa"><span>J</span>JobTrack</Link>
          <nav aria-label="Ana gezinme">
            <Link to="/"><LayoutDashboard size={16}/>Pano</Link>
            <Link to="/stats" aria-current="page"><ChartNoAxesCombined size={16}/>İstatistikler</Link>
          </nav>
          <div className="analytics-theme"><ThemeToggle theme={theme} toggle={toggle}/></div>
        </div>
      </header>
      <main className="analytics-main">
        <section className="analytics-heading">
          <div><p className="eyebrow">KARİYERİNE GENEL BAKIŞ</p><h1>Sürecini daha net gör.</h1><p>Başvuruların, önceliklerin ve sıradaki fırsatların.</p></div>
          <span className="analytics-period">Tüm başvurular</span>
        </section>
        <section className="analytics-summary" aria-label="Başvuru özeti">
          {summary.map(({label,value,detail,Icon},i) => <article key={label}>
            <div className="metric-label"><span>{label}</span><Icon size={18} style={{color:COLORS[i]}}/></div>
            <strong>{value}</strong><p>{detail}</p>
          </article>)}
        </section>
        {total === 0 && <div className="analytics-notice" role="status"><Info size={18}/><p>Henüz başvuru yok. <Link to="/">Panodan ilk başvurunu ekle.</Link></p></div>}
        <div className="analytics-charts">
          <section className="analytics-panel">
            <div className="panel-heading"><div><h2>Başvuruların hangi aşamada?</h2><p>İlk başvurudan sonuca, sürecinin dağılımı.</p></div><span className="panel-icon"><LayoutDashboard size={19}/></span></div>
            <div className="stage-chart" role="list" aria-label="Aşamalara göre başvuru sayıları">
              {colData.map((d,i) => <div className="stage-row" role="listitem" key={board.columns[i].id}>
                <div className="stage-label"><span>{d.name}</span><strong>{d.count}<small>başvuru</small></strong></div>
                <div className="chart-track"><div style={{width:`${total ? d.count / total * 100 : 0}%`, background:COLORS[i%COLORS.length]}}/></div>
              </div>)}
              {!colData.length && <p className="chart-empty">Panona sütun eklediğinde aşamalar burada görünür.</p>}
            </div>
            <p className="panel-footnote">Çubuklar toplam başvurular içindeki payı gösterir.</p>
          </section>
          <section className="analytics-panel">
            <div className="panel-heading"><div><h2>Öncelik dağılımı</h2><p>Odağını en önemli fırsatlara yönelt.</p></div><span className="panel-icon"><ChartNoAxesCombined size={19}/></span></div>
            <div className="priority-layout">
              <div className="priority-donut">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart><Pie data={total ? priorityData : [{name:'Başvuru yok',value:1}]} dataKey="value" innerRadius={72} outerRadius={94} paddingAngle={total ? 4 : 0} cornerRadius={5} stroke="none" isAnimationActive={false}>
                    {(total ? priorityData : [{name:'Başvuru yok'}]).map(d=><Cell key={d.name} fill={PRIORITIES[d.name] || '#e8ecf3'}/>)}
                  </Pie>{total > 0 && <Tooltip content={({active,payload}) => active && payload?.length ? <div className="analytics-tooltip">{payload[0].name}: {payload[0].value} başvuru</div> : null}/>}</PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><strong>{total}</strong><span>başvuru</span></div>
              </div>
              <ul className="priority-legend">{Object.entries(PRIORITIES).map(([name,color]) => {
                const count=priorityData.find(d=>d.name===name)?.value || 0;
                return <li key={name}><span className="legend-label"><i style={{background:color}}/>{name}</span><strong>{count}</strong><small>%{total ? (priorityData.find(d=>d.name===name)?.percent || 0):0}</small></li>;
              })}</ul>
            </div>
            <p className="panel-footnote">Yüzdeler toplamı %100 olacak şekilde yuvarlanır.</p>
          </section>
        </div>
        <section className="analytics-panel waiting-panel">
          <div className="panel-heading"><div><h2>Aşamalarda bekleme süresi</h2><p>Başvurularının mevcut aşamada geçirdiği ortalama gün sayısı.</p></div><span className="panel-icon"><Clock3 size={19}/></span></div>
          {!hasWaiting && <div className="waiting-notice"><Clock3 size={22}/><div><strong>{total ? 'Henüz bekleme süresi oluşmadı' : 'Sürecin burada şekillenecek'}</strong><p>{total ? 'Başvuruların mevcut aşamalarında ortalama bekleme süresi 0 gün. Günler geçtikçe bu alan güncellenir.' : 'Başvuru eklediğinde her aşamada ne kadar süredir beklediğini burada görebilirsin.'}</p></div></div>}
          <div className="waiting-grid">{avgDaysData.map((d,i)=><div className="waiting-stage" key={board.columns[i].id}><span>{d.name}</span><strong>{colData[i].count ? d.days.toLocaleString('tr-TR') : '—'}<small>{colData[i].count ? 'gün' : 'başvuru yok'}</small></strong>{hasWaiting && <div className="chart-track"><div style={{width:`${d.days/maxDays*100}%`,background:COLORS[i%COLORS.length]}}/></div>}</div>)}</div>
          <p className="panel-footnote"><Info size={14}/>Bir başvuruyu başka aşamaya taşıdığında, o başvurunun bekleme süresi yeniden başlar.</p>
        </section>
        <p className="analytics-footer">Veriler doğrudan panondan hesaplanır. Teklif oranı = teklif sayısı / toplam başvuru.</p>
      </main>
    </div>
  );
}
