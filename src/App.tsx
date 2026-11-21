import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { applyThemeToDocument, useAppStore } from '@/app/useAppStore';
import { TopNavbar } from '@/components/layout/TopNavbar';
import { PlayPage } from '@/pages/PlayPage';
import { PracticePage } from '@/pages/PracticePage';
import { ResultsPage } from '@/pages/ResultsPage';
import { LibraryPage } from '@/pages/LibraryPage';
import { LeaderboardPage } from '@/pages/LeaderboardPage';
import { ProgressPage } from '@/pages/ProgressPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { DevSandboxPage } from '@/pages/DevSandboxPage';

export function App(): React.JSX.Element {
  const { settings } = useAppStore();

  useEffect(() => {
    applyThemeToDocument(settings.theme, settings.reducedMotion);
  }, [settings.theme, settings.reducedMotion]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
        <TopNavbar />
        <main>
          <Routes>
            <Route path="/" element={<PlayPage />} />
            <Route path="/play/:mode" element={<PracticePage />} />
            <Route path="/results/:sessionId" element={<ResultsPage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/dev-sandbox" element={<DevSandboxPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
