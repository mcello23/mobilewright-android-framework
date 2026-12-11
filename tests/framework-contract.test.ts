import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { App, Device, Locator, Role, Screen } from 'mobilewright';
import defaultConfig, {
  createMobilewrightConfig,
  DEFAULT_ANDROID_BUNDLE_ID,
  DEFAULT_IOS_BUNDLE_ID,
} from '../mobilewright.config.js';
import { AppLifecycle } from '../src/helpers/app-lifecycle.js';
import {
  CatalogScreen,
  ItemDetailScreen,
  LOCALE_OPTION_LABELS,
  LOCALE_SETTINGS_HEADINGS,
  LoginScreen,
  SettingsScreen,
} from '../src/screens/index.js';

interface RecordedAction {
  target: string;
  action: string;
  args: unknown[];
}

interface MockScreenHarness {
  screen: Screen;
  actions: RecordedAction[];
  setKeyboardVisible: (visible: boolean) => void;
}

function createMockScreen(initialKeyboardVisible = false): MockScreenHarness {
  const actions: RecordedAction[] = [];
  let keyboardVisible = initialKeyboardVisible;

  const makeLocator = (descriptor: string): Locator => {
    const locator = {
      getByRole: vi.fn((role: Role, opts?: { name?: string | RegExp }) =>
        makeLocator(`${descriptor} >> role:${role}(${String(opts?.name ?? '')})`),
      ),
      getByTestId: vi.fn((testId: string) => makeLocator(`${descriptor} >> testId:${testId}`)),
      getByText: vi.fn((text: string | RegExp, opts?: { exact?: boolean }) =>
        makeLocator(`${descriptor} >> text:${String(text)}[exact=${String(opts?.exact)}]`),
      ),
      getByLabel: vi.fn((label: string, opts?: { exact?: boolean }) =>
        makeLocator(`${descriptor} >> label:${label}[exact=${String(opts?.exact)}]`),
      ),
      getByPlaceholder: vi.fn((placeholder: string, opts?: { exact?: boolean }) =>
        makeLocator(`${descriptor} >> placeholder:${placeholder}[exact=${String(opts?.exact)}]`),
      ),
      filter: vi.fn((opts?: { hasText?: string | RegExp }) =>
        makeLocator(`${descriptor} >> filter(hasText=${String(opts?.hasText ?? '')})`),
      ),
      first: vi.fn(() => makeLocator(`${descriptor} >> first()`)),
      last: vi.fn(() => makeLocator(`${descriptor} >> last()`)),
      nth: vi.fn((index: number) => makeLocator(`${descriptor} >> nth(${index})`)),
      tap: vi.fn(async (...args: unknown[]) => {
        actions.push({ target: descriptor, action: 'tap', args });
      }),
      fill: vi.fn(async (...args: unknown[]) => {
        actions.push({ target: descriptor, action: 'fill', args });
      }),
      clear: vi.fn(async (...args: unknown[]) => {
        actions.push({ target: descriptor, action: 'clear', args });
      }),
      setChecked: vi.fn(async (...args: unknown[]) => {
        actions.push({ target: descriptor, action: 'setChecked', args });
      }),
      check: vi.fn(async (...args: unknown[]) => {
        actions.push({ target: descriptor, action: 'check', args });
      }),
      uncheck: vi.fn(async (...args: unknown[]) => {
        actions.push({ target: descriptor, action: 'uncheck', args });
      }),
      scrollIntoViewIfNeeded: vi.fn(async (...args: unknown[]) => {
        actions.push({ target: descriptor, action: 'scrollIntoViewIfNeeded', args });
      }),
      waitFor: vi.fn(async (...args: unknown[]) => {
        actions.push({ target: descriptor, action: 'waitFor', args });
      }),
      isVisible: vi.fn(async (...args: unknown[]) => {
        actions.push({ target: descriptor, action: 'isVisible', args });
        return true;
      }),
    };
    return locator as unknown as Locator;
  };

  const screen = {
    keyboard: {
      isVisible: vi.fn(async () => {
        actions.push({ target: 'screen.keyboard', action: 'isVisible', args: [] });
        return keyboardVisible;
      }),
      hide: vi.fn(async () => {
        actions.push({ target: 'screen.keyboard', action: 'hide', args: [] });
        keyboardVisible = false;
      }),
    },
    getByRole: vi.fn((role: Role, opts?: { name?: string | RegExp }) =>
      makeLocator(`role:${role}(${String(opts?.name ?? '')})`),
    ),
    getByTestId: vi.fn((testId: string) => makeLocator(`testId:${testId}`)),
    getByText: vi.fn((text: string | RegExp, opts?: { exact?: boolean }) =>
      makeLocator(`text:${String(text)}[exact=${String(opts?.exact)}]`),
    ),
    getByLabel: vi.fn((label: string, opts?: { exact?: boolean }) =>
      makeLocator(`label:${label}[exact=${String(opts?.exact)}]`),
    ),
    getByPlaceholder: vi.fn((placeholder: string, opts?: { exact?: boolean }) =>
      makeLocator(`placeholder:${placeholder}[exact=${String(opts?.exact)}]`),
    ),
    swipe: vi.fn(async (...args: unknown[]) => {
      actions.push({ target: 'screen', action: 'swipe', args });
    }),
    goBack: vi.fn(async () => {
      actions.push({ target: 'screen', action: 'goBack', args: [] });
    }),
    screenshot: vi.fn(async (...args: unknown[]) => {
      actions.push({ target: 'screen', action: 'screenshot', args });
      return Buffer.from('mock-png');
    }),
  } as unknown as Screen;

  return {
    screen,
    actions,
    setKeyboardVisible: (visible: boolean) => {
      keyboardVisible = visible;
    },
  };
}

