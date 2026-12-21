import { StrictMode, lazy, Suspense } from "react"
import { createRoot } from "react-dom/client"

const App = lazy(() => new URLSearchParams(location.search).get("preview") === "theme-config"
  ? import("./ThemeConfigDemo")
  : import("./App").then(module => ({default: module.App})))

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={null}><App /></Suspense>
  </StrictMode>
)
