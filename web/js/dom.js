export const $ = (selector, root = document) => root.querySelector(selector);

/** Side of the square scene, in art pixels. Every sprite coordinate uses this space. */
export const SCENE_SIZE = 320;
