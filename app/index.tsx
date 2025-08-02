import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
  ImageBackground,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { useAuth } from "../src/context/AuthContext";
import { useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../src/firebase/firebaseConfig";

function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter both email and password");
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      // Navigation will be handled in the login function
    } catch (error) {
      // Error alert is handled in the login function
    } finally {
      setIsLoading(false);
    }
  };

  const goToRegister = () => {
    router.push("/register");
  };

  useEffect(() => {
  (async () => {
    try {
      const snap = await getDocs(collection(db, 'equipmentMaster'));
      console.log(
        '✅ equipmentMaster IDs:',
        snap.docs.map(d => d.id)
      );
    } catch (err) {
      console.error('❌ Test fetch error:', err);
    }
  })();
}, []);

  return (
    <ImageBackground
      source={require("../assets/images/background.png")}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.contentContainer}>
          <Image
            source={require("../assets/images/long-icon.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>KOOCHIE GLOBAL</Text>
          <Text style={styles.subtitle}>Client Portal</Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#666"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#666"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? "Logging in..." : "Login"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.registerButton}
            onPress={goToRegister}
          >
            <Text style={styles.registerText}>New Client? Register Here</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

export default LoginScreen;

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.9)", // Lighter overlay
  },
  contentContainer: {
    width: "85%",
    alignItems: "center",
    padding: 20,
  },
  logo: {
    width: 350,
    height: 170,
    marginBottom: 0,
  },
  title: {
    fontFamily: "serif",
    fontSize: 28,
    fontWeight: "bold",
    color: "#2c3e50",
    marginBottom: 10,
    textShadowColor: "rgba(255, 255, 255, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontFamily: "serif",
    fontSize: 20,
    color: "#2c3e50",
    marginBottom: 40,
    textShadowColor: "rgba(255, 255, 255, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  inputContainer: {
    width: "100%",
    marginBottom: 20,
    alignItems: "center",
  },
  input: {
    fontFamily: "serif",
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    elevation: 2,
    color: "#333",
  },
  button: {
    fontFamily: "serif",
    backgroundColor: "#3498db",
    padding: 15,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 3,
  },
  buttonText: {
    fontFamily: "serif",
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  buttonDisabled: {
    backgroundColor: "#7f8c8d",
  },
  registerButton: {
    marginTop: 20,
    padding: 8,
  },
  registerText: {
    fontFamily: "serif",
    color: "#2c3e50",
    fontSize: 16,
    fontWeight: "bold",
    textShadowColor: "rgba(255, 255, 255, 0.9)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
