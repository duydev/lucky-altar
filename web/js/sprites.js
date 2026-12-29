/** Toolbar buttons, left to right. Each name is an action, and `ic_<name>.png` its icon. */
export const TOOLBAR = [
  { action: 'shop', label: 'Cửa hàng' },
  { action: 'grid', label: 'Sổ công đức' },
  { action: 'pin', label: 'Ghim' },
  { action: 'rocket', label: 'Khai trương' },
  { action: 'minus', label: 'Thu nhỏ' },
  { action: 'plus', label: 'Phóng to' },
  { action: 'bell', label: 'Rung chuông' },
  { action: 'close', label: 'Ẩn bàn thờ' },
];

export const SPRITES = [
  'shrine',
  'than_tai',
  'ong_dia',
  'bat_huong',
  'ong_xam',
  'the_xam',
  'mo',
  'dui_mo',
  'tay_lay',
  'binh_hoa',
  'mam_qua',
  'chan_den',
  'ban_tra',
  'khay_nuoc',
  'coc_vang',
  ...TOOLBAR.map(({ action }) => `ic_${action}`),
];

export const images = {};

/** Resolves once every sprite has loaded. A missing sprite is skipped, not fatal. */
export const loadSprites = () =>
  Promise.all(
    SPRITES.map(
      (name) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = image.onerror = resolve;
          image.src = `sprites/${name}.png`;
          images[name] = image;
        }),
    ),
  );
