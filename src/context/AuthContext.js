// src/context/AuthContext.js
import { collection, query, where, getDocs } from "firebase/firestore";
import React, { createContext, useState, useEffect, useContext } from "react";
import { router } from "expo-router";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "../../src/firebase/firebaseConfig"; // Updated import path
import { Alert } from "react-native";

// Create the authentication context
const AuthContext = createContext({});

// Hook to use the auth context
export const useAuth = () => useContext(AuthContext);

// Provider component
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Listen for authentication state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      console.log(
        "Auth state changed:",
        currentUser ? currentUser.email : "No user"
      );

      if (currentUser) {
        setUser(currentUser);

        // Fetch user role from Firestore
        try {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            setUserRole(userData.role);
            console.log("User role:", userData.role);
          } else {
            console.log("No user document found");
          }
        } catch (error) {
          console.error("Error fetching user role:", error);
        }
      } else {
        setUser(null);
        setUserRole(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Register function
  const register = async (email, password, userData) => {
    try {
      console.log("Registering user:", email);

      // Create user with email and password
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      console.log("User created:", userCredential.user.uid);

      // Update profile with displayName
      await updateProfile(userCredential.user, {
        displayName: userData.fullName,
      });

      // Try to find a project with the given name
      let projectId = null;
      if (userData.projectName) {
        const projectsRef = collection(db, "projects");
        const q = query(projectsRef, where("name", "==", userData.projectName));
        const querySnapshot = await getDocs(q);

        querySnapshot.forEach((doc) => {
          projectId = doc.id;
        });
      }

      // Store additional user data in Firestore
      await setDoc(doc(db, "users", userCredential.user.uid), {
        ...userData,
        email: email,
        role: "client", // Default role for new registrations
        projectId: projectId, // May be null if no matching project was found
        createdAt: new Date().toISOString(),
      });

      Alert.alert("Success", "Your account has been created successfully!");
      router.replace("/");
      return userCredential.user;
    } catch (error) {
      console.error("Registration error:", error);
      Alert.alert("Registration Failed", error.message);
      throw error;
    }
  };

  // Login function
  const login = async (email, password) => {
    try {
      console.log("Logging in user:", email);
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Fetch user role from Firestore
      const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();
        setUserRole(userData.role);

        // Redirect based on user role
        if (userData.role === "admin") {
          router.replace("/admin/dashboard");
        } else {
          router.replace("/(tabs)/equipment");
        }
      } else {
        // If no user document exists, create one with client role
        await setDoc(doc(db, "users", userCredential.user.uid), {
          email: email,
          role: "client",
          createdAt: new Date().toISOString(),
        });
        router.replace("/(tabs)/equipment");
      }

      return userCredential.user;
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert("Login Failed", error.message);
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await signOut(auth);
      router.replace("/");
    } catch (error) {
      console.error("Logout error:", error);
      Alert.alert("Logout Failed", error.message);
      throw error;
    }
  };

  const value = {
    user,
    userRole,
    loading,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
