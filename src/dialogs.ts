// File: src/dialogs.ts
import { Platform, Alert as RNAlert, type AlertButton } from 'react-native';

// Drop-in replacement for Alert.alert that also works in a web browser.
export const Alert = {
  alert(title: string, message?: string, buttons?: AlertButton[]) {
    if (Platform.OS !== 'web') {
      RNAlert.alert(title, message, buttons);
      return;
    }

    const w = globalThis as any;
    const text = message ? `${title}\n\n${message}` : title;

    if (!buttons || buttons.length <= 1) {
      w.alert(text);
      buttons?.[0]?.onPress?.();
      return;
    }

    const cancel = buttons.find((b) => b.style === 'cancel');
    const action = buttons.find((b) => b.style !== 'cancel');

    if (w.confirm(text)) {
      action?.onPress?.();
    } else {
      cancel?.onPress?.();
    }
  },
};