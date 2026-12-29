/** Calls a command defined in src-tauri/src/commands.rs. */
export const call = (command, args) => window.__TAURI__.core.invoke(command, args);
