// Open/close state of the Configuración window (spec 017) and its current section.
import { create } from "zustand";

export type SettingsSection = "general" | "temas";

export const useSettingsWindow = create<{ open: boolean; section: SettingsSection }>(() => ({ open: false, section: "general" }));
export const openSettings = (section: SettingsSection = "general") => useSettingsWindow.setState({ open: true, section });
export const closeSettings = () => useSettingsWindow.setState({ open: false });
