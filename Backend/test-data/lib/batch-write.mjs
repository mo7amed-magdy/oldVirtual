/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} collection
 * @param {Array<Record<string, unknown>>} rows
 * @param {{ merge?: boolean }} [options]
 */
export async function batchSetCollection(db, collection, rows, options = {}) {
  const merge = options.merge === true;
  const chunkSize = 400;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const batch = db.batch();
    const slice = rows.slice(i, i + chunkSize);
    for (const row of slice) {
      const id = typeof row.id === "string" ? row.id : "";
      if (!id) continue;
      const ref = db.collection(collection).doc(id);
      batch.set(ref, row, merge ? { merge: true } : undefined);
    }
    await batch.commit();
  }
}

/**
 * @param {import("firebase-admin/firestore").Firestore} db
 * @param {string} collection
 * @param {string[]} ids
 */
export async function batchDeleteIds(db, collection, ids) {
  const chunkSize = 400;
  for (let i = 0; i < ids.length; i += chunkSize) {
    const batch = db.batch();
    for (const id of ids.slice(i, i + chunkSize)) {
      if (!id) continue;
      batch.delete(db.collection(collection).doc(id));
    }
    await batch.commit();
  }
}
