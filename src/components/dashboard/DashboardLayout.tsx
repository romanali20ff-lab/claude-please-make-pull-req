import { Outlet } from 'react-router-dom'
import Sidebar from '@/components/layout/Sidebar'
import MobileNav from '@/components/layout/MobileNav'
import UpgradeNudge from '@/components/ui/UpgradeNudge'
import JoinDiscordPrompt from '@/components/ui/JoinDiscordPrompt'

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        <Outlet />
      </main>
      <MobileNav />
      <UpgradeNudge />
      <JoinDiscordPrompt />
    </div>
  )
}
