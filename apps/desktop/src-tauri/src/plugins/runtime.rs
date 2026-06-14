use std::collections::HashMap;

use super::{PluginHook, PluginInfo, PluginManifest};

pub struct PluginRuntime {
    plugins: HashMap<String, PluginManifest>,
}

impl PluginRuntime {
    pub fn new() -> Self {
        Self {
            plugins: HashMap::new(),
        }
    }

    pub fn register(&mut self, manifest: PluginManifest) {
        log::info!("Registering plugin: {} v{}", manifest.name, manifest.version);
        self.plugins.insert(manifest.id.clone(), manifest);
    }

    pub fn unregister(&mut self, id: &str) {
        self.plugins.remove(id);
    }

    pub fn get_plugins_for_hook(&self, hook: &PluginHook) -> Vec<&PluginManifest> {
        self.plugins
            .values()
            .filter(|p| p.hooks.contains(hook))
            .collect()
    }

    pub fn list_plugins(&self) -> Vec<PluginInfo> {
        self.plugins
            .values()
            .map(|p| PluginInfo {
                id: p.id.clone(),
                name: p.name.clone(),
                version: p.version.clone(),
                enabled: true,
                has_ui: false,
            })
            .collect()
    }
}
