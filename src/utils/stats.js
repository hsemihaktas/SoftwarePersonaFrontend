import { getStageKind } from './stages.js';
import { getDaysInColumn } from './dates.js';

export function calculateStats(board) {
  const cards = Object.values(board.cards);
  const total = cards.length;
  const offers = new Set(board.columns.filter(c => getStageKind(c) === 'offer').map(c => c.id));
  const rejected = new Set(board.columns.filter(c => getStageKind(c) === 'rejected').map(c => c.id));
  const offered = cards.filter(c => offers.has(c.columnId)).length;
  const priorityData = [['high','Yüksek'],['medium','Orta'],['low','Düşük']].map(([priority,name]) => ({name, value:cards.filter(c => c.priority === priority).length})).filter(c => c.value > 0);
  const shares = priorityData.map(d => total ? d.value / total * 100 : 0);
  const percentages = shares.map(Math.floor);
  const order = shares.map((value,index) => ({index,remainder:value-Math.floor(value)})).sort((a,b)=>b.remainder-a.remainder);
  for(let i=0,remaining=total ? 100-percentages.reduce((a,b)=>a+b,0) : 0;i<remaining;i++) percentages[order[i].index]++;
  priorityData.forEach((d,i)=>{d.percent=percentages[i];});
  return {
    total,
    interviews: cards.filter(c => board.columns.some(col => col.id === c.columnId && getStageKind(col) === "interview")).length,
    active: cards.filter(c => !rejected.has(c.columnId)).length,
    offered,
    conversionRate: total ? Math.round(offered / total * 100) : 0,
    colData: board.columns.map(c => ({name:c.title, count:c.cardIds.length})),
    priorityData,
    avgDaysData: board.columns.map(col => {
      const entries = col.cardIds.map(id => board.cards[id]).filter(Boolean);
      return { name:col.title, days:entries.length ? Math.round(entries.reduce((sum,c) => sum + getDaysInColumn(c.columnEnteredAt),0)/entries.length*10)/10 : 0 };
    }),
  };
}
