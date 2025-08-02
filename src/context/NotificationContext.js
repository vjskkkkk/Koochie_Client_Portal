// Create a new context for notifications in src/context/NotificationContext.js

import React, { createContext, useState, useContext, useEffect } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
} from "firebase/firestore";
import { db } from "../../firebaseConfig";
import { useAuth } from "./AuthContext";

const NotificationContext = createContext({});

export const useNotifications = () => {
  return useContext(NotificationContext);
};

export function NotificationProvider({ children }) {
  const { user, userRole } = useAuth();
  const [unreadIssues, setUnreadIssues] = useState(0);
  const [unreadResponses, setUnreadResponses] = useState(0);

  useEffect(() => {
    if (!user) return;

    // Different listeners based on user role
    if (userRole === "admin") {
      // Listen for new issues
      const issuesQuery = query(
        collection(db, "issues"),
        where("status", "==", "Open"),
        orderBy("createdAt", "desc")
      );

      const unsubscribe = onSnapshot(issuesQuery, (snapshot) => {
        setUnreadIssues(snapshot.docs.length);
      });

      return () => unsubscribe();
    } else {
      // For clients, listen for responses to their issues
      const issuesQuery = query(
        collection(db, "issues"),
        where("userId", "==", user.uid)
      );

      const unsubscribe = onSnapshot(issuesQuery, (snapshot) => {
        // Count issues with admin responses that the user hasn't seen
        let count = 0;
        snapshot.forEach((doc) => {
          const issue = doc.data();
          if (
            issue.responses &&
            issue.responses.some((r) => r.isAdmin && !r.seenByUser)
          ) {
            count++;
          }
        });
        setUnreadResponses(count);
      });

      return () => unsubscribe();
    }
  }, [user, userRole]);

  const markResponsesAsSeen = async (issueId) => {
    // Implementation to mark responses as seen
    // This would update the 'seenByUser' field in each response
  };

  const value = {
    unreadIssues,
    unreadResponses,
    markResponsesAsSeen,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}
