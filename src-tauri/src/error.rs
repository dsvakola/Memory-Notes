//! Application error type returned by every command.

use serde::{Serialize, Serializer};

#[derive(Debug, thiserror::Error)]
pub enum AppError {
    #[error("Could not read or write a file: {0}")]
    Io(#[from] std::io::Error),
    #[error("The settings file is damaged: {0}")]
    Json(#[from] serde_json::Error),
    #[error("Windows registry error: {0}")]
    Registry(String),
    #[error("Window error: {0}")]
    Window(String),
    #[error("{0}")]
    Other(String),
}

impl From<tauri::Error> for AppError {
    fn from(e: tauri::Error) -> Self {
        AppError::Window(e.to_string())
    }
}

impl Serialize for AppError {
    fn serialize<S: Serializer>(&self, s: S) -> Result<S::Ok, S::Error> {
        s.serialize_str(&self.to_string())
    }
}

pub type AppResult<T> = Result<T, AppError>;
