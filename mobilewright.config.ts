import { resolve } from 'node:path';
import { defineConfig, type MobilewrightConfig } from 'mobilewright';

export const DEFAULT_ANDROID_BUNDLE_ID = 'com.example.shopkit';
export const DEFAULT_IOS_BUNDLE_ID = 'com.example.shopkit.ios';

function resolveOptionalAppPath(rawPath: string | undefined, cwd: string): string | undefined {
  const trimmed = rawPath?.trim();
  if (!trimmed) {
    return undefined;
  }
  // Pass remote cloud references (e.g. storage:, bs://, file:) through unchanged
  if (/^[a-z][a-z0-9+.-]+:/i.test(trimmed)) {
    return trimmed;
  }
  return resolve(cwd, trimmed);
}

/**
 * Builds the Mobilewright 1.1.0 configuration from environment variables.
 *
 * Supported env vars:
 * - `APP_PATH`: fallback APK/IPA path shared across projects
 * - `ANDROID_APP_PATH`: Android APK path (overrides `APP_PATH` for `android-emulator`)
 * - `IOS_APP_PATH`: iOS IPA/.app path (overrides `APP_PATH` for `ios-simulator`)
 * - `ANDROID_BUNDLE_ID` / `IOS_BUNDLE_ID` / `APP_BUNDLE_ID`: target app identifiers
 * - `MOBILEWRIGHT_DEVICE_ID`: explicit local device serial / UDID override
 * - `CI`: enables retries and `forbidOnly`
 */
export function createMobilewrightConfig(
  env: NodeJS.ProcessEnv = process.env,
  cwd: string = process.cwd(),
): MobilewrightConfig {
  const isCI = Boolean(env['CI']);
  const deviceId = env['MOBILEWRIGHT_DEVICE_ID']?.trim() || undefined;

  const sharedAppPath = resolveOptionalAppPath(env['APP_PATH'], cwd);
  const androidAppPath = resolveOptionalAppPath(env['ANDROID_APP_PATH'], cwd) ?? sharedAppPath;
  const iosAppPath = resolveOptionalAppPath(env['IOS_APP_PATH'], cwd) ?? sharedAppPath;

  const androidBundleId =
    env['ANDROID_BUNDLE_ID']?.trim() || env['APP_BUNDLE_ID']?.trim() || DEFAULT_ANDROID_BUNDLE_ID;
  const iosBundleId =
    env['IOS_BUNDLE_ID']?.trim() || env['APP_BUNDLE_ID']?.trim() || DEFAULT_IOS_BUNDLE_ID;

  return defineConfig({
    testDir: './e2e',
    testMatch: '**/*.test.ts',
    timeout: 90_000,
    retries: isCI ? 1 : 0,
    workers: 1,
    forbidOnly: isCI,
    autoAppLaunch: true,
    viewTree: 'on-failure',
    use: {
      animations: 'off',
      screenshot: 'only-on-failure',
      actionTimeout: 10_000,
      appLaunchTimeout: 30_000,
      installTimeout: 90_000,
    },
    expect: {
      timeout: 15_000,
    },
    reporter: [['list'], ['html', { open: 'never' }]],
    ...(deviceId ? { deviceId } : {}),
    projects: [
      {
        name: 'android-emulator',
        use: {
          platform: 'android',
          deviceType: 'emulator',
          bundleId: androidBundleId,
          ...(androidAppPath ? { installApps: androidAppPath } : {}),
          ...(deviceId ? { deviceId } : {}),
        },
      },
      {
        name: 'ios-simulator',
        use: {
          platform: 'ios',
          deviceType: 'simulator',
          deviceName: /iPhone/,
          bundleId: iosBundleId,
          ...(iosAppPath ? { installApps: iosAppPath } : {}),
          ...(deviceId ? { deviceId } : {}),
        },
      },
    ],
  });
}

export default createMobilewrightConfig();
