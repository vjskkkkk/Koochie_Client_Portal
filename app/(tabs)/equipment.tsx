// app/(tabs)/equipment.tsx
import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../src/context/AuthContext";
import { getEquipmentByProject } from "../../src/services/equipmentService";
import { getDoc, doc } from "firebase/firestore";
import { db } from "../../src/firebase/firebaseConfig";

function EquipmentScreen() {
  const { user } = useAuth();
  const [equipment, setEquipment] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [projectId, setProjectId] = useState(null);
  const [projectName, setProjectName] = useState("");

  useEffect(() => {
    loadUserProject();
  }, [user]);

  useEffect(() => {
    if (projectId) {
      loadEquipment();
    }
  }, [projectId]);

  const loadUserProject = async () => {
    if (!user) return;

    try {
      // Get the user's project ID from Firestore
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data();

        if (userData.projectId) {
          setProjectId(userData.projectId);
          // Get project name
          const projectDoc = await getDoc(
            doc(db, "projects", userData.projectId)
          );
          if (projectDoc.exists()) {
            setProjectName(projectDoc.data().name);
          }
        } else {
          // Try to find a project with this user's projectName from registration
          if (userData.projectName) {
            setProjectName(userData.projectName);
            // In a real app, you would query for projects with this name
            // and associate the user with that project automatically
          }
        }
      }
    } catch (error) {
      console.error("Error fetching user project:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadEquipment = async () => {
    setIsLoading(true);
    try {
      const equipmentData = await getEquipmentByProject(projectId);
      setEquipment(equipmentData);
    } catch (error) {
      console.error("Error loading equipment:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderEquipmentItem = ({ item }) => (
    <View style={styles.equipmentItem}>
      <View style={styles.equipmentHeader}>
        <Text style={styles.equipmentName}>{item.name}</Text>
        <View
          style={[
            styles.typeBadge,
            { backgroundColor: item.type === "Play" ? "#3498db" : "#9b59b6" },
          ]}
        >
          <Text style={styles.typeText}>{item.type}</Text>
        </View>
      </View>

      {item.installDate && (
        <Text style={styles.equipmentDetail}>
          <Ionicons name="calendar-outline" size={16} /> Installed:{" "}
          {item.installDate}
        </Text>
      )}

      {item.description && (
        <Text style={styles.equipmentDetail}>
          <Ionicons name="information-circle-outline" size={16} />{" "}
          {item.description}
        </Text>
      )}

      {item.maintenanceInterval && (
        <Text style={styles.equipmentDetail}>
          <Ionicons name="time-outline" size={16} /> Maintenance: Every{" "}
          {item.maintenanceInterval} months
        </Text>
      )}

      {item.lastMaintenance && (
        <Text style={styles.equipmentDetail}>
          <Ionicons name="construct-outline" size={16} /> Last Service:{" "}
          {item.lastMaintenance}
        </Text>
      )}
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
        <Text style={styles.loadingText}>Loading equipment...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.projectTitle}>{projectName || "Your Project"}</Text>
        <Text style={styles.subtitle}>Installed Equipment</Text>
      </View>

      <FlatList
        data={equipment}
        renderItem={renderEquipmentItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="fitness-outline" size={60} color="#bdc3c7" />
            <Text style={styles.emptyText}>No equipment found</Text>
            <Text style={styles.emptySubText}>
              {projectId
                ? "There is no equipment registered for your project yet."
                : "You are not associated with any project yet."}
            </Text>
          </View>
        }
      />
    </View>
  );
}

export default EquipmentScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#3498db",
    padding: 20,
    paddingBottom: 30,
  },
  projectTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
  },
  listContainer: {
    padding: 20,
    paddingTop: 10,
  },
  equipmentItem: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  equipmentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  equipmentName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    flex: 1,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  typeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  equipmentDetail: {
    fontSize: 14,
    color: "#7f8c8d",
    marginBottom: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#7f8c8d",
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 50,
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    marginTop: 10,
  },
  emptySubText: {
    fontSize: 14,
    color: "#7f8c8d",
    marginTop: 5,
    textAlign: "center",
    lineHeight: 20,
  },
});
