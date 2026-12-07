import { createBrowserRouter, Navigate } from 'react-router';
import AppLayout from './components/AppLayout';
import { GuestOnly, RequireAuth } from './components/RouteGuards';
import BeachPage from './pages/BeachPage';
import ExplorePage from './pages/ExplorePage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import MapPage from './pages/MapPage';
import ProfilePage from './pages/ProfilePage';
import SavedPage from './pages/SavedPage';
import SettingsPage from './pages/SettingsPage';
import SignUpPage from './pages/SignUpPage';

export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignUpPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'explore', element: <ExplorePage /> },
          { path: 'map', element: <MapPage /> },
          { path: 'beach/:id', element: <BeachPage /> },
          { path: 'saved', element: <SavedPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
  // Unknown addresses go home (or to login when signed out).
  { path: '*', element: <Navigate to="/" replace /> },
]);