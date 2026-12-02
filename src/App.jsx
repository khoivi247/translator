import { BrowserRouter, HashRouter, Routes, Route } from 'react-router-dom'
const Router = window.location.protocol === 'file:' ? HashRouter : BrowserRouter
import { LanguageProvider } from './context/LanguageContext'
import { ThemeProvider } from './context/ThemeContext'
import { AuthProvider } from './context/AuthContext'
import Home from './pages/Home'
import Translate from './pages/Translate'
import AffiliateDubbing from './pages/AffiliateDubbing'
import Login from './pages/Login'
import Pricing from './pages/Pricing'
import Recharge from './pages/Recharge'
import Profile from './pages/Profile'
import History from './pages/History'
import Transactions from './pages/Transactions'
import Admin from './pages/Admin'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import ExtractSubs from './pages/ExtractSubs'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Router>
      <LanguageProvider>
        <ThemeProvider>
          <AuthProvider>
            <Routes>
              <Route index element={<Home />} />
              <Route path="translate" element={<Translate />} />
              <Route path="affiliate-dubbing" element={<AffiliateDubbing />} />
              <Route path="login" element={<Login />} />
              <Route path="pricing" element={<Pricing />} />
              <Route path="recharge" element={<Recharge />} />
              <Route path="profile" element={<Profile />} />
              <Route path="history" element={<History />} />
              <Route path="transactions" element={<Transactions />} />
              <Route path="admin" element={<Admin />} />
              <Route path="blog" element={<Blog />} />
              <Route path="blog/:slug" element={<BlogPost />} />
              <Route path="extract-subs" element={<ExtractSubs />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route path="reset-password/:token" element={<ResetPassword />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </ThemeProvider>
      </LanguageProvider>
    </Router>
  )
}
