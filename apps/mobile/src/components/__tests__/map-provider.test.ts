/** APK sem a chave do Google Maps usa o MapLibre; Expo Go, iOS e APK com a chave continuam no react-native-maps. */
import { describe, expect, it, jest } from '@jest/globals';

jest.mock('react-native-maps', () => ({}));
jest.mock('react-native-webview', () => ({ WebView: () => null }));

/* eslint-disable import/first */
import { ExecutionEnvironment } from 'expo-constants';

import { usesMapLibre } from '../territory-map';
/* eslint-enable import/first */

describe('usesMapLibre', () => {
  it('só no Android, sem a chave, fora do Expo Go', () => {
    expect(usesMapLibre('android', 'maplibre', ExecutionEnvironment.Standalone)).toBe(true);
    expect(usesMapLibre('android', 'maplibre', ExecutionEnvironment.StoreClient)).toBe(false);
    expect(usesMapLibre('android', 'google', ExecutionEnvironment.Standalone)).toBe(false);
    expect(usesMapLibre('ios', 'maplibre', ExecutionEnvironment.Standalone)).toBe(false);
    expect(usesMapLibre('android', undefined, ExecutionEnvironment.Standalone)).toBe(false);
  });
});
