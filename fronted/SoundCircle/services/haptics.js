import * as ExpoHaptics from 'expo-haptics';

export const { ImpactFeedbackStyle, NotificationFeedbackType } = ExpoHaptics;

/**
 * Triggers impact haptic feedback, ignoring unavailability errors on unsupported devices.
 */
export function impactAsync(style = ExpoHaptics.ImpactFeedbackStyle.Medium) {
  return ExpoHaptics.impactAsync(style).catch(() => {});
}

/**
 * Triggers selection haptic feedback, ignoring unavailability errors on unsupported devices.
 */
export function selectionAsync() {
  return ExpoHaptics.selectionAsync().catch(() => {});
}

/**
 * Triggers notification haptic feedback, ignoring unavailability errors on unsupported devices.
 */
export function notificationAsync(type = ExpoHaptics.NotificationFeedbackType.Success) {
  return ExpoHaptics.notificationAsync(type).catch(() => {});
}
