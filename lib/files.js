import { one } from "./db";
export const MAX_FILE = 4 * 1024 * 1024;
export const CV_EXT = /\.(pdf|doc|docx)$/i;
export async function saveFile(file, { owner = null, order = null, kind = "upload", ext = CV_EXT } = {}) {
  if (!file || !file.size) return null;
  if (file.size > MAX_FILE) throw new Error("الحد الأقصى لحجم الملف 4 ميغابايت");
  if (ext && !ext.test(file.name)) throw new Error("الصيغ المقبولة: PDF أو DOC أو DOCX");
  const buf = Buffer.from(await file.arrayBuffer());
  const r = await one("INSERT INTO files(name,mime,size,data,owner_id,order_id,kind) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id", [file.name.slice(0, 150), file.type || "application/octet-stream", buf.length, buf, owner, order, kind]);
  return r.id;
}
