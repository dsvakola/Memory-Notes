// Phase 1 note: proves the right-click entries reach the app with the right target.
// The full note design, saving and placement arrive in the next phases.
import { revealWhenReady, suppressBrowserMenu } from "./window";

const q = new URLSearchParams(location.search);
const kind = q.get("kind") === "folder" ? "folder" : "desktop";
const path = q.get("path") ?? "";
const where = document.getElementById("where") as HTMLElement;
where.textContent = kind === "folder" ? `Folder: ${path}` : "Desktop note";
where.title = where.textContent;
document.title = kind === "folder" ? `Memory Note – ${path.split("\\").pop() || path}` : "Memory Note";

suppressBrowserMenu();
revealWhenReady();
(document.getElementById("text") as HTMLTextAreaElement).focus();