function createMockAppAndDevice(bundleId = DEFAULT_ANDROID_BUNDLE_ID) {
  const calls: Array<{ method: string; args: unknown[] }> = [];

  const app = {
    bundleId,
    clearData: vi.fn(async () => {
      calls.push({ method: 'app.clearData', args: [] });
    }),
  } as unknown as App;

  const device = {
    launchApp: vi.fn(async (...args: unknown[]) => {
      calls.push({ method: 'device.launchApp', args });
    }),
    terminateApp: vi.fn(async (...args: unknown[]) => {
      calls.push({ method: 'device.terminateApp', args });
    }),
    openUrl: vi.fn(async (...args: unknown[]) => {
      calls.push({ method: 'device.openUrl', args });
    }),
  } as unknown as Device;

  return { app, device, calls };
}

describe('mobilewright.config.ts contract', () => {
  it('defines multi-project Android & iOS configuration with Mobilewright 1.1.0 defaults', () => {
    expect(defaultConfig.testDir).toBe('./e2e');
    expect(defaultConfig.testMatch).toBe('**/*.test.ts');
    expect(defaultConfig.autoAppLaunch).toBe(true);
    expect(defaultConfig.viewTree).toBe('on-failure');
    expect(defaultConfig.workers).toBe(1);
    expect(defaultConfig.use?.animations).toBe('off');
    expect(defaultConfig.use?.screenshot).toBe('only-on-failure');
    expect(defaultConfig.expect?.timeout).toBe(15_000);

    // Reporters include both list and html (normalized by defineConfig)
    expect(Array.isArray(defaultConfig.reporter)).toBe(true);
    const reporters = defaultConfig.reporter as Array<[string, unknown?]>;
    expect(reporters.some(([name]) => name === 'list')).toBe(true);
    const htmlReporter = reporters.find(([name]) => name === 'html');
    expect(htmlReporter).toBeDefined();
    expect(htmlReporter?.[1]).toMatchObject({ open: 'never', outputFolder: 'mobilewright-report' });

    // Multi-project matrix
    const projectNames = defaultConfig.projects?.map((p) => p.name);
    expect(projectNames).toEqual(['android-emulator', 'ios-simulator']);

    const androidProject = defaultConfig.projects?.find((p) => p.name === 'android-emulator');
    const iosProject = defaultConfig.projects?.find((p) => p.name === 'ios-simulator');

    expect(androidProject?.use).toMatchObject({
      platform: 'android',
      deviceType: 'emulator',
      bundleId: DEFAULT_ANDROID_BUNDLE_ID,
    });
    expect(iosProject?.use).toMatchObject({
      platform: 'ios',
      deviceType: 'simulator',
      deviceName: /iPhone/,
      bundleId: DEFAULT_IOS_BUNDLE_ID,
    });
  });

  it('resolves env-driven APP_PATH, MOBILEWRIGHT_DEVICE_ID, and CI flags', () => {
    const cwd = '/workspace/app';
    const config = createMobilewrightConfig(
      {
        CI: 'true',
        APP_PATH: './builds/shopkit-debug.apk',
        MOBILEWRIGHT_DEVICE_ID: 'emulator-5554',
        ANDROID_BUNDLE_ID: 'com.custom.android',
        IOS_BUNDLE_ID: 'com.custom.ios',
      },
      cwd,
    );

    expect(config.retries).toBe(1);
    expect(config.forbidOnly).toBe(true);
    expect(config.deviceId).toBe('emulator-5554');

    const expectedPath = resolve(cwd, './builds/shopkit-debug.apk');
    const androidProject = config.projects?.find((p) => p.name === 'android-emulator');
    const iosProject = config.projects?.find((p) => p.name === 'ios-simulator');

    expect(androidProject?.use?.installApps).toBe(expectedPath);
    expect(androidProject?.use?.deviceId).toBe('emulator-5554');
    expect(androidProject?.use?.bundleId).toBe('com.custom.android');

    expect(iosProject?.use?.installApps).toBe(expectedPath);
    expect(iosProject?.use?.deviceId).toBe('emulator-5554');
    expect(iosProject?.use?.bundleId).toBe('com.custom.ios');
  });

  it('supports platform-specific app paths and preserves cloud URI schemes verbatim', () => {
    const config = createMobilewrightConfig(
      {
        ANDROID_APP_PATH: 'storage:android-build-42',
        IOS_APP_PATH: 'bs://ios-build-99',
      },
      '/workspace',
    );

    const androidProject = config.projects?.find((p) => p.name === 'android-emulator');
    const iosProject = config.projects?.find((p) => p.name === 'ios-simulator');

    expect(config.retries).toBe(0);
    expect(config.forbidOnly).toBe(false);
    expect(androidProject?.use?.installApps).toBe('storage:android-build-42');
    expect(iosProject?.use?.installApps).toBe('bs://ios-build-99');
  });
});

