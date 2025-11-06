// services/jobs.js
import { db, storage } from '../firebase';
import { collection, addDoc, query, where, getDocs, doc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import * as FileSystem from 'expo-file-system';

export const addJob = async (jobData) => {
  try {
    const docRef = await addDoc(collection(db, 'jobs'), jobData);
    return docRef.id;
  } catch (error) {
    console.error("Error adding job: ", error);
    throw error;
  }
};

export const getJobsByLocation = async (location) => {
  try {
    const q = query(collection(db, 'jobs'), where('location', '==', location));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error getting jobs: ", error);
    throw error;
  }
};

export const getJobsByUser = async (userId) => {
  try {
    const q = query(collection(db, 'jobs'), where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error getting user jobs: ", error);
    throw error;
  }
};

export const getJobById = async (jobId) => {
  try {
    const docRef = doc(db, 'jobs', jobId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("No such job!");
    }
  } catch (error) {
    console.error("Error getting job: ", error);
    throw error;
  }
};

export const applyToJob = async (jobId, userId) => {
  try {
    const jobRef = doc(db, 'jobs', jobId);
    await updateDoc(jobRef, {
      applicants: arrayUnion(userId)
    });
  } catch (error) {
    console.error("Error applying to job: ", error);
    throw error;
  }
};

export const uploadImage = async (uri) => {
  try {
    // Convertir la imagen a blob
    const blob = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = function() {
        resolve(xhr.response);
      };
      xhr.onerror = function() {
        reject(new TypeError('Network request failed'));
      };
      xhr.responseType = 'blob';
      xhr.open('GET', uri, true);
      xhr.send(null);
    });

    // Subir a Firebase Storage
    const storageRef = ref(storage, `job-images/${Date.now()}`);
    await uploadBytes(storageRef, blob);
    blob.close();

    // Obtener URL de descarga
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading image: ", error);
    throw error;
  }
};