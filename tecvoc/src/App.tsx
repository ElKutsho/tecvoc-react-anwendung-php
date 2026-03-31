import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { LanguageSelectPage } from './pages/LanguageSelectPage';
import { LoginPage } from './pages/LoginPage';
import { LandingPage } from './pages/LandingPage';
import { LernmodusPage } from './pages/LernmodusPage';
import { QuizPage } from './pages/QuizPage';
import { WordManagementPage } from './pages/WordManagementPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { FachbereichePage } from './pages/FachbereichePage';
import { SchreibkontrollePage } from './pages/SchreibkontrollePage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/language"
            element={
              <ProtectedRoute>
                <LanguageSelectPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/landing"
            element={
              <ProtectedRoute>
                <LandingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lernmodus"
            element={
              <ProtectedRoute>
                <LernmodusPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quiz"
            element={
              <ProtectedRoute>
                <QuizPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/schreibkontrolle"
            element={
              <ProtectedRoute>
                <SchreibkontrollePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/words"
            element={
              <ProtectedRoute roles={['student', 'teacher', 'admin']}>
                <WordManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute roles={['teacher', 'admin']}>
                <UserManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fachbereiche"
            element={
              <ProtectedRoute roles={['admin']}>
                <FachbereichePage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
