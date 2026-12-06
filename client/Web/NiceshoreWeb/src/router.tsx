import { createBrowserRouter } from 'react-router';
import AppLayout from './components/AppLayout';
import { GuestOnly, RequireAuth } from './components/RouteGuards';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';

export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      // { path: '/signup', element: <SignUpPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <HomePage /> },
          // { path: 'explore', element: <ExplorePage /> },
          // { path: 'beach/:id', element: <BeachPage /> },
          // { path: 'saved', element: <SavedPage /> },
          // { path: 'profile', element: <ProfilePage /> },
          // { path: 'settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
]);