describe('BaseScreen & LoginScreen contract', () => {
  it('waits for readiness, masks password input, checks rememberMe, hides keyboard, and taps Sign In', async () => {
    const { screen, actions } = createMockScreen(true);
    const login = new LoginScreen(screen);

    await login.waitUntilReady(8_000);
    await login.signIn({
      email: 'qa@shopkit.example',
      password: 'TopSecretPassword!',
      rememberMe: true,
    });

    expect(actions).toEqual([
      {
        target: 'role:button(Sign In)',
        action: 'waitFor',
        args: [{ state: 'visible', timeout: 8_000 }],
      },
      {
        target: 'label:Email[exact=undefined]',
        action: 'fill',
        args: ['qa@shopkit.example'],
      },
      {
        target: 'label:Password[exact=undefined]',
        action: 'fill',
        args: ['TopSecretPassword!', { mask: true }],
      },
      {
        target: 'role:checkbox(/remember me/i)',
        action: 'setChecked',
        args: [true],
      },
      {
        target: 'screen.keyboard',
        action: 'isVisible',
        args: [],
      },
      {
        target: 'screen.keyboard',
        action: 'hide',
        args: [],
      },
      {
        target: 'role:button(Sign In)',
        action: 'tap',
        args: [],
      },
    ]);
  });

  it('skips keyboard hide when keyboard is already hidden and supports clearing/guest flows', async () => {
    const { screen, actions } = createMockScreen(false);
    const login = new LoginScreen(screen);

    expect(await login.isDisplayed()).toBe(true);
    await login.clearCredentials();
    await login.continueAsGuest();
    await login.dismissKeyboardIfVisible();
    await login.swipe('up', { distance: 400 });
    await login.goBack();
    const png = await login.captureScreenshot('screenshots/login.png');

    expect(png.toString()).toBe('mock-png');
    expect(actions.some((a) => a.action === 'hide')).toBe(false);
    expect(actions.map((a) => `${a.target}:${a.action}`)).toEqual([
      'role:button(Sign In):isVisible',
      'label:Email[exact=undefined]:clear',
      'label:Password[exact=undefined]:clear',
      'role:button(/continue as guest/i):tap',
      'screen.keyboard:isVisible',
      'screen:swipe',
      'screen:goBack',
      'screen:screenshot',
    ]);
  });
});

