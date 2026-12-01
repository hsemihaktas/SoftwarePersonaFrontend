export const STAGE_KINDS = { active: 'Başvuru / Diğer aktif süreç', interview: 'Test / Mülakat', offer: 'Teklif', rejected: 'Reddedildi' };
export function getStageKind(column) {
  return column.kind || ({'col-2':'interview','col-3':'offer','col-4':'rejected'}[column.id] || 'active');
}
