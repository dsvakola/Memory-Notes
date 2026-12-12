// Status bar: live messages on the left, "Vidyasagar Academy | v<version>" on the right.
import { getAppInfo } from "./api";

const IDLE = "Ready";

export class StatusBar {
  private readonly msg: HTMLElement;
  private timer = 0;

  constructor(root: HTMLElement) {
    root.classList.add("statusbar");
    root.setAttribute("role", "status");
    this.msg = document.createElement("span");
    this.msg.className = "status-msg";
    this.msg.textContent = IDLE;
    const brand = document.createElement("span");
    brand.className = "status-brand";
    brand.textContent = "Vidyasagar Academy";
    root.replaceChildren(this.msg, brand);
    void getAppInfo().then((i) => (brand.textContent = `Vidyasagar Academy | v${i.version}`));
    this.trackHints();
  }

  /** Shows a message; `hold` keeps it for a few seconds before returning to idle. */
  set(text: string, hold = false): void {
    window.clearTimeout(this.timer);
    this.msg.textContent = text;
    if (hold) this.timer = window.setTimeout(() => (this.msg.textContent = IDLE), 4000);
  }

  idle(): void {
    window.clearTimeout(this.timer);
    this.msg.textContent = IDLE;
  }

  /** Any element with data-status shows that text while pointed at or focused. */
  private trackHints(): void {
    const hint = (e: Event) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-status]");
      if (el?.dataset.status) this.set(el.dataset.status);
    };
    const leave = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest("[data-status]")) this.idle();
    };
    document.addEventListener("pointerover", hint);
    document.addEventListener("focusin", hint);
    document.addEventListener("pointerout", leave);
    document.addEventListener("focusout", leave);
  }
}
