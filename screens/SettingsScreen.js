import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, Button, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Picker } from "@react-native-picker/picker";

export default function SettingsScreen() {
  const [region, setRegion] = useState("Noord");
  const [schoolYear, setSchoolYear] = useState("2025-2026");

  useEffect(() => {
    AsyncStorage.getItem("region").then((saved) => {
      if (saved) setRegion(saved);
    });
    AsyncStorage.getItem("schoolYear").then((saved) => {
      if (saved) setSchoolYear(saved);
    });
  }, []);

  const saveSettings = async () => {
    await AsyncStorage.setItem("region", region);
    await AsyncStorage.setItem("schoolYear", schoolYear);
    Alert.alert("Instellingen opgeslagen!");
  };

  const toggleSchoolYear = () => {
    const newYear = schoolYear === "2025-2026" ? "2026-2027" : "2025-2026";
    setSchoolYear(newYear);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Kies je regio:</Text>
      <Picker
        selectedValue={region}
        onValueChange={(value) => setRegion(value)}
        style={styles.picker}
      >
        <Picker.Item label="Noord" value="Noord" />
        <Picker.Item label="Midden" value="Midden" />
        <Picker.Item label="Zuid" value="Zuid" />
      </Picker>

      <Text style={styles.label}>Huidig schooljaar:</Text>
      <Text style={styles.schoolYear}>{schoolYear}</Text>

      <Button title="Wijzig schooljaar" onPress={toggleSchoolYear} color="#ff8c00" />

      <View style={{ height: 30 }} />

      <Button title="Opslaan" onPress={saveSettings} color="#ff8c00" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: "center", backgroundColor: "#f8f9fa" },
  label: { fontSize: 18, marginBottom: 10, color: "#000" },
  schoolYear: { fontSize: 18, fontWeight: "600", marginBottom: 10, color: "#000" },
  picker: { marginBottom: 20 },
});
