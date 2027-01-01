export const imageKeys = Object.freeze(['general','power-of-attorney','affidavits','hospital','estate','vehicle','consent','business']);
export const homeIcons = Object.freeze(['document','pen','medical','vehicle','business']);
const fields = ['id','name','description','documents','details','priceCents','imageKey','detailIconPath','homeDescription','homeIcon','enabled','featured','displayOrder'];
const validText = (v,max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);
export function validateCatalog(input) {
  if (!input || input.schemaVersion !== 1 || !Array.isArray(input.services) || input.services.length > 100 || Object.keys(input).some(k=>!['schemaVersion','services'].includes(k))) throw new Error('Invalid catalog');
  const ids = new Set(), names = new Set(), orders = new Set();
  for (const s of input.services) {
    if (!s || typeof s !== 'object' || Object.keys(s).length !== fields.length || fields.some(k=>!Object.hasOwn(s,k))) throw new Error('Invalid service fields');
    if (!validText(s.id,64) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s.id) || ids.has(s.id)) throw new Error('Invalid or duplicate service ID');
    if (!validText(s.name,120) || /[\r\n]/.test(s.name) || names.has(s.name.trim().toLowerCase()) || ['legal advice','not sure / other'].includes(s.name.trim().toLowerCase())) throw new Error('Invalid or duplicate service name');
    if (!Number.isSafeInteger(s.priceCents) || s.priceCents < 0 || s.priceCents > 10000000) throw new Error('Invalid price');
    if (!Number.isSafeInteger(s.displayOrder) || s.displayOrder < 1 || orders.has(s.displayOrder)) throw new Error('Invalid display order');
    if (!validText(s.description,2000) || !validText(s.homeDescription,500) || !validText(s.details,2000) || !Array.isArray(s.documents) || s.documents.length > 30 || !s.documents.every(d=>validText(d,200))) throw new Error('Invalid description or documents');
    if (!imageKeys.includes(s.imageKey) || !homeIcons.includes(s.homeIcon) || !validText(s.detailIconPath,2000) || !/^[Mm][MmLlHhVvCcSsQqTtAaZz0-9., +\-]+$/.test(s.detailIconPath)) throw new Error('Invalid media');
    if (typeof s.enabled !== 'boolean' || typeof s.featured !== 'boolean') throw new Error('Invalid visibility');
    ids.add(s.id); names.add(s.name.trim().toLowerCase()); orders.add(s.displayOrder);
  }
  return structuredClone(input);
}
export function visibleServices(catalog) { return validateCatalog(catalog).services.filter(s=>s.enabled).sort((a,b)=>a.displayOrder-b.displayOrder); }
