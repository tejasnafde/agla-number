// The mail draft for feedback and problem reports.
import * as Device from 'expo-device';
import { Linking, Platform } from 'react-native';
import { BRAND } from './brand';
import { track } from './events';
import { t } from './i18n';

/** Opens the user's own mail app with a draft. Everything sent is visible there first. False when no mail app opened. */
export async function openMail(kind: 'Feedback' | 'Problem'): Promise<boolean> {
  const body = kind === 'Problem' ? `${t('problemHint')}\n\n\n---\n${BRAND.name} ${BRAND.version}\n${Platform.OS} ${Platform.Version}\n${Device.modelName ?? ''}` : '';
  try {
    await Linking.openURL(`mailto:${BRAND.email}?subject=${encodeURIComponent(`[${BRAND.name}] ${kind}`)}&body=${encodeURIComponent(body)}`);
  } catch {
    return false;
  }
  track(kind === 'Feedback' ? 'feedback_opened' : 'problem_report_opened');
  return true;
}
