// Notes list window (Phase 1: empty list, settings and status bar).
import { Menu, MenuItem, CheckMenuItem, PredefinedMenuItem } from "@tauri-apps/api/menu";
import * as api from "./api";
import { StatusBar } from "./statusbar";
import { suppressBrowserMenu, escToClose } from "./window";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const status = new StatusBar($("status"));
const chkAuto = $<HTMLInputElement>("chk-autostart");
const chkCtx = $<HTMLInputElement>("chk-ctxmenu");
let current: api.Settings | null = null;

function render(s: api.Settings): void {
  current = s;
  chkAuto.checked = s.autostartEnabled;
  chkCtx.checked = s.contextMenuEnabled;
}

async function createNote(): Promise<void> {
  status.set("Creating a new note…");
  try {
    await api.newNote();
    status.set("New note created on the desktop.", true);
  } catch (e) {
    status.set(api.errorText(e), true);
  }
}

async function toggle(kind: "auto" | "ctx", on: boolean): Promise<void> {
  try {
    if (kind === "auto") {
      render(await api.setAutostart(on));
      status.set(on ? "Memory Notes will start when you sign in." : "Memory Notes will not start at sign-in.", true);
    } else {
      render(await api.setContextMenu(on));
      status.set(on ? "“New Memory Note” added to the right-click menu." : "“New Memory Note” removed from the right-click menu.", true);
    }
  } catch (e) {
    if (current) render(current);
    status.set(api.errorText(e), true);
  }
}

async function showContextMenu(e: MouseEvent): Promise<void> {
  const t = e.target as HTMLElement | null;
  if (t?.closest("input, textarea")) return;
  e.preventDefault();
  const s = current ?? (await api.getSettings());
  const menu = await Menu.new({
    items: [
      await MenuItem.new({ text: "New Memory Note", accelerator: "Ctrl+N", action: () => void createNote() }),
      await PredefinedMenuItem.new({ item: "Separator" }),
      await CheckMenuItem.new({ text: "Start with Windows", checked: s.autostartEnabled, action: () => void toggle("auto", !s.autostartEnabled) }),
      await CheckMenuItem.new({ text: "Show in right-click menu", checked: s.contextMenuEnabled, action: () => void toggle("ctx", !s.contextMenuEnabled) }),
      await PredefinedMenuItem.new({ item: "Separator" }),
      await MenuItem.new({ text: "About Memory Notes", action: () => void api.openAbout() }),
      await MenuItem.new({ text: "Exit", action: () => void api.quitApp() }),
    ],
  });
  status.set("Choose an action from the menu");
  await menu.popup();
  status.idle();
}

suppressBrowserMenu();
escToClose();
document.addEventListener("contextmenu", (e) => void showContextMenu(e));
$("btn-new").addEventListener("click", () => void createNote());
chkAuto.addEventListener("change", () => void toggle("auto", chkAuto.checked));
chkCtx.addEventListener("change", () => void toggle("ctx", chkCtx.checked));
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key.toLowerCase() === "n") {
    e.preventDefault();
    void createNote();
  }
});
void api.getSettings().then(render);
void api.onSettingsChanged(render);
