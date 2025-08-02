// app/admin/issues.tsx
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
  Modal,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  getAllIssues,
  getIssueById,
  addIssueResponse,
  getIssuesByProject,
} from "../../src/services/issueService";
import { getAllProjects } from "../../src/services/projectService";
import { useAuth } from "../../src/context/AuthContext";

function AdminIssuesScreen() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [responseText, setResponseText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showProjectSelector, setShowProjectSelector] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [issuesData, projectsData] = await Promise.all([
        getAllIssues(),
        getAllProjects(),
      ]);

      setIssues(issuesData);
      setProjects(projectsData);
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert("Error", "Failed to load issues");
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const loadIssuesByProject = async (projectId) => {
    setIsLoading(true);
    try {
      if (!projectId) {
        const allIssues = await getAllIssues();
        setIssues(allIssues);
      } else {
        const projectIssues = await getIssuesByProject(projectId);
        setIssues(projectIssues);
      }
    } catch (error) {
      console.error("Error loading issues by project:", error);
      Alert.alert("Error", "Failed to load issues for this project");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectIssue = async (issueId) => {
    try {
      const issue = await getIssueById(issueId);
      setSelectedIssue(issue);
      setSelectedStatus(issue.status);
    } catch (error) {
      console.error("Error fetching issue details:", error);
      Alert.alert("Error", "Failed to load issue details");
    }
  };

  const handleSendResponse = async () => {
    if (!responseText.trim()) {
      Alert.alert("Error", "Please enter a response");
      return;
    }

    setIsSubmitting(true);
    try {
      await addIssueResponse(selectedIssue.id, {
        text: responseText,
        userId: user.uid,
        userName: user.displayName || "Admin",
        isAdmin: true,
        newStatus:
          selectedStatus !== selectedIssue.status ? selectedStatus : null,
      });

      Alert.alert("Success", "Response sent successfully");

      // Refresh the selected issue
      const updatedIssue = await getIssueById(selectedIssue.id);
      setSelectedIssue(updatedIssue);

      // Refresh the issues list
      if (selectedProject) {
        await loadIssuesByProject(selectedProject);
      } else {
        await loadData();
      }

      // Clear the response input
      setResponseText("");
    } catch (error) {
      console.error("Error sending response:", error);
      Alert.alert("Error", "Failed to send response");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Open":
        return "#e74c3c";
      case "In Progress":
        return "#f39c12";
      case "Resolved":
        return "#2ecc71";
      default:
        return "#7f8c8d";
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return (
      date.toLocaleDateString() +
      " " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case "High":
        return { text: "High Priority", color: "#e74c3c" };
      case "Medium":
        return { text: "Medium Priority", color: "#f39c12" };
      case "Low":
        return { text: "Low Priority", color: "#3498db" };
      default:
        return { text: "Normal Priority", color: "#7f8c8d" };
    }
  };

  const handleProjectFilter = (projectId) => {
    setSelectedProject(projectId);
    loadIssuesByProject(projectId);
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (selectedProject) {
      loadIssuesByProject(selectedProject);
    } else {
      loadData();
    }
  };

  // Render issue item in the list
  const renderIssueItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.issueItem,
        selectedIssue &&
          selectedIssue.id === item.id &&
          styles.selectedIssueItem,
      ]}
      onPress={() => handleSelectIssue(item.id)}
    >
      <View style={styles.issueContent}>
        <View style={styles.issueHeader}>
          <Text style={styles.issueTitle}>{item.title}</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) },
            ]}
          >
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>

        <Text style={styles.issueProject}>
          <Ionicons name="business-outline" size={14} />{" "}
          {item.projectName || "Unknown Project"}
        </Text>

        <Text style={styles.issueDate}>
          <Ionicons name="calendar-outline" size={14} />{" "}
          {formatDate(item.createdAt)}
        </Text>

        <View style={styles.issueFooter}>
          <Text style={styles.issueUser}>
            <Ionicons name="person-outline" size={14} />{" "}
            {item.userName || item.userEmail}
          </Text>

          <View style={styles.priorityBadge}>
            <View
              style={[
                styles.priorityDot,
                { backgroundColor: getPriorityLabel(item.priority).color },
              ]}
            />
            <Text style={styles.priorityText}>
              {getPriorityLabel(item.priority).text}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>Filter by Project:</Text>

        {/* Custom project selector button */}
        <TouchableOpacity
          style={styles.customSelector}
          onPress={() => setShowProjectSelector(true)}
        >
          <Text style={styles.selectorText}>
            {selectedProject
              ? projects.find((p) => p.id === selectedProject)?.name ||
                "Selected Project"
              : "All Projects"}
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
                <TouchableOpacity onPress={() => setShowProjectSelector(false)}>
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
                    handleProjectFilter("");
                    setShowProjectSelector(false);
                  }}
                >
                  <Text
                    style={[
                      styles.projectOptionText,
                      selectedProject === "" && styles.selectedOptionText,
                    ]}
                  >
                    All Projects
                  </Text>
                </TouchableOpacity>

                {projects.map((project) => (
                  <TouchableOpacity
                    key={project.id}
                    style={[
                      styles.projectOption,
                      selectedProject === project.id && styles.selectedOption,
                    ]}
                    onPress={() => {
                      handleProjectFilter(project.id);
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
      </View>

      <View style={styles.mainContainer}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedProject === "" && styles.activeTab]}
            onPress={() => handleProjectFilter("")}
          >
            <Text
              style={[
                styles.tabText,
                selectedProject === "" && styles.activeTabText,
              ]}
            >
              All Issues
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedProject !== "" && styles.activeTab]}
            onPress={() => setShowProjectSelector(true)}
          >
            <Text
              style={[
                styles.tabText,
                selectedProject !== "" && styles.activeTabText,
              ]}
            >
              {selectedProject ? "By Project" : "All Projects"}
            </Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#3498db" />
            <Text style={styles.loaderText}>Loading issues...</Text>
          </View>
        ) : (
          <View style={styles.contentContainer}>
            {/* Issues List Section */}
            <View style={styles.issuesList}>
              <FlatList
                data={issues}
                renderItem={renderIssueItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={[
                  styles.listContainer,
                  issues.length === 0 && styles.emptyListContainer,
                ]}
                onRefresh={onRefresh}
                refreshing={refreshing}
                ListEmptyComponent={() => (
                  <View style={styles.emptyContainer}>
                    <Ionicons
                      name="document-text-outline"
                      size={60}
                      color="#bdc3c7"
                    />
                    <Text style={styles.emptyText}>No issues found</Text>
                  </View>
                )}
              />
            </View>

            {/* Issue Details Section */}
            <View style={styles.issueDetails}>
              {selectedIssue ? (
                <>
                  <View style={styles.detailHeader}>
                    <Text style={styles.detailTitle}>
                      {selectedIssue.title}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor: getStatusColor(selectedIssue.status),
                        },
                      ]}
                    >
                      <Text style={styles.statusText}>
                        {selectedIssue.status}
                      </Text>
                    </View>
                  </View>

                  <ScrollView style={styles.detailContent}>
                    <View style={styles.detailSection}>
                      <Text style={styles.detailInfoLabel}>Reported by</Text>
                      <Text style={styles.detailInfoValue}>
                        {selectedIssue.userName || selectedIssue.userEmail}
                      </Text>

                      <Text style={styles.detailInfoLabel}>Project</Text>
                      <Text style={styles.detailInfoValue}>
                        {selectedIssue.projectName}
                      </Text>

                      <Text style={styles.detailInfoLabel}>Date</Text>
                      <Text style={styles.detailInfoValue}>
                        {formatDate(selectedIssue.createdAt)}
                      </Text>

                      <Text style={styles.detailInfoLabel}>Description</Text>
                      <Text style={styles.detailDescription}>
                        {selectedIssue.description}
                      </Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.responsesSection}>
                      <Text style={styles.responsesSectionTitle}>
                        Conversation History
                      </Text>

                      {selectedIssue.responses &&
                      selectedIssue.responses.length > 0 ? (
                        selectedIssue.responses.map((response, index) => (
                          <View
                            key={index}
                            style={[
                              styles.responseItem,
                              response.isAdmin
                                ? styles.adminResponse
                                : styles.userResponse,
                            ]}
                          >
                            <View style={styles.responseHeader}>
                              <Text style={styles.responseAuthor}>
                                {response.isAdmin
                                  ? "Koochie Support"
                                  : selectedIssue.userName || "Client"}
                              </Text>
                              <Text style={styles.responseDate}>
                                {formatDate(response.createdAt)}
                              </Text>
                            </View>
                            <Text style={styles.responseContent}>
                              {response.text}
                            </Text>

                            {response.newStatus && (
                              <View style={styles.statusUpdate}>
                                <Ionicons
                                  name="information-circle-outline"
                                  size={14}
                                  color="#3498db"
                                />
                                <Text style={styles.statusUpdateText}>
                                  Status changed to{" "}
                                  <Text style={{ fontWeight: "bold" }}>
                                    {response.newStatus}
                                  </Text>
                                </Text>
                              </View>
                            )}
                          </View>
                        ))
                      ) : (
                        <Text style={styles.noResponsesText}>
                          No responses yet
                        </Text>
                      )}
                    </View>
                  </ScrollView>

                  <View style={styles.responseForm}>
                    <View style={styles.statusSelector}>
                      <Text style={styles.statusLabel}>Status:</Text>
                      <TouchableOpacity
                        style={[
                          styles.statusOption,
                          selectedStatus === "Open" &&
                            styles.statusOptionSelected,
                        ]}
                        onPress={() => setSelectedStatus("Open")}
                      >
                        <Text
                          style={[
                            styles.statusOptionText,
                            selectedStatus === "Open" &&
                              styles.statusOptionTextSelected,
                          ]}
                        >
                          Open
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.statusOption,
                          selectedStatus === "In Progress" &&
                            styles.statusOptionSelected,
                        ]}
                        onPress={() => setSelectedStatus("In Progress")}
                      >
                        <Text
                          style={[
                            styles.statusOptionText,
                            selectedStatus === "In Progress" &&
                              styles.statusOptionTextSelected,
                          ]}
                        >
                          In Progress
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.statusOption,
                          selectedStatus === "Resolved" &&
                            styles.statusOptionSelected,
                        ]}
                        onPress={() => setSelectedStatus("Resolved")}
                      >
                        <Text
                          style={[
                            styles.statusOptionText,
                            selectedStatus === "Resolved" &&
                              styles.statusOptionTextSelected,
                          ]}
                        >
                          Resolved
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <TextInput
                      style={styles.responseInput}
                      placeholder="Type your response..."
                      multiline
                      value={responseText}
                      onChangeText={setResponseText}
                    />

                    <TouchableOpacity
                      style={[
                        styles.sendButton,
                        isSubmitting && styles.buttonDisabled,
                      ]}
                      onPress={handleSendResponse}
                      disabled={isSubmitting}
                    >
                      <Text style={styles.sendButtonText}>
                        {isSubmitting ? "Sending..." : "Send Response"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <View style={styles.noSelectionContainer}>
                  <Ionicons
                    name="arrow-back-outline"
                    size={60}
                    color="#bdc3c7"
                  />
                  <Text style={styles.noSelectionText}>
                    Select an issue to view details
                  </Text>
                </View>
              )}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

