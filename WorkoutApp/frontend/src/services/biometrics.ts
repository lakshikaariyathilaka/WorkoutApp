import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';

const ENABLED_KEY = 'biometricUnlockEnabled';

export type BiometricKind = 'face' | 'fingerprint' | 'other';

// True when the device has biometric hardware with at least one face or
// fingerprint enrolled. Always false on web.
export async function isBiometricAvailable(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    const [hasHardware, isEnrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);

    return hasHardware && isEnrolled;
  } catch {
    return false;
  }
}

// Which biometric the device uses, so the UI can say "Face ID" or "fingerprint".
export async function getBiometricKind(): Promise<BiometricKind> {
  try {
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      return 'face';
    }
    if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      return 'fingerprint';
    }
  } catch {
    // Fall through to the generic label.
  }

  return 'other';
}

// Show the system biometric prompt. Falls back to the device passcode after
// failed attempts. Returns true only when the user was verified.
export async function authenticate(prompt: {
  promptMessage: string;
  cancelLabel: string;
}): Promise<boolean> {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: prompt.promptMessage,
      cancelLabel: prompt.cancelLabel,
      disableDeviceFallback: false,
    });

    return result.success;
  } catch {
    return false;
  }
}

export async function isBiometricUnlockEnabled(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(ENABLED_KEY)) === 'true';
  } catch {
    return false;
  }
}

export async function setBiometricUnlockEnabled(enabled: boolean) {
  try {
    await AsyncStorage.setItem(ENABLED_KEY, String(enabled));
  } catch {
    // Not critical: the setting just won't be remembered.
  }
}
