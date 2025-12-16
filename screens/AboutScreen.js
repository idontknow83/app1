import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";

export default function AboutScreen() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/me.jpg")} 
        style={styles.photo}
      />
      <Text style={styles.title}>Over deze app</Text>
      <Text style={styles.text}>Naam: Manon Zaagman</Text>
      <Text style={styles.text}>
        Opleiding: Software Developer - Deltion College
      </Text>
      <Text style={styles.text}>Versie: 1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20 },
  photo: { width: 120, height: 120, borderRadius: 60, marginBottom: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  text: { fontSize: 16, marginBottom: 10 },
});
