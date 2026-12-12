//! Shared application state.

use crate::settings::{self, Settings};
use std::path::PathBuf;
use std::sync::Mutex;
use std::sync::atomic::AtomicU32;
use tauri::Wry;
use tauri::menu::CheckMenuItem;

pub struct TrayChecks {
    pub autostart: CheckMenuItem<Wry>,
    pub context_menu: CheckMenuItem<Wry>,
}

pub struct AppState {
    pub data_dir: PathBuf,
    pub settings: Mutex<Settings>,
    pub tray_checks: Mutex<Option<TrayChecks>>,
    pub note_counter: AtomicU32,
}

impl AppState {
    pub fn new(data_dir: PathBuf) -> Self {
        let s = settings::load(&data_dir);
        Self {
            data_dir,
            settings: Mutex::new(s),
            tray_checks: Mutex::new(None),
            note_counter: AtomicU32::new(0),
        }
    }

    pub fn settings(&self) -> Settings {
        self.settings.lock().map(|s| s.clone()).unwrap_or_default()
    }
}
