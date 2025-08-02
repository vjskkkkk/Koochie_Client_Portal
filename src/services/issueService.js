// src/services/issueService.js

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
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";

// Collection reference
const issuesCollection = collection(db, "issues");

// Add a new issue
export const addIssue = async (issueData) => {
  try {
    const docRef = await addDoc(issuesCollection, issueData);
    return { id: docRef.id, ...issueData };
  } catch (error) {
    console.error("Error adding issue:", error);
    throw error;
  }
};

// Get all issues
export const getAllIssues = async () => {
  try {
    const q = query(issuesCollection, orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    const issues = [];
    querySnapshot.forEach((doc) => {
      issues.push({ id: doc.id, ...doc.data() });
    });
    return issues;
  } catch (error) {
    console.error("Error getting issues:", error);
    throw error;
  }
};

// Get issues by user ID
export const getIssuesByUser = async (userId) => {
  try {
    const q = query(
      issuesCollection,
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const issues = [];
    querySnapshot.forEach((doc) => {
      issues.push({ id: doc.id, ...doc.data() });
    });
    return issues;
  } catch (error) {
    console.error("Error getting user issues:", error);
    throw error;
  }
};

// Get issues by project ID
export const getIssuesByProject = async (projectId) => {
  try {
    const q = query(
      issuesCollection,
      where("projectId", "==", projectId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    const issues = [];
    querySnapshot.forEach((doc) => {
      issues.push({ id: doc.id, ...doc.data() });
    });
    return issues;
  } catch (error) {
    console.error("Error getting project issues:", error);
    throw error;
  }
};

// Get a single issue by ID
export const getIssueById = async (issueId) => {
  try {
    const docRef = doc(db, "issues", issueId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    } else {
      throw new Error("Issue not found");
    }
  } catch (error) {
    console.error("Error getting issue:", error);
    throw error;
  }
};

// Add a response to an issue
export const addIssueResponse = async (issueId, responseData) => {
  try {
    const issueRef = doc(db, "issues", issueId);
    const issueSnap = await getDoc(issueRef);

    if (!issueSnap.exists()) {
      throw new Error("Issue not found");
    }

    const issueData = issueSnap.data();
    const responses = issueData.responses || [];
    const newResponse = {
      ...responseData,
      createdAt: new Date().toISOString(),
    };

    // Update the responses array
    const updatedResponses = [...responses, newResponse];

    // Update the issue status if needed
    let updateData = {
      responses: updatedResponses,
    };

    if (responseData.newStatus) {
      updateData.status = responseData.newStatus;
    }

    await updateDoc(issueRef, updateData);
    return { id: issueId, ...issueData, responses: updatedResponses };
  } catch (error) {
    console.error("Error adding response:", error);
    throw error;
  }
};

// Update an issue
export const updateIssue = async (issueId, issueData) => {
  try {
    const issueRef = doc(db, "issues", issueId);
    await updateDoc(issueRef, {
      ...issueData,
      updatedAt: new Date().toISOString(),
    });
    return { id: issueId, ...issueData };
  } catch (error) {
    console.error("Error updating issue:", error);
    throw error;
  }
};

// Delete an issue
export const deleteIssue = async (issueId) => {
  try {
    const issueRef = doc(db, "issues", issueId);
    await deleteDoc(issueRef);
    return true;
  } catch (error) {
    console.error("Error deleting issue:", error);
    throw error;
  }
};
