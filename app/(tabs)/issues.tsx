import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../src/context/AuthContext";
import {
  addIssue,
  getIssuesByUser,
  getIssueById,
  addIssueResponse,
} from "../../src/services/issueService";
import { useEffect } from "react";

function IssuesScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userIssues, setUserIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [showIssueDetails, setShowIssueDetails] = useState(false);
  const [responseText, setResponseText] = useState("");

  const { user } = useAuth();

  useEffect(() => {
    loadUserIssues();
  }, []);

  const loadUserIssues = async () => {
    setIsLoading(true);
    try {
      if (user) {
        const issues = await getIssuesByUser(user.uid);
        setUserIssues(issues);
      }
    } catch (error) {
      console.error("Error loading user issues:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitIssue = async () => {
    // Validate inputs
    if (!title.trim()) {
      Alert.alert("Error", "Please enter an issue title");
      return;
    }

    if (!description.trim()) {
      Alert.alert("Error", "Please provide details about the issue");
      return;
    }

    setIsSubmitting(true);
    try {
      // Get user information from auth context
      if (!user) {
        Alert.alert("Error", "You must be logged in to submit an issue");
        return;
      }

      const issueData = {
        title: title.trim(),
        description: description.trim(),
        userId: user.uid,
        userName: user.displayName || "",
        userEmail: user.email || "",
        status: "Open",
        priority: "Medium", // Default priority
        createdAt: new Date().toISOString(),
        responses: [], // Initialize empty responses array
      };

      // Submit the issue to Firebase
      await addIssue(issueData);

      // Show success message
      Alert.alert("Success", "Your issue has been submitted successfully");

      // Reset form
      setTitle("");
      setDescription("");

      // Reload user issues
      loadUserIssues();
    } catch (error) {
      console.error("Error submitting issue:", error);
      Alert.alert("Error", "Failed to submit issue. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewIssue = async (issueId) => {
    try {
      const issueDetails = await getIssueById(issueId);
      setSelectedIssue(issueDetails);
      setShowIssueDetails(true);
    } catch (error) {
      console.error("Error fetching issue details:", error);
      Alert.alert("Error", "Failed to load issue details");
    }
  };

  const handleReplyToIssue = async () => {
    if (!responseText.trim()) {
      Alert.alert("Error", "Please enter a response");
      return;
    }

    setIsSubmitting(true);
    try {
      await addIssueResponse(selectedIssue.id, {
        text: responseText,
        userId: user.uid,
        userName: user.displayName || user.email,
        isAdmin: false,
        newStatus: null, // Clients can't change status
      });

      Alert.alert("Success", "Response sent successfully");

      // Refresh the selected issue
      const updatedIssue = await getIssueById(selectedIssue.id);
      setSelectedIssue(updatedIssue);

      // Clear the response input
      setResponseText("");

      // Refresh the issues list
      loadUserIssues();
    } catch (error) {
      console.error("Error sending response:", error);
      Alert.alert("Error", "Failed to send response");
    } finally {
      setIsSubmitting(false);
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

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.subtitle}>
        Report any problems with your equipment
      </Text>

      <View style={styles.formContainer}>
        <Text style={styles.label}>Issue Title</Text>
        <TextInput
          style={styles.input}
          placeholder="Brief description of the issue"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Details</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Please provide as much detail as possible"
          multiline
          numberOfLines={6}
          value={description}
          onChangeText={setDescription}
        />

        <TouchableOpacity
          style={[styles.button, isSubmitting && styles.buttonDisabled]}
          onPress={handleSubmitIssue}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={styles.buttonText}>Submit Issue</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.previousIssues}>
        <Text style={styles.previousTitle}>Previous Issues</Text>

        {isLoading ? (
          <ActivityIndicator
            size="large"
            color="#3498db"
            style={styles.loader}
          />
        ) : userIssues.length > 0 ? (
          userIssues.map((issue) => (
            <TouchableOpacity
              key={issue.id}
              style={[
                styles.issueItem,
                issue.status === "Open"
                  ? styles.issueOpen
                  : issue.status === "In Progress"
                  ? styles.issueInProgress
                  : styles.issueResolved,
              ]}
              onPress={() => handleViewIssue(issue.id)}
            >
              <View style={styles.issueHeader}>
                <Text style={styles.issueItemTitle}>{issue.title}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(issue.status) },
                  ]}
                >
                  <Text style={styles.statusText}>{issue.status}</Text>
                </View>
              </View>

              <Text style={styles.issueItemDate}>
                Reported: {formatDate(issue.createdAt)}
              </Text>

              {issue.responses && issue.responses.length > 0 && (
                <View style={styles.responseIndicator}>
                  <Ionicons name="chatbox-outline" size={14} color="#3498db" />
                  <Text style={styles.responseIndicatorText}>
                    {issue.responses.length}{" "}
                    {issue.responses.length === 1 ? "response" : "responses"}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.noIssuesText}>No previous issues found</Text>
        )}
      </View>

      {/* Issue Details Modal */}
      <Modal
        visible={showIssueDetails}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowIssueDetails(false)}
      >
        {selectedIssue && (
          <View style={styles.modalContainer}>
            // Update the modalHeader in the component's return statement
            <View style={styles.modalHeader}>
              <View style={styles.headerLeft}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => setShowIssueDetails(false)}
                >
                  <Ionicons name="arrow-back" size={28} color="#3498db" />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalTitle}>Issue Details</Text>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowIssueDetails(false)}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalContent}>
              <View style={styles.issueDetailHeader}>
                <Text style={styles.issueDetailTitle}>
                  {selectedIssue.title}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(selectedIssue.status) },
                  ]}
                >
                  <Text style={styles.statusText}>{selectedIssue.status}</Text>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Description</Text>
                <Text style={styles.detailText}>
                  {selectedIssue.description}
                </Text>

                <Text style={styles.detailLabel}>Date Reported</Text>
                <Text style={styles.detailText}>
                  {formatDate(selectedIssue.createdAt)}
                </Text>
              </View>

              <View style={styles.responsesSection}>
                <Text style={styles.responsesTitle}>Conversation History</Text>

                {/* Original issue as first message */}
                <View style={[styles.responseItem, styles.userResponse]}>
                  <View style={styles.responseHeader}>
                    <Text style={styles.responseAuthor}>
                      {selectedIssue.userName ||
                        selectedIssue.userEmail ||
                        "You"}
                    </Text>
                    <Text style={styles.responseDate}>
                      {formatDate(selectedIssue.createdAt)}
                    </Text>
                  </View>
                  <Text style={styles.responseContent}>
                    {selectedIssue.description}
                  </Text>
                </View>

                {/* Responses */}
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
                            : response.userName || "You"}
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
                    Waiting for response from Koochie Support
                  </Text>
                )}
              </View>

              {/* Reply form */}
              <View style={styles.replyForm}>
                <Text style={styles.replyTitle}>Reply</Text>
                <TextInput
                  style={styles.replyInput}
                  placeholder="Type your response..."
                  multiline
                  numberOfLines={4}
                  value={responseText}
                  onChangeText={setResponseText}
                />
                <TouchableOpacity
                  style={[
                    styles.replyButton,
                    isSubmitting && styles.buttonDisabled,
                  ]}
                  onPress={handleReplyToIssue}
                  disabled={isSubmitting}
                >
                  <Text style={styles.replyButtonText}>
                    {isSubmitting ? "Sending..." : "Send Reply"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        )}
      </Modal>
    </ScrollView>
  );
}

