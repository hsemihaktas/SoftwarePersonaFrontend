export function validateBoard(board) {
  const fail = () => { throw new Error('Geçersiz pano dosyası. Sütunları ve başvuru verilerini kontrol edin.'); };
  if (!board || !Array.isArray(board.columns) || !board.cards || typeof board.cards !== 'object' || Array.isArray(board.cards)) fail();
  const seen = new Set(), columns = new Set();
  for (const col of board.columns) {
    if (!col || typeof col.id !== 'string' || columns.has(col.id) || typeof col.title !== 'string' || !col.title.trim() || !Array.isArray(col.cardIds) || (col.wipLimit != null && (!Number.isInteger(col.wipLimit) || col.wipLimit <= 0))) fail();
    if (col.kind != null && !["active","interview","offer","rejected"].includes(col.kind)) fail();
    columns.add(col.id);
    for (const id of col.cardIds) {
      if (typeof id !== 'string' || seen.has(id) || !Object.hasOwn(board.cards,id) || board.cards[id]?.columnId !== col.id) fail();
      seen.add(id);
    }
  }
  for (const [id,c] of Object.entries(board.cards)) {
    if (!c || c.id !== id || !seen.has(id) || !['company','position'].every(k => typeof c[k] === 'string' && c[k].trim()) || !['low','medium','high'].includes(c.priority) || !Array.isArray(c.labels) || !c.labels.every(l => typeof l === 'string') || !Number.isFinite(c.salary) || c.salary < 0) fail();
    if (!['createdAt','columnEnteredAt'].every(k => typeof c[k] === 'string' && Number.isFinite(Date.parse(c[k])))) fail();
    if (!['link','notes','interviewDate'].every(k => typeof c[k] === 'string')) fail();
    if (c.link) { try {const url=new URL(c.link);if(!['http:','https:'].includes(url.protocol)) fail();}catch{fail();} }
    if (c.interviewDate && (!/^\d{4}-\d{2}-\d{2}$/.test(c.interviewDate) || !Number.isFinite(Date.parse(c.interviewDate)) || new Date(c.interviewDate).toISOString().slice(0,10) !== c.interviewDate)) fail();
    if (c.subtasks != null && (!Array.isArray(c.subtasks) || !c.subtasks.every(s => s && typeof s.id === 'string' && typeof s.text === 'string' && typeof s.done === 'boolean'))) fail();
  }
  if (board.activity != null && (!Array.isArray(board.activity) || !board.activity.every(a => a && typeof a.id === 'string' && typeof a.text === 'string' && Number.isFinite(Date.parse(a.at))))) fail();
  return board;
}
