import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import ExpensesPage from './pages/ExpensesPage';
import 'bootstrap/dist/css/bootstrap.min.css';
import IncomesPage from "./pages/IncomesPage.tsx";
import React from "react";
import UsersPage from "./pages/UsersPage.tsx";
import ProfilePage from "./pages/ProfilePage.tsx";

function App() {
    return (
        <AuthProvider>
            <Router>
                <Navbar />
                <Routes>
                    <Route path="/login" element={<LoginForm />} />
                    <Route path="/register" element={<RegisterForm />} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/expenses" element={<ExpensesPage />} />
                        <Route path="/incomes" element={<IncomesPage />} />
                        <Route path="/users" element={<UsersPage />} />
                        <Route path="/profile" element={<ProfilePage />} />


                    </Route>
                </Routes>
            </Router>
        </AuthProvider>
    );
}

export default App;