import {
  doc,
  updateDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

// Associate a user with a project
export const associateUserWithProject = async (userId, projectId) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      projectId: projectId,
      updatedAt: new Date().toISOString(),
    });
    return true;
  } catch (error) {
    console.error("Error associating user with project:", error);
    throw error;
  }
};

// Get users by project
export const getUsersByProject = async (projectId) => {
  try {
    const usersRef = collection(db, "users");
    const q = query(usersRef, where("projectId", "==", projectId));
    const querySnapshot = await getDocs(q);

    const users = [];
    querySnapshot.forEach((doc) => {
      users.push({ id: doc.id, ...doc.data() });
    });

    return users;
  } catch (error) {
    console.error("Error getting users by project:", error);
    throw error;
  }
};

// Get a user by ID
export const getUserById = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, "users", userId));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    } else {
      throw new Error("User not found");
    }
  } catch (error) {
    console.error("Error getting user:", error);
    throw error;
  }
};