describe('CatalogScreen contract', () => {
  it('handles search, clear, category chips, product scroll+open, favorite toggle, and tabs', async () => {
    const { screen, actions } = createMockScreen(true);
    const catalog = new CatalogScreen(screen);

    await catalog.waitUntilReady();
    await catalog.search('Headphones');
    await catalog.clearSearch();
    await catalog.selectCategory('Audio');
    await catalog.openProduct('Studio Headphones', { direction: 'up', maxSwipes: 8 });
    await catalog.toggleFavorite('Studio Headphones');
    await catalog.openFavoritesTab();
    await catalog.openSettingsTab();
    await catalog.openCatalogTab();

    expect(actions).toEqual([
      { target: 'testId:catalog_list', action: 'waitFor', args: [{ state: 'visible' }] },
      { target: 'testId:catalog_search_input', action: 'fill', args: ['Headphones'] },
      { target: 'screen.keyboard', action: 'isVisible', args: [] },
      { target: 'screen.keyboard', action: 'hide', args: [] },
      { target: 'testId:catalog_search_input', action: 'clear', args: [] },
      {
        target: 'role:button(Audio)',
        action: 'scrollIntoViewIfNeeded',
        args: [undefined],
      },
      { target: 'role:button(Audio)', action: 'tap', args: [] },
      {
        target: 'role:listitem() >> filter(hasText=Studio Headphones) >> first()',
        action: 'scrollIntoViewIfNeeded',
        args: [{ direction: 'up', maxSwipes: 8 }],
      },
      {
        target: 'role:listitem() >> filter(hasText=Studio Headphones) >> first()',
        action: 'tap',
        args: [],
      },
      {
        target: 'label:Favorite Studio Headphones[exact=false]',
        action: 'scrollIntoViewIfNeeded',
        args: [undefined],
      },
      {
        target: 'label:Favorite Studio Headphones[exact=false]',
        action: 'tap',
        args: [],
      },
      { target: 'role:tab(/favorites|favoritos/i)', action: 'tap', args: [] },
      { target: 'role:tab(/settings|configurações|ajustes/i)', action: 'tap', args: [] },
      { target: 'role:tab(/catalog|catálogo/i)', action: 'tap', args: [] },
    ]);
  });
});

describe('ItemDetailScreen contract', () => {
  it('scrolls to specifications/reviews, adds to cart, toggles favorite, and navigates back', async () => {
    const { screen, actions } = createMockScreen();
    const detail = new ItemDetailScreen(screen);

    await detail.waitUntilReady();
    await detail.scrollToSpecifications();
    await detail.scrollToReviews();
    await detail.addToCart();
    await detail.toggleFavorite();
    await detail.navigateBack();

    expect(actions).toEqual([
      { target: 'testId:item_detail_screen', action: 'waitFor', args: [{ state: 'visible' }] },
      {
        target: 'text:Specifications[exact=true]',
        action: 'scrollIntoViewIfNeeded',
        args: [undefined],
      },
      {
        target: 'text:Customer Reviews[exact=true]',
        action: 'scrollIntoViewIfNeeded',
        args: [undefined],
      },
      {
        target: 'role:button(/add to cart/i)',
        action: 'scrollIntoViewIfNeeded',
        args: [undefined],
      },
      { target: 'role:button(/add to cart/i)', action: 'tap', args: [] },
      { target: 'testId:item_detail_favorite_button', action: 'tap', args: [] },
      { target: 'label:Navigate back[exact=undefined]', action: 'tap', args: [] },
    ]);
  });
});

