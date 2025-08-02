import { View, Text, StyleSheet, ScrollView } from "react-native";

function MaintenanceScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.subtitle}>
        Guidelines for maintaining your equipment
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>General Guidelines</Text>
        <Text style={styles.paragraph}>
          Regular maintenance of your Koochie Global equipment ensures
          long-lasting performance and safety for all users.
        </Text>

        <Text style={styles.listHeader}>Do's:</Text>
        <Text style={styles.listItem}>
          • Inspect equipment weekly for any loose parts or visible damage
        </Text>
        <Text style={styles.listItem}>
          • Clean surfaces monthly with mild soap and water
        </Text>
        <Text style={styles.listItem}>
          • Check for proper drainage around equipment areas
        </Text>
        <Text style={styles.listItem}>
          • Apply recommended lubricants to moving parts quarterly
        </Text>

        <Text style={styles.listHeader}>Don'ts:</Text>
        <Text style={styles.listItem}>
          • Use harsh cleaning chemicals that might damage surfaces
        </Text>
        <Text style={styles.listItem}>
          • Allow standing water around equipment
        </Text>
        <Text style={styles.listItem}>
          • Modify equipment without consulting Koochie Global
        </Text>
        <Text style={styles.listItem}>• Exceed recommended weight limits</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Maintenance Schedule</Text>
        <Text style={styles.scheduleItem}>
          Weekly: Visual inspection of all equipment
        </Text>
        <Text style={styles.scheduleItem}>
          Monthly: Thorough cleaning and hardware check
        </Text>
        <Text style={styles.scheduleItem}>
          Quarterly: Lubrication of moving parts
        </Text>
        <Text style={styles.scheduleItem}>
          Bi-annually: Professional inspection by Koochie Global
        </Text>
      </View>
    </ScrollView>
  );
}

export default MaintenanceScreen;

const styles = StyleSheet.create({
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
  section: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 5,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#2c3e50",
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 20,
    color: "#2c3e50",
    marginBottom: 15,
  },
  listHeader: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 10,
    marginBottom: 5,
    color: "#2c3e50",
  },
  listItem: {
    fontSize: 14,
    lineHeight: 22,
    color: "#2c3e50",
    marginLeft: 5,
  },
  scheduleItem: {
    fontSize: 14,
    lineHeight: 24,
    color: "#2c3e50",
    marginLeft: 5,
  },
});
