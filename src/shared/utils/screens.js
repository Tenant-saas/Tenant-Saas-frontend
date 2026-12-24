import { screens } from '../constants/screens.js';

export const allScreens = screens;

export function getScreensByPanel(panel) {
  return screens.filter((screen) => screen.panel === panel);
}

export function getScreenByPath(pathname) {
  return screens.find((screen) => screen.path === pathname);
}

export function getModuleScreens(panel, moduleName) {
  return screens.filter((screen) => screen.panel === panel && screen.module === moduleName);
}

export function slugify(value = '') {
  return value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function findTabPath(screen, tabLabel) {
  const match = getModuleScreens(screen.panel, screen.module).find(
    (item) => item.screen.toLowerCase() === tabLabel.toLowerCase() || slugify(item.screen) === slugify(tabLabel),
  );
  return match?.path;
}

export function nextScreenPath(screen) {
  return screen.ctaTo || getModuleScreens(screen.panel, screen.module)[0]?.path;
}
