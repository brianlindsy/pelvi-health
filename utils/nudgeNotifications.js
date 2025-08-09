import * as Notifications from 'expo-notifications';
import * as Permissions from 'expo-permissions';

// Schedule a daily notification for a nudge
export async function scheduleNudge(nudge) {
  if (!nudge.enabled) return;
  await Notifications.cancelScheduledNotificationAsync(nudge.id);
  await Notifications.scheduleNotificationAsync({
    content: {
      title: nudge.title,
      body: nudge.message,
    },
    trigger: {
      hour: nudge.hour,
      minute: nudge.minute,
      repeats: true,
    },
    identifier: nudge.id,
  });
}

// Cancel a scheduled nudge
export async function cancelNudge(nudge) {
  await Notifications.cancelScheduledNotificationAsync(nudge.id);
}

// Sync all nudges (schedule enabled, cancel disabled)
export async function syncAllNudges(nudges) {
  for (const nudge of nudges) {
    if (nudge.enabled) {
      await scheduleNudge(nudge);
    } else {
      await cancelNudge(nudge);
    }
  }
} 