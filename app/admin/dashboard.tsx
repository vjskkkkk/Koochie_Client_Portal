// app/admin/dashboard.tsx
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import { getAllProjects } from "../../src/services/projectService";
import { getAllEquipment } from "../../src/services/equipmentService";
import { getAllIssues } from "../../src/services/issueService";

function AdminDashboard() {
  const [stats, setStats] = useState({
    activeProjects: 0,
    pendingIssues: 0,
    totalEquipment: 0,
    newClients: 0,
  });

  const [recentIssues, setRecentIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // Get counts from Firestore
      const [projects, issues, equipment] = await Promise.all([
        getAllProjects(),
        getAllIssues(),
        getAllEquipment(),
      ]);

      // Count open and in-progress issues
      const pendingIssuesCount = issues.filter(
        (issue) => issue.status === "Open" || issue.status === "In Progress"
      ).length;

      setStats({
        activeProjects: projects.length,
        pendingIssues: pendingIssuesCount,
        totalEquipment: equipment.length,
        newClients: 3, // Placeholder until we implement user count
      });

      // Get 5 most recent issues
      const sortedIssues = issues
        .sort((a, b) => {
          return new Date(b.createdAt) - new Date(a.createdAt);
        })
        .slice(0, 5);

      setRecentIssues(sortedIssues);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    router.replace("/");
  };

  const navigateTo = (screen) => {
    router.push(`/admin/${screen}`);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ padding: 20 }}
      >
        <Text style={styles.welcomeText}>Welcome, Admin</Text>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Ionicons name="business-outline" size={28} color="#3498db" />
            <Text style={styles.statNumber}>{stats.activeProjects}</Text>
            <Text style={styles.statLabel}>Active Projects</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="warning-outline" size={28} color="#e74c3c" />
            <Text style={styles.statNumber}>{stats.pendingIssues}</Text>
            <Text style={styles.statLabel}>Pending Issues</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="fitness-outline" size={28} color="#2ecc71" />
            <Text style={styles.statNumber}>{stats.totalEquipment}</Text>
            <Text style={styles.statLabel}>Total Equipment</Text>
          </View>

          <View style={styles.statCard}>
            <Ionicons name="people-outline" size={28} color="#f39c12" />
            <Text style={styles.statNumber}>{stats.newClients}</Text>
            <Text style={styles.statLabel}>Client Users</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Management Tools</Text>

        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("projects")}
          >
            <View style={[styles.menuIcon, { backgroundColor: "#3498db" }]}>
              <Ionicons name="business" size={24} color="white" />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>Projects</Text>
              <Text style={styles.menuDescription}>
                Add/edit client projects
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#bdc3c7" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("equipment")}
          >
            <View style={[styles.menuIcon, { backgroundColor: "#2ecc71" }]}>
              <Ionicons name="fitness" size={24} color="white" />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>Equipment</Text>
              <Text style={styles.menuDescription}>
                Manage installed equipment
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#bdc3c7" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("issues")}
          >
            <View style={[styles.menuIcon, { backgroundColor: "#e74c3c" }]}>
              <Ionicons name="warning" size={24} color="white" />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>Client Issues</Text>
              <Text style={styles.menuDescription}>
                View & respond to issues
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#bdc3c7" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigateTo("users")}
          >
            <View style={[styles.menuIcon, { backgroundColor: "#9b59b6" }]}>
              <Ionicons name="people" size={24} color="white" />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>Client Users</Text>
              <Text style={styles.menuDescription}>
                Manage project associations
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#bdc3c7" />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Recent Issues</Text>

        <View style={styles.issuesContainer}>
          {recentIssues.length > 0 ? (
            recentIssues.map((issue, index) => (
              <TouchableOpacity
                key={issue.id}
                style={styles.issueItem}
                onPress={() => navigateTo("issues")}
              >
                <View style={styles.issueHeader}>
                  <Text style={styles.issueTitle}>{issue.title}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      {
                        backgroundColor:
                          issue.status === "Open"
                            ? "#e74c3c"
                            : issue.status === "In Progress"
                            ? "#f39c12"
                            : "#2ecc71",
                      },
                    ]}
                  >
                    <Text style={styles.statusText}>{issue.status}</Text>
                  </View>
                </View>

                <Text style={styles.issueProject}>
                  <Ionicons name="business-outline" size={14} />{" "}
                  {issue.projectName || "Unknown Project"}
                </Text>

                <Text style={styles.issueDate}>
                  <Ionicons name="calendar-outline" size={14} />{" "}
                  {formatDate(issue.createdAt)}
                </Text>

                <Text style={styles.issueSubmitter}>
                  <Ionicons name="person-outline" size={14} />{" "}
                  {issue.userName || issue.userEmail}
                </Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.noIssuesContainer}>
              <Ionicons
                name="checkmark-circle-outline"
                size={40}
                color="#bdc3c7"
              />
              <Text style={styles.noIssuesText}>No recent issues</Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons
            name="log-out-outline"
            size={20}
            color="white"
            style={{ marginRight: 10 }}
          />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

export default AdminDashboard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  statCard: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 15,
    alignItems: "center",
    width: "48%",
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2c3e50",
    marginTop: 10,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: "#7f8c8d",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 15,
  },
  menuContainer: {
    backgroundColor: "white",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f2f6",
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 4,
  },
  menuDescription: {
    fontSize: 13,
    color: "#7f8c8d",
  },
  issuesContainer: {
    marginBottom: 30,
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
  },
  issueHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  issueTitle: {
    fontSize: 16,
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
  issueProject: {
    fontSize: 13,
    color: "#3498db",
    marginBottom: 5,
  },
  issueDate: {
    fontSize: 13,
    color: "#7f8c8d",
    marginBottom: 5,
  },
  issueSubmitter: {
    fontSize: 13,
    color: "#7f8c8d",
  },
  noIssuesContainer: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 20,
    alignItems: "center",
  },
  noIssuesText: {
    marginTop: 10,
    fontSize: 16,
    color: "#7f8c8d",
  },
  logoutButton: {
    backgroundColor: "#e74c3c",
    borderRadius: 10,
    padding: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  logoutText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
});
