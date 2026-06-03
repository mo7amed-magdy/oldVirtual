/**
 * Desktop App Shell
 *
 * This is the root component for the Tauri desktop app.
 * It wraps the synced Frontend components with desktop-specific
 * providers and routing (react-router-dom instead of Next.js).
 *
 * The actual UI components come from src/frontend/ (auto-synced
 * from the Frontend project on every `npm run dev` / `npm run build`).
 */

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Virtual Tracker — Desktop</h1>
          <p className="text-muted-foreground">
            Frontend components synced and ready.
          </p>
          <p className="text-sm text-muted-foreground/60">
            Replace this with your app shell once routing is wired up.
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;