describe('SettingsScreen contract', () => {
  it('toggles switches, selects theme & locale with scrollIntoViewIfNeeded, and signs out', async () => {
    const { screen, actions } = createMockScreen();
    const settings = new SettingsScreen(screen);

    await settings.waitUntilReady();
    await settings.setDarkMode(true);
    await settings.setNotifications(false);
    await settings.selectTheme('Dark');
    await settings.selectLocale('pt-BR');
    await settings.signOut();

    expect(actions).toEqual([
      { target: 'testId:settings_screen', action: 'waitFor', args: [{ state: 'visible' }] },
      {
        target: 'role:switch(/dark mode|modo escuro|modo oscuro/i)',
        action: 'setChecked',
        args: [true],
      },
      {
        target: 'role:switch(/notifications|notificações|notificaciones/i)',
        action: 'setChecked',
        args: [false],
      },
      { target: 'text:Dark[exact=true]', action: 'tap', args: [] },
      {
        target: `text:${LOCALE_OPTION_LABELS['pt-BR']}[exact=true]`,
        action: 'scrollIntoViewIfNeeded',
        args: [undefined],
      },
      {
        target: `text:${LOCALE_OPTION_LABELS['pt-BR']}[exact=true]`,
        action: 'tap',
        args: [],
      },
      {
        target: 'role:button(/sign out|sair|cerrar sesión/i)',
        action: 'scrollIntoViewIfNeeded',
        args: [undefined],
      },
      { target: 'role:button(/sign out|sair|cerrar sesión/i)', action: 'tap', args: [] },
    ]);
  });

  it('exposes semantic locator getters and localized headings across all Screen Objects', async () => {
    const { screen, actions } = createMockScreen();
    const login = new LoginScreen(screen);
    const catalog = new CatalogScreen(screen);
    const detail = new ItemDetailScreen(screen);
    const settings = new SettingsScreen(screen);

    await login.heading.isVisible();
    await login.errorBanner.isVisible();
    await catalog.emptyStateText.isVisible();
    await catalog.productTitle('USB-C Travel Dock').isVisible();
    await detail.title.isVisible();
    await detail.price.isVisible();
    await detail.addedConfirmation.isVisible();
    await settings.languageSectionHeading.isVisible();

    expect(LOCALE_SETTINGS_HEADINGS).toEqual({
      'en-US': 'App Language',
      'pt-BR': 'Idioma do Aplicativo',
      'es-ES': 'Idioma de la Aplicación',
    });

    expect(actions.map((a) => `${a.target}:${a.action}`)).toEqual([
      'role:header(/sign in/i):isVisible',
      'testId:login_error_banner:isVisible',
      'text:/no items found/i[exact=undefined]:isVisible',
      'text:USB-C Travel Dock[exact=undefined]:isVisible',
      'testId:item_detail_title:isVisible',
      'testId:item_detail_price:isVisible',
      'text:/added to cart/i[exact=undefined]:isVisible',
      'testId:settings_language_heading:isVisible',
    ]);
  });
});

describe('AppLifecycle helper contract', () => {
  it('clears app data before launching on launchFresh and forwards BCP-47 locales', async () => {
    const { app, device, calls } = createMockAppAndDevice('com.example.shopkit');
    const lifecycle = new AppLifecycle(app, device);

    await lifecycle.launchFresh({ locales: ['pt-BR'] });

    expect(calls).toEqual([
      { method: 'app.clearData', args: [] },
      { method: 'device.launchApp', args: ['com.example.shopkit', { locales: ['pt-BR'] }] },
    ]);
  });

  it('terminates and relaunches WITHOUT clearing app data on relaunch()', async () => {
    const { app, device, calls } = createMockAppAndDevice('com.example.shopkit.ios');
    const lifecycle = new AppLifecycle(app, device);

    await lifecycle.relaunch();
    await lifecycle.openDeepLink('shopkit://catalog/audio');
    await lifecycle.terminate();

    expect(calls).toEqual([
      { method: 'device.terminateApp', args: ['com.example.shopkit.ios'] },
      { method: 'device.launchApp', args: ['com.example.shopkit.ios', undefined] },
      { method: 'device.openUrl', args: ['shopkit://catalog/audio'] },
      { method: 'device.terminateApp', args: ['com.example.shopkit.ios'] },
    ]);
  });

  it('honors an explicit bundleId override', async () => {
    const { app, device, calls } = createMockAppAndDevice('com.example.default');
    const lifecycle = new AppLifecycle(app, device, { bundleId: 'com.example.override' });

    await lifecycle.relaunch();

    expect(lifecycle.bundleId).toBe('com.example.override');
    expect(calls[0]?.args).toEqual(['com.example.override']);
    expect(calls[1]?.args).toEqual(['com.example.override', undefined]);
  });
});
