import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../src/firebase/firebaseConfig";
import { associateUserWithProject } from "../../src/services/userService";
import { getAllProjects } from "../../src/services/projectService";

function UsersScreen() {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedProject, setSelectedProject] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [showProjectSelector, setShowProjectSelector] = useState(false);

  useEffect(() => {
    loadUsersAndProjects();
  }, []);

  const loadUsersAndProjects = async () => {
    setIsLoading(true);
    try {
      console.log("Loading users and projects...");
      // Get all users
      const usersCollection = collection(db, "users");
      const userSnapshot = await getDocs(usersCollection);
      const usersList = [];
      userSnapshot.forEach((doc) => {
        const userData = doc.data();
        // Only include client users
        if (userData.role === "client") {
          usersList.push({ id: doc.id, ...userData });
        }
      });
      setUsers(usersList);
      console.log(`Loaded ${usersList.length} users`);

      // Get all projects
      const projectsData = await getAllProjects();
      setProjects(projectsData);
      console.log(`Loaded ${projectsData.length} projects`);
    } catch (error) {
      Alert.alert("Error", "Failed to load users and projects");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssociateProject = async () => {
    if (!selectedUser || !selectedProject) {
      Alert.alert("Error", "Please select both a user and a project");
      return;
    }

    setIsUpdating(true);
    try {
      await associateUserWithProject(selectedUser.id, selectedProject);
      Alert.alert("Success", "User associated with project successfully");

      // Update the local state to reflect the change
      setUsers(
        users.map((user) => {
          if (user.id === selectedUser.id) {
            return { ...user, projectId: selectedProject };
          }
          return user;
        })
      );

      // Reset selection
      setSelectedUser(null);
      setSelectedProject("");
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const getProjectName = (projectId) => {
    if (!projectId) return "No Project";
    const project = projects.find((p) => p.id === projectId);
    return project ? project.name : "Unknown Project";
  };

  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.userItem,
        selectedUser && selectedUser.id === item.id && styles.selectedUserItem,
      ]}
      onPress={() => {
        setSelectedUser(item);
        setSelectedProject(item.projectId || "");
      }}
    >
      <View style={styles.userHeader}>
        <Text style={styles.userName}>{item.fullName || "Unnamed User"}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
      </View>

      <View style={styles.projectRow}>
        <Text style={styles.projectLabel}>Project:</Text>
        <Text style={styles.projectName}>{getProjectName(item.projectId)}</Text>
      </View>

      {item.position && (
        <Text style={styles.userDetail}>
          <Ionicons name="business-outline" size={16} /> Position:{" "}
          {item.position}
        </Text>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Client User Management</Text>
        <Text style={styles.subtitle}>Manage user project associations</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3498db" />
          <Text style={styles.loadingText}>Loading users...</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={users}
            renderItem={renderUserItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="people-outline" size={60} color="#bdc3c7" />
                <Text style={styles.emptyText}>No client users found</Text>
              </View>
            }
          />

          {selectedUser && (
            <View style={styles.associationPanel}>
              <Text style={styles.panelTitle}>
                Associate {selectedUser.fullName} with Project
              </Text>

              {/* Custom project selector button */}
              <TouchableOpacity
                style={styles.customSelector}
                onPress={() => setShowProjectSelector(true)}
              >
                <Text style={styles.selectorText}>
                  {selectedProject
                    ? getProjectName(selectedProject)
                    : "Select a project"}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#7f8c8d" />
              </TouchableOpacity>

              {/* Project selection modal */}
              <Modal
                visible={showProjectSelector}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowProjectSelector(false)}
              >
                <View style={styles.modalOverlay}>
                  <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>Select a Project</Text>
                      <TouchableOpacity
                        onPress={() => setShowProjectSelector(false)}
                      >
                        <Ionicons name="close" size={24} color="#333" />
                      </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.projectList}>
                      <TouchableOpacity
                        style={[
                          styles.projectOption,
                          selectedProject === "" && styles.selectedOption,
                        ]}
                        onPress={() => {
                          setSelectedProject("");
                          setShowProjectSelector(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.projectOptionText,
                            selectedProject === "" && styles.selectedOptionText,
                          ]}
                        >
                          No Project
                        </Text>
                      </TouchableOpacity>

                      {projects.map((project) => (
                        <TouchableOpacity
                          key={project.id}
                          style={[
                            styles.projectOption,
                            selectedProject === project.id &&
                              styles.selectedOption,
                          ]}
                          onPress={() => {
                            setSelectedProject(project.id);
                            setShowProjectSelector(false);
                          }}
                        >
                          <Text
                            style={[
                              styles.projectOptionText,
                              selectedProject === project.id &&
                                styles.selectedOptionText,
                            ]}
                          >
                            {project.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              </Modal>

              <TouchableOpacity
                style={[
                  styles.associateButton,
                  isUpdating && styles.buttonDisabled,
                ]}
                onPress={handleAssociateProject}
                disabled={isUpdating}
              >
                <Text style={styles.associateButtonText}>
                  {isUpdating ? "Updating..." : "Update Project Association"}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </View>
  );
}

export default UsersScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#3498db",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "white",
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 5,
  },
  listContainer: {
    padding: 20,
  },
  userItem: {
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
  selectedUserItem: {
    borderWidth: 2,
    borderColor: "#3498db",
  },
  userHeader: {
    marginBottom: 10,
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
  },
  userEmail: {
    fontSize: 14,
    color: "#7f8c8d",
    marginTop: 2,
  },
  projectRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f2f6",
  },
  projectLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2c3e50",
    marginRight: 5,
  },
  projectName: {
    fontSize: 14,
    color: "#3498db",
    flex: 1,
  },
  userDetail: {
    fontSize: 14,
    color: "#7f8c8d",
    marginTop: 5,
  },
  associationPanel: {
    backgroundColor: "white",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 15,
  },
  // Custom selector styles
  customSelector: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 12,
    marginBottom: 15,
    backgroundColor: "white",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectorText: {
    fontSize: 14,
    color: "#333",
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    maxHeight: "60%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
  },
  projectList: {
    maxHeight: 300,
  },
  projectOption: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  selectedOption: {
    backgroundColor: "#e1f0fb",
  },
  projectOptionText: {
    fontSize: 16,
    color: "#2c3e50",
  },
  selectedOptionText: {
    fontWeight: "bold",
    color: "#3498db",
  },
  associateButton: {
    backgroundColor: "#3498db",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  associateButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonDisabled: {
    backgroundColor: "#7f8c8d",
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
});