export default AdminIssuesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  filterSection: {
    backgroundColor: "white",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#2c3e50",
  },
  customSelector: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "white",
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectorText: {
    fontSize: 14,
    color: "#333",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 10,
    maxHeight: "80%",
    overflow: "hidden",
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
  mainContainer: {
    flex: 1,
    flexDirection: "column",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#ecf0f1",
  },
  tab: {
    padding: 15,
    flex: 1,
    alignItems: "center",
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: "#3498db",
    backgroundColor: "#fff",
  },
  tabText: {
    fontSize: 14,
    color: "#7f8c8d",
  },
  activeTabText: {
    color: "#2c3e50",
    fontWeight: "bold",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loaderText: {
    marginTop: 10,
    color: "#7f8c8d",
  },
  contentContainer: {
    flex: 1,
    flexDirection: "row", // Changed to row for side-by-side layout
  },
  issuesList: {
    flex: 1, // Take up half the space
    borderRightWidth: 1,
    borderRightColor: "#e0e0e0",
  },
  listContainer: {
    padding: 10,
  },
  emptyListContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  issueContent: {
    flex: 1,
  },
  issueItem: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderLeftWidth: 3,
    borderLeftColor: "#e0e0e0", // Default border color
  },
  selectedIssueItem: {
    borderLeftColor: "#3498db", // Blue when selected
    backgroundColor: "#f8f9fa", // Slightly different background when selected
  },
  issueHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
    flexWrap: "wrap",
  },
  issueTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2c3e50",
    flex: 1,
    marginRight: 5,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20, // More rounded for a badge look
    minWidth: 80, // Minimum width for consistency
    alignItems: "center", // Center the text
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  issueProject: {
    fontSize: 12,
    color: "#3498db",
    marginBottom: 5,
  },
  issueDate: {
    fontSize: 12,
    color: "#7f8c8d",
    marginBottom: 5,
  },
  issueFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
  },
  issueUser: {
    fontSize: 12,
    color: "#7f8c8d",
  },
  priorityBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 5,
  },
  priorityText: {
    fontSize: 10,
    color: "#7f8c8d",
  },
  issueDetails: {
    flex: 1, // Take up the other half of the space
    borderLeftWidth: 0,
  },
  detailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    flex: 1,
  },
  detailContent: {
    flex: 1,
    padding: 15,
  },
  detailSection: {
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
  detailInfoLabel: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#7f8c8d",
    marginBottom: 3,
  },
  detailInfoValue: {
    fontSize: 14,
    color: "#2c3e50",
    marginBottom: 10,
  },
  detailDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: "#34495e",
  },
  divider: {
    height: 20,
  },
  responsesSection: {
    marginBottom: 20,
  },
  responsesSectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#2c3e50",
  },
  responseItem: {
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    backgroundColor: "#f8f9fa",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  adminResponse: {
    borderLeftWidth: 4,
    borderLeftColor: "#3498db",
  },
  userResponse: {
    borderLeftWidth: 4,
    borderLeftColor: "#e74c3c",
  },
  responseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  responseAuthor: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2c3e50",
  },
  responseDate: {
    fontSize: 12,
    color: "#7f8c8d",
  },
  responseContent: {
    fontSize: 14,
    lineHeight: 20,
    color: "#34495e",
  },
  statusUpdate: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    backgroundColor: "#ecf0f1",
    padding: 8,
    borderRadius: 4,
  },
  statusUpdateText: {
    fontSize: 12,
    color: "#34495e",
    marginLeft: 5,
  },
  noResponsesText: {
    fontStyle: "italic",
    color: "#7f8c8d",
    textAlign: "center",
    padding: 10,
  },
  responseForm: {
    backgroundColor: "white",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    padding: 15,
  },
  statusSelector: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    flexWrap: "wrap",
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2c3e50",
    marginRight: 10,
    marginBottom: 5,
  },
  statusOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    marginRight: 10,
    marginBottom: 5,
    backgroundColor: "#ecf0f1",
  },
  statusOptionSelected: {
    backgroundColor: "#2c3e50",
  },
  statusOptionText: {
    fontSize: 12,
    color: "#2c3e50",
  },
  statusOptionTextSelected: {
    color: "white",
  },
  responseInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    minHeight: 100,
    maxHeight: 150,
    textAlignVertical: "top",
    marginBottom: 10,
  },
  sendButton: {
    backgroundColor: "#3498db",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  sendButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonDisabled: {
    backgroundColor: "#7f8c8d",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    flex: 1,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: "#7f8c8d",
  },
  noSelectionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  noSelectionText: {
    marginTop: 10,
    fontSize: 16,
    color: "#7f8c8d",
  },
});
