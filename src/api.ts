// Typed wrappers around every Rust command. Types mirror the Rust structs.
import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

export interface AppInfo {
  name: string;
  version: string;
  publisher: string;
  developers: string;
  website: string;
  email: string;
  license: string;
}

export interface Settings {
  contextMenuEnabled: boolean;
  autostartEnabled: boolean;
  firstRunDone: boolean;
}

export type LinkKind = "website" | "email";

export const getAppInfo = (): Promise<AppInfo> => invoke("get_app_info");
export const getSettings = (): Promise<Settings> => invoke("get_settings");
export const setContextMenu = (enabled: boolean): Promise<Settings> =>
  invoke("set_context_menu", { enabled });
export const setAutostart = (enabled: boolean): Promise<Settings> =>
  invoke("set_autostart", { enabled });
export const newNote = (folder?: string): Promise<void> =>
  invoke("new_note", { folder: folder ?? null });
export const openAbout = (): Promise<void> => invoke("open_about");
export const showNotesList = (): Promise<void> => invoke("show_notes_list");
export const openLink = (kind: LinkKind): Promise<void> => invoke("open_link", { kind });
export const quitApp = (): Promise<void> => invoke("quit_app");

export const onSettingsChanged = (cb: (s: Settings) => void): Promise<UnlistenFn> =>
  listen<Settings>("settings-changed", (e) => cb(e.payload));

/** Turns a rejected command into a readable sentence. */
export function errorText(e: unknown): string {
  return typeof e === "string" ? e : e instanceof Error ? e.message : "Something went wrong.";
}
