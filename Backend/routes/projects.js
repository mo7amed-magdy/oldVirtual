import { FieldValue } from "firebase-admin/firestore";
import { readJsonBody } from "../utils/json-body.js";
import { sendJson, sendNoContent } from "../utils/http.js";

export async function routeProjects(req, res, url, firestore, origin) {
  const path = url.pathname;

  if (req.method === "GET" && path === "/api/projects") {
    const snapshot = await firestore
      .collection("projects")
      .orderBy("createdAt", "desc")
      .get()
      .catch(async () => firestore.collection("projects").get());
    const projects = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    sendJson(res, origin, 200, { projects });
    return true;
  }

  if (req.method === "POST" && path === "/api/projects") {
    const body = await readJsonBody(req);
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = body;
    const docRef = await firestore.collection("projects").add({
      ...rest,
      createdAt: FieldValue.serverTimestamp(),
    });
    sendJson(res, origin, 201, { id: docRef.id });
    return true;
  }

  const patchMatch = /^\/api\/projects\/([^/]+)$/.exec(path);
  if (req.method === "PATCH" && patchMatch) {
    const id = patchMatch[1];
    const raw = await readJsonBody(req);
    const data = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined));
    delete data.id;
    delete data.createdAt;
    await firestore.collection("projects").doc(id).update({
      ...data,
      updatedAt: FieldValue.serverTimestamp(),
    });
    sendNoContent(res, origin);
    return true;
  }

  const deleteMatch = /^\/api\/projects\/([^/]+)$/.exec(path);
  if (req.method === "DELETE" && deleteMatch) {
    const id = deleteMatch[1];
    await firestore.collection("projects").doc(id).delete();
    sendNoContent(res, origin);
    return true;
  }

  return false;
}
