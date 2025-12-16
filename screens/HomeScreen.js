import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  ScrollView,
  Button,
  Alert,
  Platform,
  PermissionsAndroid,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Geolocation from "react-native-geolocation-service";
import { fetchHolidays } from "../utils/api.js";

export default function HomeScreen() {
  const [region, setRegion] = useState("Noord");
  const [schoolYear, setSchoolYear] = useState("2025-2026");
  const [nextHoliday, setNextHoliday] = useState("");
  const [daysLeft, setDaysLeft] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const savedRegion = (await AsyncStorage.getItem("region")) || "Noord";
      const savedYear =
        (await AsyncStorage.getItem("schoolYear")) || "2025-2026";
      setRegion(savedRegion);
      setSchoolYear(savedYear);
      await loadNextHoliday(savedRegion, savedYear);
    };
    loadData();
  }, []);

  // Locatie permissie
  const requestLocationPermission = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        return false;
      }
    }
    return true;
  };

  // Regio automatisch detecteren
  const detectRegion = async () => {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      Alert.alert("Locatie toestemming geweigerd");
      return;
    }

    Geolocation.getCurrentPosition(
      (position) => {
        const { latitude } = position.coords;
        let detectedRegion = "Noord";
        if (latitude < 52) detectedRegion = "Zuid";
        else if (latitude < 53) detectedRegion = "Midden";

        setRegion(detectedRegion);
        AsyncStorage.setItem("region", detectedRegion);
        Alert.alert(`Regio automatisch gedetecteerd: ${detectedRegion}`);
      },
      (error) => Alert.alert("Kan locatie niet ophalen:", error.message),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  // Volgende vakantie laden
  const loadNextHoliday = async (regionStorage, schoolYearStorage) => {
    setLoading(true);
    try {
      const holidays = await fetchHolidays(schoolYearStorage);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const allHolidays = holidays
        .map((holiday) => {
          const allRegions = holiday.regions.flat();
          let regionPeriod = allRegions.find(
            (r) =>
              r.region?.trim().toLowerCase() === regionStorage.toLowerCase()
          );

          if (!regionPeriod && holiday.compulsorydates === "true") {
            regionPeriod = allRegions[0];
          }

          if (!regionPeriod) return null;
          const startStr = regionPeriod.startdate?.trim();
          if (!startStr) return null;

          const start = new Date(startStr);
          if (isNaN(start.getTime())) return null;

          return { name: holiday.type?.trim(), start };
        })
        .filter(Boolean)
        .sort((a, b) => a.start.getTime() - b.start.getTime());

      const graceDays = 7;
      const next = allHolidays.find((h) => {
        const diffDays =
          (h.start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
        return diffDays >= -1 && diffDays <= 365 + graceDays;
      });

      if (next) {
        const diffDays = Math.ceil(
          (next.start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );
        setNextHoliday(next.name);
        setDaysLeft(diffDays >= 0 ? diffDays : 0);
      } else {
        setNextHoliday("Geen komende vakanties");
        setDaysLeft(0);
      }
    } catch (err) {
      setNextHoliday("Fout bij laden vakanties");
      setDaysLeft(0);
    } finally {
      setLoading(false);
    }
  };

  const getHolidayImage = () => {
    switch (nextHoliday?.toLowerCase()) {
      case "herfstvakantie":
        return require("../assets/herfst.jpeg");
      case "kerstvakantie":
        return require("../assets/kerst.jpeg");
      case "voorjaarsvakantie":
        return require("../assets/Voorjaar.jpg");
      case "zomervakantie":
        return require("../assets/zomer.jpg");
      default:
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#ff8c00" />
        <Text style={styles.text}>Data laden...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Text style={styles.title}>Deltion Holiday App</Text>

        {/* Regio automatisch bepalen */}
        <Button
          title="Regio automatisch bepalen"
          onPress={detectRegion}
          color="#ff8c00"
        />

        <View style={{ height: 25 }} />

        {/* Regio en Schooljaar naast elkaar */}
        <View style={styles.row}>
          <View style={styles.infoBox}>
            <Text style={styles.label}>Regio</Text>
            <Text style={styles.value}>{region}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoBox}>
            <Text style={styles.label}>Schooljaar</Text>
            <Text style={styles.value}>{schoolYear}</Text>
          </View>
        </View>

        <View style={{ height: 30 }} />

        <Text style={styles.label}>Volgende vakantie:</Text>
        <Text style={styles.holiday}>{nextHoliday}</Text>
        <Text style={styles.countdown}>{daysLeft} dagen</Text>

        <Image source={getHolidayImage()} style={styles.imageBottom} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1 },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 25,
    color: "#000",
  },
  row: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    marginBottom: 15,
  },
  infoBox: { alignItems: "center", flex: 1 },
  divider: { width: 1, height: 50, backgroundColor: "#ccc" },
  label: { fontSize: 16, marginTop: 5, color: "#000" },
  value: { fontSize: 18, fontWeight: "600", marginTop: 3, color: "#000" },
  holiday: { fontSize: 22, fontWeight: "bold", marginBottom: 5, color: "#000" },
  countdown: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#ff8c00",
    marginBottom: 30,
  },
  text: { fontSize: 16, marginTop: 10, color: "#000" },
  imageBottom: {
    width: 240,
    height: 240,
    borderRadius: 20,
    marginTop: 20,
    marginBottom: 10,
  },
});
