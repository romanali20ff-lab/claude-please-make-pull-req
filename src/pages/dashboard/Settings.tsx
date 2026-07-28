import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Globe, Check, X, AlertTriangle, Download, Trash2, Eye, EyeOff, Shield, Github, Mail } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { useNotifications } from '@/contexts/NotificationContext'
import GlassCard from '@/components/ui/GlassCard'
import AnimatedButton from '@/components/ui/AnimatedButton'
import Modal from '@/components/ui/Modal'

type DomainStatus = 'unverified' | 'pending' | 'verified'

export default function Settings() {
  const { user, profile, refreshProfile, signInWithGoogle, signInWithGitHub } = useAuth()
  const { addNotification } = useNotifications()
  const navigate = useNavigate()

  const [domain, setDomain] = useState(profile?.custom_domain || '')
  const [domainStatus, setDomainStatus] = useState<DomainStatus>(
    profile?.custom_domain_verified ? 'verified' : 'unverified'
  )
  const [verifying, setVerifying] = useState(false)
  const [savingDomain, setSavingDomain] = useState(false)

  const [isPrivate, setIsPrivate] = useState(profile?.is_private ?? false)
  const [showInLeaderboard, setShowInLeaderboard] = useState(true)

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleting, setDeleting] = useState(false)

  async function handleVerifyDomain() {
    if (!domain.trim()) return
    setVerifying(true)
    setDomainStatus('pending')
    try {
      const { error } = await supabase.functions.invoke('verify-domain', {
        body: { domain: domain.trim() },
      })
      if (error) throw error
      setDomainStatus('verified')
      addNotification('Domain verified successfully!', 'success')
      await refreshProfile()
    } catch {
      setDomainStatus('unverified')
      addNotification('Domain verification failed. Check your DNS settings.', 'error')
    } finally {
      setVerifying(false)
    }
  }

  async function handleSaveDomain() {
    setSavingDomain(true)
    const { error } = await supabase
      .from('profiles')
      .update({ custom_domain: domain.trim() || null })
      .eq('id', profile?.id)
    if (error) {
      addNotification('Failed to save domain.', 'error')
    } else {
      addNotification('Domain saved.', 'success')
      await refreshProfile()
    }
    setSavingDomain(false)
  }

  async function togglePrivacy() {
    const next = !isPrivate
    setIsPrivate(next)
    const { error } = await supabase
      .from('profiles')
      .update({ is_private: next })
      .eq('id', profile?.id)
    if (error) {
      setIsPrivate(!next)
      addNotification('Failed to update privacy.', 'error')
    } else {
      addNotification(next ? 'Profile is now private.' : 'Profile is now public.', 'success')
      await refreshProfile()
    }
  }

  async function toggleLeaderboard() {
    const next = !showInLeaderboard
    setShowInLeaderboard(next)
    const { error } = await supabase
      .from('profiles')
      .update({ show_in_leaderboard: next })
      .eq('id', profile?.id)
    if (error) {
      setShowInLeaderboard(!next)
      addNotification('Failed to update leaderboard setting.', 'error')
    } else {
      addNotification(next ? 'Showing in leaderboard.' : 'Hidden from leaderboard.', 'success')
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirm !== 'DELETE') return
    setDeleting(true)
    try {
      const { error } = await supabase.functions.invoke('delete-account', {
        body: { user_id: user?.id },
      })
      if (error) throw error
      await supabase.auth.signOut()
      navigate('/')
      addNotification('Account deleted.', 'info')
    } catch {
      addNotification('Failed to delete account. Contact support.', 'error')
    } finally {
      setDeleting(false)
      setDeleteModalOpen(false)
      setDeleteConfirm('')
    }
  }

  async function handleExportData() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', profile?.id)
      .single()
    if (error || !data) {
      addNotification('Failed to export data.', 'error')
      return
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${profile?.username || 'profile'}-data.json`
    a.click()
    URL.revokeObjectURL(url)
    addNotification('Data exported.', 'success')
  }

  const hasGoogle = user?.identities?.some((i) => i.provider === 'google') ?? false
  const hasGitHub = user?.identities?.some((i) => i.provider === 'github') ?? false

  const sectionHeading = 'text-lg font-semibold text-white mb-4'
  const labelText = 'text-sm text-white/60'

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-white/50 mt-1">Manage your account and profile preferences.</p>
      </div>

      <GlassCard className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Globe className="h-5 w-5 text-aura-cyan" />
          <h2 className={sectionHeading}>Custom Domain</h2>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="alex.com"
            className="flex-1 glass rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:ring-1 focus:ring-aura-cyan/50"
          />
          <AnimatedButton
            variant="secondary"
            onClick={handleVerifyDomain}
            disabled={!domain.trim() || verifying}
            className="whitespace-nowrap"
          >
            {verifying ? 'Verifying...' : 'Verify Domain'}
          </AnimatedButton>
        </div>
        <div className="flex items-center gap-2">
          <span className={labelText}>Status:</span>
          {domainStatus === 'verified' ? (
            <span className="flex items-center gap-1 text-sm text-green-400">
              <Check className="h-4 w-4" /> Verified
            </span>
          ) : domainStatus === 'pending' ? (
            <span className="flex items-center gap-1 text-sm text-yellow-400">
              <Shield className="h-4 w-4" /> Pending
            </span>
          ) : (
            <span className="flex items-center gap-1 text-sm text-white/40">
              <X className="h-4 w-4" /> Unverified
            </span>
          )}
        </div>
        <div className="glass rounded-xl p-4 text-sm text-white/60 space-y-1">
          <p className="font-medium text-white/80">DNS Instructions</p>
          <p>Add a CNAME record pointing <span className="text-white font-mono">{domain || 'yourdomain.com'}</span> to <span className="text-white font-mono">yourpage.lol</span></p>
        </div>
        <div className="flex justify-end">
          <AnimatedButton onClick={handleSaveDomain} disabled={savingDomain}>
            {savingDomain ? 'Saving...' : 'Save Domain'}
          </AnimatedButton>
        </div>
      </GlassCard>

      <GlassCard className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Eye className="h-5 w-5 text-aura-cyan" />
          <h2 className={sectionHeading}>Profile Privacy</h2>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white font-medium">Public profile</p>
            <p className={labelText}>Anyone can view your profile</p>
          </div>
          <button
            onClick={togglePrivacy}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              isPrivate ? 'bg-white/10' : 'bg-aura-cyan'
            }`}
          >
            <motion.div
              layout
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow ${
                isPrivate ? 'left-0.5' : 'left-[calc(100%-1.375rem)]'
              }`}
            />
          </button>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white font-medium">Show in leaderboard</p>
            <p className={labelText}>Appear on the referral leaderboard</p>
          </div>
          <button
            onClick={toggleLeaderboard}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              showInLeaderboard ? 'bg-aura-cyan' : 'bg-white/10'
            }`}
          >
            <motion.div
              layout
              className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow ${
                showInLeaderboard ? 'left-[calc(100%-1.375rem)]' : 'left-0.5'
              }`}
            />
          </button>
        </div>
      </GlassCard>

      <GlassCard className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="h-5 w-5 text-aura-cyan" />
          <h2 className={sectionHeading}>Connected Accounts</h2>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-white/40" />
            <div>
              <p className="text-sm text-white font-medium">Google</p>
              <p className={labelText}>{hasGoogle ? 'Connected' : 'Not connected'}</p>
            </div>
          </div>
          {hasGoogle ? (
            <span className="text-xs text-green-400 bg-green-400/10 px-3 py-1 rounded-full">Connected</span>
          ) : (
            <AnimatedButton variant="secondary" onClick={signInWithGoogle} className="text-xs px-4 py-2">
              Connect
            </AnimatedButton>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Github className="h-5 w-5 text-white/40" />
            <div>
              <p className="text-sm text-white font-medium">GitHub</p>
              <p className={labelText}>{hasGitHub ? 'Connected' : 'Not connected'}</p>
            </div>
          </div>
          {hasGitHub ? (
            <span className="text-xs text-green-400 bg-green-400/10 px-3 py-1 rounded-full">Connected</span>
          ) : (
            <AnimatedButton variant="secondary" onClick={signInWithGitHub} className="text-xs px-4 py-2">
              Connect
            </AnimatedButton>
          )}
        </div>
      </GlassCard>

      <GlassCard className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Download className="h-5 w-5 text-aura-cyan" />
          <h2 className={sectionHeading}>Export Data</h2>
        </div>
        <p className={labelText}>Download a JSON file containing all your profile data.</p>
        <AnimatedButton variant="secondary" onClick={handleExportData}>
          <Download className="h-4 w-4" />
          Download my data
        </AnimatedButton>
      </GlassCard>

      <GlassCard className="p-6 space-y-6 border-l-4 border-l-red-500/50">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-red-400" />
          <h2 className="text-lg font-semibold text-red-400">Danger Zone</h2>
        </div>
        <p className={labelText}>Once you delete your account, there is no going back. Please be certain.</p>
        <AnimatedButton
          variant="secondary"
          onClick={() => setDeleteModalOpen(true)}
          className="border-red-500/30 text-red-400 hover:border-red-500/60"
        >
          <Trash2 className="h-4 w-4" />
          Delete Account
        </AnimatedButton>
      </GlassCard>

      <Modal open={deleteModalOpen} onClose={() => { setDeleteModalOpen(false); setDeleteConfirm('') }} title="Delete Account">
        <p className="text-sm text-white/60 mb-4">
          This will permanently delete your profile and all associated data. Type <span className="text-white font-semibold">DELETE</span> to confirm.
        </p>
        <input
          type="text"
          value={deleteConfirm}
          onChange={(e) => setDeleteConfirm(e.target.value)}
          placeholder="Type DELETE to confirm"
          className="w-full glass rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 outline-none focus:ring-1 focus:ring-red-500/50 mb-4"
        />
        <div className="flex gap-3 justify-end">
          <AnimatedButton
            variant="ghost"
            onClick={() => { setDeleteModalOpen(false); setDeleteConfirm('') }}
          >
            Cancel
          </AnimatedButton>
          <AnimatedButton
            variant="secondary"
            onClick={handleDeleteAccount}
            disabled={deleteConfirm !== 'DELETE' || deleting}
            className="border-red-500/30 text-red-400 hover:border-red-500/60"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </AnimatedButton>
        </div>
      </Modal>
    </div>
  )
}
