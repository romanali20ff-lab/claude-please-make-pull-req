import { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import ProtectedRoute from '@/components/ProtectedRoute'
import { PageLoader } from '@/components/ui/Loader'
import { useSmoothScroll } from '@/hooks/useSmoothScroll'
import CursorFX from '@/components/motion/CursorFX'

const Landing = lazy(() => import('@/pages/Landing'))
const Login = lazy(() => import('@/pages/Login'))
const AuthCallback = lazy(() => import('@/pages/AuthCallback'))
const GoogleCallback = lazy(() => import('@/pages/GoogleCallback'))
const Pricing = lazy(() => import('@/pages/Pricing'))
const Leaderboard = lazy(() => import('@/pages/Leaderboard'))
const PublicProfile = lazy(() => import('@/pages/PublicProfile'))
const NotFound = lazy(() => import('@/pages/NotFound'))

const Onboarding = lazy(() => import('@/pages/Onboarding'))

const DashboardLayout = lazy(() => import('@/components/dashboard/DashboardLayout'))
const Overview = lazy(() => import('@/pages/dashboard/Overview'))
const EditProfile = lazy(() => import('@/pages/dashboard/EditProfile'))
const Appearance = lazy(() => import('@/pages/dashboard/Appearance'))
const SocialLinks = lazy(() => import('@/pages/dashboard/SocialLinks'))
const Friends = lazy(() => import('@/pages/dashboard/Friends'))
const Gallery = lazy(() => import('@/pages/dashboard/Gallery'))
const Badges = lazy(() => import('@/pages/dashboard/Badges'))
const ConnectedAccounts = lazy(() => import('@/pages/dashboard/ConnectedAccounts'))
const Analytics = lazy(() => import('@/pages/dashboard/Analytics'))
const Settings = lazy(() => import('@/pages/dashboard/Settings'))
const Billing = lazy(() => import('@/pages/dashboard/Billing'))
const AdminPanel = lazy(() => import('@/pages/admin/AdminPanel'))

export default function App() {
  useSmoothScroll()
  const location = useLocation()

  // Capture ?ref=CODE the moment anyone lands on the site (landing page,
  // a shared profile link, anywhere) so it survives through to signup even
  // if the user browses a few pages first. AuthContext reads this on the
  // very first profile creation and clears it afterward.
  useEffect(() => {
    const ref = new URLSearchParams(location.search).get('ref')
    if (ref && /^[a-z0-9]{4,12}$/.test(ref)) {
      localStorage.setItem('yourpage_ref_code', ref)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search])
  // Animate transitions between top-level routes, but not between nested
  // /dashboard/* pages — DashboardLayout keeps the sidebar mounted and
  // animates its own <Outlet /> content, so re-keying on the full pathname
  // here would needlessly remount (and re-fade) the sidebar on every click.
  const transitionKey = location.pathname.startsWith('/dashboard') ? '/dashboard' : location.pathname

  return (
    <Suspense fallback={<PageLoader />}>
      <CursorFX />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={transitionKey}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
        <Routes location={location}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/oauth/google/callback" element={<GoogleCallback />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <Onboarding />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Overview />} />
            <Route path="profile" element={<EditProfile />} />
            <Route path="appearance" element={<Appearance />} />
            <Route path="links" element={<SocialLinks />} />
            <Route path="friends" element={<Friends />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="badges" element={<Badges />} />
            <Route path="connected" element={<ConnectedAccounts />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="settings" element={<Settings />} />
            <Route path="billing" element={<Billing />} />
            <Route path="admin" element={<AdminPanel />} />
          </Route>

          {/* Public profile pages: /@username or /username */}
          <Route path="/@:username" element={<PublicProfile />} />
          <Route path="/:username" element={<PublicProfile />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
        </motion.div>
      </AnimatePresence>
    </Suspense>
  )
}
