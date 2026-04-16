import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  query, 
  orderBy 
} from "firebase/firestore"
import { db } from "./firebase"

export interface FirebaseProject {
  id: string
  name: string
  color: string
  status: "active" | "archived"
  teams: string[]
  members: number
  memberLimit: number | null
  todos: { done: number; total: number }
  budget: { spent: number; total: number | null; currency: string } | null
  createdAt: number
}

const projectsCollection = collection(db, "projects")

export async function getProjects(): Promise<FirebaseProject[]> {
  const q = query(projectsCollection, orderBy("createdAt", "desc"))
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  } as FirebaseProject))
}

export async function addProject(project: Omit<FirebaseProject, "id" | "createdAt">): Promise<string> {
  const docRef = await addDoc(projectsCollection, {
    ...project,
    createdAt: Date.now()
  })
  return docRef.id
}

export async function updateProject(id: string, data: Partial<FirebaseProject>): Promise<void> {
  const docRef = doc(db, "projects", id)
  await updateDoc(docRef, data)
}

export async function deleteProject(id: string): Promise<void> {
  const docRef = doc(db, "projects", id)
  await deleteDoc(docRef)
}
