import { describe, expect, it } from 'vitest';
import { MENU_MARGIN, menuPosition } from './menuPosition';

const window = { width: 1920, height: 1080 };
const menu = { width: 300, height: 220 };

describe('the right-click menu stays inside the window (spec 097, criterion 6)', () => {
  it('opens at the mouse when there is room', () => {
    expect(menuPosition({ x: 400, y: 300 }, menu, window)).toEqual({ x: 400, y: 300 });
  });

  it('near the bottom or the right edge it moves back just enough', () => {
    expect(menuPosition({ x: 400, y: 1000 }, menu, window)).toEqual({ x: 400, y: 1080 - 220 - MENU_MARGIN });
    expect(menuPosition({ x: 1900, y: 1070 }, menu, window)).toEqual({
      x: 1920 - 300 - MENU_MARGIN,
      y: 1080 - 220 - MENU_MARGIN,
    });
  });

  it('larger than the window, it starts from the corner', () => {
    expect(menuPosition({ x: 50, y: 100 }, menu, { width: 200, height: 150 })).toEqual({
      x: MENU_MARGIN,
      y: MENU_MARGIN,
    });
  });
});
