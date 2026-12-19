import { q, one } from "./db";
// Right-to-erasure: removes personal data but keeps anonymised order rows needed for accounting.
export async function eraseUser(id) {
  const u = await one("SELECT id FROM users WHERE id=$1", [id]); if (!u) return;
  await q("DELETE FROM files WHERE owner_id=$1 AND kind IN ('cv','upload')", [id]);
  await q("DELETE FROM hr_opened WHERE user_id=$1", [id]);
  await q("UPDATE applications SET name='Deleted user', email='', phone='', file_id=NULL, answers='{}' WHERE user_id=$1", [id]);
  await q("UPDATE orders SET email='deleted-' || id || '@deleted.local', name='', phone='', intake='{}' WHERE user_id=$1", [id]);
  await q("UPDATE users SET email='deleted-' || id || '@deleted.local', name='Deleted user', phone='', org='', sector='', pw_hash='', oauth='', meta='{}', active=FALSE, code='' WHERE id=$1", [id]);
}
export async function exportUser(id) {
  const [user, orders, apps, files] = await Promise.all([
    one("SELECT id,email,name,phone,role,sector,org,meta,created_at,last_login FROM users WHERE id=$1", [id]),
    q("SELECT id,title,amount_aed,discount_aed,status,created_at FROM orders WHERE user_id=$1", [id]),
    q("SELECT a.id,a.job_id,a.status,a.created_at FROM applications a WHERE a.user_id=$1", [id]),
    q("SELECT id,name,kind,size,created_at FROM files WHERE owner_id=$1", [id]),
  ]);
  return { exported_at: new Date().toISOString(), user, orders, applications: apps, files };
}
