import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from './firebaseConfig'

const collectionRef = (uid, path) => collection(db, 'users', uid, path)

export const subscribeToCollection = (uid, collectionName, callback, errorCallback, options = {}) => {
  const { limitCount } = options
  const constraints = [orderBy('createdAt', 'desc')]
  if (typeof limitCount === 'number') {
    constraints.push(limit(limitCount))
  }
  const q = query(collectionRef(uid, collectionName), ...constraints)
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() }))
      callback(items)
    },
    (error) => {
      console.error('Firestore subscription failed:', error)
      if (errorCallback) errorCallback(error)
    },
  )
}

export const createDocument = async (uid, collectionName, data) => {
  const ref = collectionRef(uid, collectionName)
  const docRef = await addDoc(ref, {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export const updateDocument = async (uid, collectionName, docId, data) => {
  const ref = doc(collectionRef(uid, collectionName), docId)
  await updateDoc(ref, {
    ...data,
    updatedAt: serverTimestamp(),
  })
}

export const deleteDocument = async (uid, collectionName, docId) => {
  const ref = doc(collectionRef(uid, collectionName), docId)
  await deleteDoc(ref)
}

export const fetchCollection = async (uid, collectionName) => {
  const q = query(collectionRef(uid, collectionName), orderBy('createdAt', 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((docItem) => ({ id: docItem.id, ...docItem.data() }))
}
