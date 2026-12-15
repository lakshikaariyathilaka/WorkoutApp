import { Platform } from "react-native";
import Constants from "expo-constants";

// Where the backend runs, in this order:
// 1. EXPO_PUBLIC_API_URL (frontend/.env, or the "env" of a build profile in eas.json)
// 2. In development: the computer running the Expo dev server (port 3000)
// 3. In a standalone build without (1): 10.0.2.2 on Android, which is the host
//    computer as seen from the Android emulator; localhost elsewhere.
const devServerHost = Constants.expoConfig?.hostUri?.split(":")[0];
const fallbackHost = Platform.OS === "android" ? "10.0.2.2" : "localhost";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  `http://${devServerHost ?? fallbackHost}:3000/api`;

// The course's shared auth API handles users, login and tokens.
// EXPO_PUBLIC_PROJECT_KEY is our team's project key from the teacher (in frontend/.env).
export const AUTH_API_URL = (
  process.env.EXPO_PUBLIC_AUTH_API_URL ?? "https://fip-86-50-230-178.kaj.poutavm.fi"
).replace(/\/+$/, "");

export const PROJECT_KEY = process.env.EXPO_PUBLIC_PROJECT_KEY ?? "";
