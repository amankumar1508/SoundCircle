import React from "react";

import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

export default function Profile() {
  return (
    <View style={styles.container}>

      <Text style={styles.title}>
        Profile
      </Text>


      {/* Profile */}

      <View style={styles.profileCard}>

        <View style={styles.avatar}>
          <Ionicons
            name="person"
            size={35}
            color="#FFFFFF"
          />
        </View>

        <Text style={styles.name}>
          Your Name
        </Text>

        <Text style={styles.email}>
          your@email.com
        </Text>

      </View>


      {/* Options */}

      <Pressable style={styles.option}>

        <Ionicons
          name="person-outline"
          size={22}
          color="#5B5CE2"
        />

        <Text style={styles.optionText}>
          Edit Profile
        </Text>

        <Ionicons
          name="chevron-forward"
          size={20}
          color="#777777"
        />

      </Pressable>


      <Pressable style={styles.option}>

        <Ionicons
          name="settings-outline"
          size={22}
          color="#5B5CE2"
        />

        <Text style={styles.optionText}>
          Settings
        </Text>

        <Ionicons
          name="chevron-forward"
          size={20}
          color="#777777"
        />

      </Pressable>


      <Pressable style={styles.option}>

        <Ionicons
          name="log-out-outline"
          size={22}
          color="#E05252"
        />

        <Text style={styles.logoutText}>
          Logout
        </Text>

      </Pressable>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F5FF",
    padding: 20,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
    color: "#20252B",
    marginTop: 20,
    marginBottom: 25,
  },

  profileCard: {
    backgroundColor: "#FFFFFF",

    borderRadius: 22,

    padding: 25,

    alignItems: "center",

    elevation: 3,
  },

  avatar: {
    width: 75,
    height: 75,

    borderRadius: 38,

    backgroundColor: "#5B5CE2",

    justifyContent: "center",
    alignItems: "center",
  },

  name: {
    color: "#20252B",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 12,
  },

  email: {
    color: "#777777",
    fontSize: 13,
    marginTop: 4,
  },

  option: {
    backgroundColor: "#FFFFFF",

    height: 58,

    borderRadius: 15,

    marginTop: 12,

    paddingHorizontal: 16,

    flexDirection: "row",
    alignItems: "center",

    elevation: 2,
  },

  optionText: {
    flex: 1,
    marginLeft: 14,

    color: "#20252B",
    fontSize: 14,
    fontWeight: "600",
  },

  logoutText: {
    flex: 1,
    marginLeft: 14,

    color: "#E05252",
    fontSize: 14,
    fontWeight: "600",
  },
});