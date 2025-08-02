// src/services/equipmentService.js
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

// Collection reference
const equipmentCollection = collection(db, "equipment");

// Add new equipment
export const addEquipment = async (equipmentData) => {
  try {
    const docRef = await addDoc(equipmentCollection, {
      ...equipmentData,
      createdAt: new Date().toISOString(),
    });
    return { id: docRef.id, ...equipmentData };
  } catch (error) {
    console.error("Error adding equipment:", error);
    throw error;
  }
};

// Get all equipment
export const getAllEquipment = async () => {
  try {
    const querySnapshot = await getDocs(equipmentCollection);
    const equipment = [];
    querySnapshot.forEach((doc) => {
      equipment.push({ id: doc.id, ...doc.data() });
    });
    return equipment;
  } catch (error) {
    console.error("Error getting equipment:", error);
    throw error;
  }
};

// Get equipment by project ID
export const getEquipmentByProject = async (projectId) => {
  try {
    const q = query(equipmentCollection, where("projectId", "==", projectId));
    const querySnapshot = await getDocs(q);

    const equipment = [];
    querySnapshot.forEach((doc) => {
      equipment.push({ id: doc.id, ...doc.data() });
    });

    return equipment;
  } catch (error) {
    console.error("Error getting equipment by project:", error);
    throw error;
  }
};

// Get single equipment by ID
export const getEquipmentById = async (equipmentId) => {
  try {
    const docRef = doc(db, "equipment", equipmentId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("Equipment not found");
    }
  } catch (error) {
    console.error("Error getting equipment:", error);
    throw error;
  }
};

// Update equipment
export const updateEquipment = async (equipmentId, equipmentData) => {
  try {
    const docRef = doc(db, "equipment", equipmentId);
    await updateDoc(docRef, {
      ...equipmentData,
      updatedAt: new Date().toISOString(),
    });
    return { id: equipmentId, ...equipmentData };
  } catch (error) {
    console.error("Error updating equipment:", error);
    throw error;
  }
};

// Delete equipment
export const deleteEquipment = async (equipmentId) => {
  try {
    const docRef = doc(db, "equipment", equipmentId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting equipment:", error);
    throw error;
  }
};
