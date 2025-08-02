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
const projectsCollection = collection(db, "projects");

// Add a new project
export const addProject = async (projectData) => {
  try {
    const docRef = await addDoc(projectsCollection, {
      ...projectData,
      createdAt: new Date().toISOString(),
    });
    return { id: docRef.id, ...projectData };
  } catch (error) {
    console.error("Error adding project:", error);
    throw error;
  }
};

// Get all projects
export const getAllProjects = async () => {
  try {
    console.log("Fetching all projects from Firestore...");
    const querySnapshot = await getDocs(projectsCollection);
    const projects = [];
    querySnapshot.forEach((doc) => {
      projects.push({ id: doc.id, ...doc.data() });
    });
    console.log(`Retrieved ${projects.length} projects`);
    return projects;
  } catch (error) {
    console.error("Error getting projects:", error);
    throw error;
  }
};

// Get a single project by ID
export const getProjectById = async (projectId) => {
  try {
    const docRef = doc(db, "projects", projectId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("Project not found");
    }
  } catch (error) {
    console.error("Error getting project:", error);
    throw error;
  }
};

// Update a project
export const updateProject = async (projectId, projectData) => {
  try {
    const docRef = doc(db, "projects", projectId);
    await updateDoc(docRef, {
      ...projectData,
      updatedAt: new Date().toISOString(),
    });
    return { id: projectId, ...projectData };
  } catch (error) {
    console.error("Error updating project:", error);
    throw error;
  }
};

// Delete a project
export const deleteProject = async (projectId) => {
  try {
    const docRef = doc(db, "projects", projectId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting project:", error);
    throw error;
  }
};
