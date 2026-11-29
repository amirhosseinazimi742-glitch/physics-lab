import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { ChaptersIndexPage } from './pages/ChaptersIndexPage';
import { FormulasPage } from './pages/FormulasPage';
import { CalculatorsPage } from './pages/CalculatorsPage';
import { QuizzesPage } from './pages/QuizzesPage';
import { AboutPage } from './pages/AboutPage';

// Lazy load heavy 3D scenes/pages
const WaveLabPage = lazy(() =>
  import('./pages/WaveLabPage').then((m) => ({ default: m.WaveLabPage })),
);
const ChapterPage = lazy(() =>
  import('./pages/ChapterPage').then((m) => ({ default: m.ChapterPage })),
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4">
      <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
        در حال بارگذاری محیط آزمایشگاه...
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
          <ScrollToTop />
          <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#070B14] dark:text-slate-100">
            <Navbar />
            <main className="flex-1">
              <ErrorBoundary fallbackTitle="خطا در بارگذاری صفحه">
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/chapters" element={<ChaptersIndexPage />} />
                    <Route path="/chapters/:id" element={<ChapterPage />} />
                    <Route path="/wave-lab" element={<WaveLabPage />} />
                    <Route path="/formulas" element={<FormulasPage />} />
                    <Route path="/calculators" element={<CalculatorsPage />} />
                    <Route path="/quizzes" element={<QuizzesPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </ErrorBoundary>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </MotionConfig>
    </ThemeProvider>
  );
}
