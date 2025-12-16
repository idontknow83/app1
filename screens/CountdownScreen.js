import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchHolidays } from "../utils/api.js";

export default function CountdownScreen() {
  const [nextHoliday, setNextHoliday] = useState("");
  const [daysLeft, setDaysLeft] = useState(0);
  const [region, setRegion] = useState("Noord");
  const [schoolYear, setSchoolYear] = useState("2025-2026");
  const [orientation, setOrientation] = useState("portrait");

  useEffect(() => {
    const updateOrientation = () => {
      const { width, height } = Dimensions.get("window");
      setOrientation(width > height ? "landscape" : "portrait");
    };
    updateOrientation();
    const subscription = Dimensions.addEventListener("change", updateOrientation);
    return () => subscription?.remove();
  }, []);

  useEffect(() => {
    loadNextHoliday();
  }, [schoolYear, region]);

  const loadNextHoliday = async () => {
    try {
      const regionStorage = (await AsyncStorage.getItem("region")) || region;
      setRegion(regionStorage);

      const holidays = await fetchHolidays(schoolYear);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const allHolidays = holidays
        .map((holiday) => {
          const allRegions = holiday.regions.flat();
          let regionPeriod = allRegions.find(
            (r) => r.region?.trim().toLowerCase() === regionStorage.toLowerCase()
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
    } catch {
      setNextHoliday("Fout bij laden vakanties");
      setDaysLeft(0);
    }
  };

  const getHolidayImage = () => {
    switch (nextHoliday?.toLowerCase()) {
      case "herfstvakantie": return require("../assets/herfst.jpeg");
      case "kerstvakantie": return require("../assets/kerst.jpeg");
      case "voorjaarsvakantie": return require("../assets/Voorjaar.jpg");
      case "zomervakantie": return require("../assets/zomer.jpg");
      default: return null;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View
        style={[
          styles.container,
          orientation === "landscape" && styles.containerLandscape,
        ]}
      >
        <Image
          source={getHolidayImage()}
          style={[
            styles.image,
            orientation === "landscape" && styles.imageLandscape,
          ]}
        />
        <View
          style={[
            styles.textContainer,
            orientation === "landscape" && styles.textContainerLandscape,
          ]}
        >
          <Text style={styles.label}>Volgende vakantie:</Text>
          <Text style={styles.holiday}>{nextHoliday}</Text>
          <Text style={styles.countdown}>{daysLeft} dagen</Text>
        </View>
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
    padding: 20,
    backgroundColor: "#f8f9fa",
  },
  containerLandscape: { flexDirection: "row" },
  image: { width: 250, height: 250, marginBottom: 20, borderRadius: 20 },
  imageLandscape: { width: 200, height: 200, marginRight: 20 },
  textContainer: { alignItems: "center" },
  textContainerLandscape: { alignItems: "flex-start" },
  label: { fontSize: 18, marginBottom: 5, color: "#000" },
  holiday: { fontSize: 24, fontWeight: "bold", marginBottom: 5, color: "#ff8c00" },
  countdown: { fontSize: 36, fontWeight: "bold", color: "#ff8c00" },
});
