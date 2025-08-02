import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  getAllProjects,
  addProject,
  updateProject,
  deleteProject,
} from "../../src/services/projectService";
import { router } from "expo-router";

function ProjectsScreen() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    clientName: "",
    status: "Active",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Load projects on component mount
  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const projectsData = await getAllProjects();
      setProjects(projectsData);
    } catch (error) {
      Alert.alert("Error", "Failed to load projects");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddProject = async () => {
    if (!formData.name || !formData.location || !formData.clientName) {
      Alert.alert("Missing Information", "Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditMode && editingId) {
        // Update existing project
        await updateProject(editingId, formData);
        Alert.alert("Success", "Project updated successfully");
      } else {
        // Add new project
        await addProject(formData);
        Alert.alert("Success", "Project added successfully");
      }

      // Reset form and reload projects
      setFormData({ name: "", location: "", clientName: "", status: "Active" });
      setShowForm(false);
      setIsEditMode(false);
      setEditingId(null);
      loadProjects();
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditProject = (project) => {
    setFormData({
      name: project.name,
      location: project.location,
      clientName: project.clientName,
      status: project.status || "Active",
    });
    setIsEditMode(true);
    setEditingId(project.id);
    setShowForm(true);
  };

  const handleDeleteProject = async (projectId) => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete this project? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);
            try {
              await deleteProject(projectId);
              Alert.alert("Success", "Project deleted successfully");
              loadProjects();
            } catch (error) {
              Alert.alert("Error", error.message);
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const renderProjectItem = ({ item }) => (
    <View style={styles.projectItem}>
      <View style={styles.projectHeader}>
        <Text style={styles.projectName}>{item.name}</Text>
        <View
          style={[
            styles.statusBadge,
            {
              backgroundColor: item.status === "Active" ? "#2ecc71" : "#f39c12",
            },
          ]}
        >
          <Text style={styles.statusText}>{item.status || "Active"}</Text>
        </View>
      </View>

      <Text style={styles.projectDetail}>
        <Ionicons name="location-outline" size={16} /> {item.location}
      </Text>
      <Text style={styles.projectDetail}>
        <Ionicons name="person-outline" size={16} /> {item.clientName}
      </Text>

      <View style={styles.projectActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleEditProject(item)}
        >
          <Ionicons name="create-outline" size={20} color="#3498db" />
          <Text style={[styles.actionText, { color: "#3498db" }]}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            // Navigate to equipment screen with project filter
            router.push({
              pathname: "/admin/equipment",
              params: { projectId: item.id },
            });
          }}
        >
          <Ionicons name="fitness-outline" size={20} color="#f39c12" />
          <Text style={[styles.actionText, { color: "#f39c12" }]}>
            Equipment
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeleteProject(item.id)}
        >
          <Ionicons name="trash-outline" size={20} color="#e74c3c" />
          <Text style={[styles.actionText, { color: "#e74c3c" }]}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          if (showForm && isEditMode) {
            // If closing the form while in edit mode, reset everything
            setFormData({
              name: "",
              location: "",
              clientName: "",
              status: "Active",
            });
            setIsEditMode(false);
            setEditingId(null);
          }
          setShowForm(!showForm);
        }}
      >
        <Ionicons
          name={showForm ? "close-outline" : "add-outline"}
          size={24}
          color="white"
        />
        <Text style={styles.addButtonText}>
          {showForm ? "Cancel" : "Add New Project"}
        </Text>
      </TouchableOpacity>

      {showForm && (
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>
            {isEditMode ? "Edit Project Details" : "New Project Details"}
          </Text>

          <Text style={styles.label}>Project Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter project name"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
          />

          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter project location"
            value={formData.location}
            onChangeText={(text) =>
              setFormData({ ...formData, location: text })
            }
          />

          <Text style={styles.label}>Client Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter client name"
            value={formData.clientName}
            onChangeText={(text) =>
              setFormData({ ...formData, clientName: text })
            }
          />

          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.buttonDisabled]}
            onPress={handleAddProject}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting
                ? "Saving..."
                : isEditMode
                ? "Update Project"
                : "Save Project"}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3498db" />
          <Text style={styles.loadingText}>Loading projects...</Text>
        </View>
      ) : (
        <FlatList
          data={projects}
          renderItem={renderProjectItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="folder-open-outline" size={60} color="#bdc3c7" />
              <Text style={styles.emptyText}>No projects found</Text>
              <Text style={styles.emptySubText}>
                Add your first project using the button above
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

export default ProjectsScreen;

const styles = StyleSheet.create({
  // Your existing styles
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  addButton: {
    backgroundColor: "#3498db",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  addButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
  formContainer: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 8,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#2c3e50",
  },
  label: {
    fontSize: 14,
    color: "#2c3e50",
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 6,
    marginBottom: 15,
  },
  submitButton: {
    backgroundColor: "#2ecc71",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  submitButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonDisabled: {
    backgroundColor: "#7f8c8d",
  },
  listContainer: {
    paddingBottom: 20,
  },
  projectItem: {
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
  projectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  projectName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  projectDetail: {
    fontSize: 14,
    color: "#7f8c8d",
    marginBottom: 6,
  },
  projectActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: "#f1f2f6",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionText: {
    fontSize: 14,
    marginLeft: 4,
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
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 50,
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
  },
});
