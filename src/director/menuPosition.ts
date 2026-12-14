import type { ScreenPoint } from '../ui/Board';

/** Space kept between the menu and the edges of the window. */
export const MENU_MARGIN = 8;

interface Size {
  width: number;
  height: number;
}

/**
 * Where the right-click menu goes: at the mouse, moved back as much as it
 * takes to stay whole inside the window (spec 097, 2.6). A menu larger than
 * the window starts from the top left corner and scrolls.
 */
export function menuPosition(mouse: ScreenPoint, menu: Size, window: Size): ScreenPoint {
  const inside = (at: number, size: number, room: number) =>
    Math.max(MENU_MARGIN, Math.min(at, room - size - MENU_MARGIN));
  return {
    x: inside(mouse.x, menu.width, window.width),
    y: inside(mouse.y, menu.height, window.height),
  };
}
