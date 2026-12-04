import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import type { Bill } from '../types';
import {
  parsePersistedLedger,
  serializeBills,
  STORAGE_KEY,
} from './ledgerStore';

export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}

export async function loadNativeBills(): Promise<Bill[] | null> {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }
  try {
    const { value } = await Preferences.get({ key: STORAGE_KEY });
    return parsePersistedLedger(value);
  } catch {
    return null;
  }
}

export async function saveNativeBills(bills: Bill[]): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }
  try {
    await Preferences.set({
      key: STORAGE_KEY,
      value: serializeBills(bills),
    });
  } catch {
    // localStorage mirror remains intact even if native storage fails.
  }
}
