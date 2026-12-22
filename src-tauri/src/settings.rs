use serde::{Deserialize, Serialize};
use std::path::PathBuf;

const SETTINGS_FILE: &str = "settings.json";

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LauncherSettings {
    /// RAM minimum en Go (Xms)
    #[serde(default = "default_ram_min")]
    pub ram_min_gb: u32,
    /// RAM maximum en Go (Xmx)
    #[serde(default = "default_ram_max")]
    pub ram_max_gb: u32,
    /// Dossier d'installation du jeu (None = défaut)
    #[serde(default)]
    pub game_dir: Option<String>,
    /// Résolution de la fenêtre du jeu
    #[serde(default = "default_res_width")]
    pub res_width: u32,
    #[serde(default = "default_res_height")]
    pub res_height: u32,
    /// Action du launcher après lancement du jeu
    #[serde(default = "default_post_launch")]
    pub post_launch_action: String,
    /// Discord Rich Presence activé
    #[serde(default = "default_true")]
    pub discord_rpc_enabled: bool,
}

fn default_ram_min() -> u32 { 2 }
fn default_ram_max() -> u32 { 4 }
fn default_res_width() -> u32 { 1280 }
fn default_res_height() -> u32 { 720 }
fn default_post_launch() -> String { "ask".to_string() }
fn default_true() -> bool { true }

impl Default for LauncherSettings {
    fn default() -> Self {
        Self {
            ram_min_gb: 2,
            ram_max_gb: 4,
            game_dir: None,
            res_width: 1280,
            res_height: 720,
            post_launch_action: "ask".to_string(),
            discord_rpc_enabled: true,
        }
    }
}

impl LauncherSettings {
    fn settings_file_path() -> Result<PathBuf, String> {
        let data_dir = dirs::data_dir()
            .ok_or_else(|| "Impossible de déterminer le dossier de données".to_string())?
            .join("idc-launcher");
        std::fs::create_dir_all(&data_dir)
            .map_err(|e| format!("Impossible de créer le dossier de données : {}", e))?;
        Ok(data_dir.join(SETTINGS_FILE))
    }

    pub fn load() -> Self {
        let path = match Self::settings_file_path() {
            Ok(p) => p,
            Err(_) => return Self::default(),
        };
        if !path.exists() {
            return Self::default();
        }
        let content = match std::fs::read_to_string(&path) {
            Ok(c) => c,
            Err(_) => return Self::default(),
        };
        serde_json::from_str(&content).unwrap_or_default()
    }

    pub fn save(&self) -> Result<(), String> {
        let path = Self::settings_file_path()?;
        let content = serde_json::to_string_pretty(self)
            .map_err(|e| format!("Erreur de sérialisation : {}", e))?;
        std::fs::write(&path, content)
            .map_err(|e| format!("Impossible d'écrire les settings : {}", e))?;
        Ok(())
    }

    /// RAM totale de la machine en Go.
    pub fn total_ram_gb() -> u32 {
        #[cfg(target_os = "macos")]
        {
            if let Ok(output) = std::process::Command::new("sysctl")
                .args(["-n", "hw.memsize"])
                .output()
            {
                if let Ok(s) = String::from_utf8(output.stdout) {
                    if let Ok(bytes) = s.trim().parse::<u64>() {
                        return (bytes / 1024 / 1024 / 1024) as u32;
                    }
                }
            }
        }
        #[cfg(target_os = "linux")]
        {
            if let Ok(content) = std::fs::read_to_string("/proc/meminfo") {
                for line in content.lines() {
                    if line.starts_with("MemTotal:") {
                        if let Some(kb) = line
                            .split_whitespace()
                            .nth(1)
                            .and_then(|v| v.parse::<u64>().ok())
                        {
                            return (kb / 1024 / 1024) as u32;
                        }
                    }
                }
            }
        }
        8
    }
}