export default IssuesScreen;

const styles = StyleSheet.create({
  headerLeft: {
    width: 40, // Fixed width for the back button area
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    color: "#3498db",
    fontSize: 16,
    fontWeight: "bold",
  },
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    color: "#7f8c8d",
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
  label: {
    fontSize: 16,
    marginBottom: 5,
    color: "#2c3e50",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  textArea: {
    height: 120,
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#3498db",
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonDisabled: {
    backgroundColor: "#7f8c8d",
  },
  previousIssues: {
    marginTop: 20,
  },
  previousTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#2c3e50",
  },
  issueItem: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderLeftWidth: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  issueHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  issueOpen: {
    borderLeftColor: "#e74c3c",
  },
  issueInProgress: {
    borderLeftColor: "#f39c12",
  },
  issueResolved: {
    borderLeftColor: "#2ecc71",
  },
  issueItemTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2c3e50",
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignItems: "center",
    minWidth: 80,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  issueItemDate: {
    fontSize: 12,
    color: "#7f8c8d",
    marginBottom: 5,
  },
  responseIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 5,
  },
  responseIndicatorText: {
    fontSize: 12,
    color: "#3498db",
    marginLeft: 5,
  },
  noIssuesText: {
    textAlign: "center",
    color: "#7f8c8d",
    padding: 20,
    fontStyle: "italic",
  },
  loader: {
    marginVertical: 20,
  },

  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 15,
    paddingTop: Platform.OS === "ios" ? 50 : 15, // Account for iOS status bar
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    height: Platform.OS === "ios" ? 90 : 60, // Taller for iOS
  },
  backButton: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    flex: 1,
    textAlign: "center", // Center the title
  },
  modalContent: {
    flex: 1,
    padding: 15,
  },
  issueDetailHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  issueDetailTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    flex: 1,
    marginRight: 10,
  },
  detailSection: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#7f8c8d",
    marginBottom: 5,
  },
  detailText: {
    fontSize: 16,
    color: "#2c3e50",
    marginBottom: 15,
    lineHeight: 22,
  },
  responsesSection: {
    marginBottom: 20,
  },
  responsesTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 15,
  },
  responseItem: {
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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
    fontSize: 16,
    color: "#34495e",
    lineHeight: 22,
  },
  statusUpdate: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    backgroundColor: "#ecf0f1",
    padding: 10,
    borderRadius: 6,
  },
  statusUpdateText: {
    fontSize: 14,
    color: "#34495e",
    marginLeft: 5,
  },
  noResponsesText: {
    textAlign: "center",
    color: "#7f8c8d",
    fontStyle: "italic",
    padding: 15,
  },
  replyForm: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  replyTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 10,
  },
  replyInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    minHeight: 100,
    textAlignVertical: "top",
    marginBottom: 15,
  },
  replyButton: {
    backgroundColor: "#3498db",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  replyButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
