// Catches an error while a screen draws and shows a plain screen in its place.
// It uses no shared UI pieces, since one of those may be what broke.
import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { BRAND } from './brand';
import { track, type Screen } from './events';
import { t } from './i18n';
import { openMail } from './report';
import { recordError } from './telemetry';
import { useApp } from './store';
import { C, F } from './theme';

interface Props {
  /** The screen that is open now, for the report. */
  screen: () => Screen;
  onHome: () => void;
  children?: React.ReactNode;
}
interface State { failed: boolean; noMail: boolean }

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { failed: false, noMail: false };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  componentDidCatch(error: unknown): void {
    const screen = this.props.screen();
    useApp.setState({ hadError: true }); // no review prompt after an error
    recordError(error, screen);
    track('error_shown', { screen });
  }

  retry = (): void => this.setState({ failed: false, noMail: false });
  home = (): void => { this.props.onHome(); this.retry(); };
  report = (): void => { void openMail('Problem').then((ok) => { if (!ok) this.setState({ noMail: true }); }); };

  render(): React.ReactNode {
    if (!this.state.failed) return this.props.children;
    const button = (label: string, onPress: () => void, main = false) => (
      <Pressable accessibilityRole="button" onPress={onPress} style={{ alignSelf: 'stretch', maxWidth: 420, minHeight: 60, borderRadius: 18, marginTop: 10, borderWidth: 2.5, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: main ? C.ink : 'transparent' }}>
        <Text style={{ fontFamily: F.t7, fontSize: 19, color: main ? C.ivory : C.ink }}>{label}</Text>
      </Pressable>
    );
    return (
      <ScrollView style={{ flex: 1, backgroundColor: C.haldi }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 32, paddingVertical: 40 }}>
        <Text accessibilityRole="header" style={{ fontFamily: F.t8, fontSize: 32, color: C.ink }}>{t('broke')}</Text>
        <Text style={{ fontFamily: F.t5, fontSize: 18, lineHeight: 29, color: C.ink, marginTop: 8, marginBottom: 14 }}>{t('brokeBody')}</Text>
        {button(t('tryAgain'), this.retry, true)}
        {button(t('goHome'), this.home)}
        {button(t('problem'), this.report)}
        {this.state.noMail ? <Text selectable style={{ fontFamily: F.t6, fontSize: 16, lineHeight: 26, color: C.ink, marginTop: 14 }}>{t('noMail', { email: BRAND.email })}</Text> : null}
      </ScrollView>
    );
  }
}
