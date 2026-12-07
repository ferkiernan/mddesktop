// Mounts the Configuración window on demand (it and the Temas preview editor load only when opened).
import { lazy, Suspense } from "react";
import { useSettingsWindow } from "./store";

const SettingsWindow = lazy(() => import("./SettingsWindow"));

export function SettingsHost() {
  const open = useSettingsWindow((s) => s.open);
  if (!open) return null;
  return (
    <Suspense fallback={null}>
      <SettingsWindow />
    </Suspense>
  );
}
