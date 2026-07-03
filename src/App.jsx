import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home        from './pages/Home';
import Login       from './pages/Login';
import Register    from './pages/Register';
import Dashboard   from './pages/Dashboard';
import Browse      from './pages/Browse';
import UserProfile from './pages/UserProfile';
import MyProfile   from './pages/MyProfile';
import Messages    from './pages/Messages';
import NotFound    from './pages/NotFound';
import PrivateRoute from './components/PrivateRoute';

import AdminRoute from './components/admin/AdminRoute';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminSkills from './pages/admin/AdminSkills';
import AdminExchanges from './pages/admin/AdminExchanges';
import AdminRatings from './pages/admin/AdminRatings';
import AdminMessages from './pages/admin/AdminMessages';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"         element={<Home />} />
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard"   element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/browse"      element={<PrivateRoute><Browse /></PrivateRoute>} />
        <Route path="/profile/me"  element={<PrivateRoute><MyProfile /></PrivateRoute>} />
        <Route path="/profile/:id" element={<PrivateRoute><UserProfile /></PrivateRoute>} />
        <Route path="/messages"    element={<PrivateRoute><Messages /></PrivateRoute>} />

        {/* 404 — must be last */}
        <Route path="*" element={<NotFound />} />

        
{/* admin */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="skills" element={<AdminSkills />} />
          <Route path="exchanges" element={<AdminExchanges />} />
          <Route path="ratings" element={<AdminRatings />} />
          <Route path="messages" element={<AdminMessages />} />
        </Route>


      </Routes>
    </BrowserRouter>
  );
}

export default App;