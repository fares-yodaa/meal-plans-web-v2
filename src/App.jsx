import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import RecipesPage from './pages/RecipesPage.jsx';
import RecipeFormPage from './pages/RecipeFormPage.jsx';
import PlansPage from './pages/PlansPage.jsx';
import PlanDetailPage from './pages/PlanDetailPage.jsx';
import UsersPage from './pages/UsersPage.jsx';
import KitchenPage from './pages/KitchenPage.jsx';
import NewPlanPage from './pages/NewPlanPage.jsx';
import RecipePage from './pages/RecipePage.jsx';
import SpendingPage from './pages/SpendingPage.jsx';
import StorePage from './pages/StorePage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import SharedListPage from './pages/SharedListPage.jsx';
import StoreProfilePage from './pages/StoreProfilePage.jsx';
import SupermarketsPage from './pages/SupermarketsPage.jsx';

export default function App() {
  const { user, loading } = useAuth();

  return (
    <div className={user && user.role !== 'shopper' ? 'app-shell portal' : 'app-shell'}>
      {!loading && <Navbar key={user ? user.id : 'visitor'} />}
      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/recipes" element={<ProtectedRoute><RecipesPage /></ProtectedRoute>} />
          <Route path="/recipes/new" element={<ProtectedRoute roles={['admin', 'supermarket']}><RecipeFormPage /></ProtectedRoute>} />
          <Route path="/recipes/:id/edit" element={<ProtectedRoute roles={['admin']}><RecipeFormPage /></ProtectedRoute>} />
          <Route path="/plans" element={<ProtectedRoute roles={['shopper']}><PlansPage /></ProtectedRoute>} />
          <Route path="/plans/new" element={<ProtectedRoute roles={['shopper']}><NewPlanPage /></ProtectedRoute>} />
          <Route path="/plans/:id" element={<ProtectedRoute roles={['shopper']}><PlanDetailPage /></ProtectedRoute>} />
          <Route path="/users" element={<ProtectedRoute roles={['admin']}><UsersPage /></ProtectedRoute>} />
          <Route path="/recipes/:id" element={<ProtectedRoute><RecipePage /></ProtectedRoute>} />
          <Route path="/kitchen" element={<ProtectedRoute roles={['shopper']}><KitchenPage /></ProtectedRoute>} />
          <Route path="/spending" element={<ProtectedRoute roles={['shopper']}><SpendingPage /></ProtectedRoute>} />
          <Route path="/products" element={<ProtectedRoute roles={['supermarket']}><StorePage /></ProtectedRoute>} />
          <Route path="/products/new" element={<ProtectedRoute roles={['supermarket']}><StorePage key="new" adding /></ProtectedRoute>} />
          <Route path="/products/:id/edit" element={<ProtectedRoute roles={['supermarket']}><StorePage key="edit" /></ProtectedRoute>} />
          <Route path="/supermarkets" element={<ProtectedRoute roles={['admin']}><SupermarketsPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/profile/:section" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/store-profile" element={<ProtectedRoute roles={['supermarket']}><StoreProfilePage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute roles={['admin']}><SettingsPage /></ProtectedRoute>} />
          <Route path="/shared/:token" element={<SharedListPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
