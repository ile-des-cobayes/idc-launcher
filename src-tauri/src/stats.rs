use serde::{Deserialize, Serialize};
use std::path::PathBuf;

const STATS_FILE: &str = "stats.json";

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct PlayerStats {
    /// Timestamp ISO 8601 du dernier login
    pub last_login: Option<String>,
    /// Nombre total de connexions
    pub login_count: u64,
    /// Temps de jeu total en secondes
    pub total_playtime_seconds: u64,
}

impl PlayerStats {
    fn stats_file_path() -> Result<PathBuf, String> {
        let data_dir = dirs::data_dir()
            .ok_or_else(|| "Impossible de déterminer le dossier de données".to_string())?
            .join("idc-launcher");
        std::fs::create_dir_all(&data_dir)
            .map_err(|e| format!("Impossible de créer le dossier de données : {}", e))?;
        Ok(data_dir.join(STATS_FILE))
    }

    pub fn load() -> Self {
        let path = match Self::stats_file_path() {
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

    fn save(&self) -> Result<(), String> {
        let path = Self::stats_file_path()?;
        let content = serde_json::to_string_pretty(self)
            .map_err(|e| format!("Erreur de sérialisation : {}", e))?;
        std::fs::write(&path, content)
            .map_err(|e| format!("Impossible d'écrire les stats : {}", e))?;
        Ok(())
    }

    /// Met à jour le last_login et incrémente le compteur de connexions.
    pub fn record_login(&mut self) -> Result<(), String> {
        self.last_login = Some(chrono::Utc::now().to_rfc3339());
        self.login_count += 1;
        self.save()
    }

    /// Ajoute du temps de jeu (en secondes).
    pub fn add_playtime(&mut self, seconds: u64) -> Result<(), String> {
        self.total_playtime_seconds += seconds;
        self.save()
    }
}
