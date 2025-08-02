import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { useAuth } from "../src/context/AuthContext";

function RegisterScreen() {
  const [formData, setFormData] = useState({
    projectName: "",
    position: "",
    fullName: "",
    email: "",
    dob: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleRegister = async () => {
    // Validate form data
    if (
      !formData.projectName ||
      !formData.position ||
      !formData.fullName ||
      !formData.email ||
      !formData.dob ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      Alert.alert("Missing Information", "Please fill in all fields");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      // Register the user with Firebase
      await register(formData.email, formData.password, {
        projectName: formData.projectName,
        position: formData.position,
        fullName: formData.fullName,
        dob: formData.dob,
      });
      // Navigation and success alert are handled in the register function
    } catch (error) {
      // Error alert is handled in the register function
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Register New Account</Text>
      <Text style={styles.subtitle}>Project Representative Registration</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Project Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your project name"
          value={formData.projectName}
          onChangeText={(text) => updateField("projectName", text)}
        />

        <Text style={styles.label}>Your Position</Text>
        <TextInput
          style={styles.input}
          placeholder="E.g. Facility Manager, Property Owner"
          value={formData.position}
          onChangeText={(text) => updateField("position", text)}
        />

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your full name"
          value={formData.fullName}
          onChangeText={(text) => updateField("fullName", text)}
        />

        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your email address"
          keyboardType="email-address"
          value={formData.email}
          onChangeText={(text) => updateField("email", text)}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Date of Birth</Text>
        <TextInput
          style={styles.input}
          placeholder="DD/MM/YYYY"
          value={formData.dob}
          onChangeText={(text) => updateField("dob", text)}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Create a password"
          secureTextEntry
          value={formData.password}
          onChangeText={(text) => updateField("password", text)}
        />

        <Text style={styles.label}>Confirm Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Confirm your password"
          secureTextEntry
          value={formData.confirmPassword}
          onChangeText={(text) => updateField("confirmPassword", text)}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>
          {isLoading ? "Creating Account..." : "Register"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => router.back()}
      >
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

export default RegisterScreen;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#7f8c8d",
    marginBottom: 20,
    textAlign: "center",
  },
  inputContainer: {
    width: "100%",
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: "#2c3e50",
    marginBottom: 5,
  },
  input: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 5,
    marginBottom: 15,
    width: "100%",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  button: {
    backgroundColor: "#3498db",
    padding: 15,
    borderRadius: 5,
    width: "100%",
    alignItems: "center",
    marginBottom: 15,
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonDisabled: {
    backgroundColor: "#7f8c8d",
  },
  cancelButton: {
    marginBottom: 30,
    alignItems: "center",
  },
  cancelText: {
    color: "#e74c3c",
    fontSize: 16,
  },
});
