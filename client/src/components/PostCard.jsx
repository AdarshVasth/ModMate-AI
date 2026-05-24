import React, { useState } from 'react'
import { AlertTriangle, CheckCircle, XCircle, Trash2, Eye, EyeOff, ChevronDown, ChevronUp, User, Clock, Tag } from 'lucide-react'
import { updatePost, deletePost } from '../utils/api'

const statusConfig = {
  spam: { label: 'Spam', className: 'badge-spam' },
  toxic: { label: 'Toxic', className: 'badge-toxic' },
  safe: { label: 'Safe', className: 'badge-safe' },
  pending: { label: 'Pending', className: 'badge-pending' },
}

function ScoreBar({ value, color }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-reddit-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs font-mono text-reddit-subtle w-7 text-right">{value}</span>
    </div>
  )
}

export default function PostCard({ post, onUpdate, onDelete }) {
  const [expanded, setExpanded] = useState(false)
  const [loading, setLoading] = useState(null)

  const status = statusConfig[post.status] || statusConfig.pending

  const handleAction = async (action, moderatorNote = '') => {
    setLoading(action)
    try {
      const statusMap = { approved: 'safe', removed: 'spam', warned: 'toxic' }
      await updatePost(post._id, {
        moderatorAction: action,
        status: statusMap[action] || post.status,
        moderatorNote,
      })
      onUpdate()
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(null)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return
    setLoading('delete')
    try {
      await deletePost(post._id)
      onDelete(post._id)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(null)
    }
  }

  const timeAgo = (date) => {
    const s = Math.floor((Date.now() - new Date(date)) / 1000)
    if (s < 60) return `${s}s ago`
    if (s < 3600) return `${Math.floor(s/60)}m ago`
    if (s < 86400) return `${Math.floor(s/3600)}h ago`
    return `${Math.floor(s/86400)}d ago`
  }

  return (
    <div className={`
      card-hover bg-reddit-card border rounded-xl overflow-hidden transition-all duration-200
      ${post.status === 'spam' ? 'border-yellow-500/20' :
        post.status === 'toxic' ? 'border-red-500/20' :
        post.status === 'safe' ? 'border-green-500/20' :
        'border-reddit-border'}
    `}>
      {/* Priority stripe */}
      <div className={`h-0.5 w-full ${
        post.toxicity > 75 || post.spamScore > 75 ? 'bg-gradient-to-r from-red-500 to-orange-500' :
        post.toxicity > 50 || post.spamScore > 50 ? 'bg-gradient-to-r from-yellow-500 to-orange-400' :
        'bg-transparent'
      }`} />

      <div className="p-5">
        {/* Header */}
        <div className="flex items-start gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`badge ${status.className}`}>{status.label}</span>
              {post.flair && (
                <span className="flex items-center gap-1 text-xs text-reddit-subtle">
                  <Tag size={10} />
                  {post.flair}
                </span>
              )}
              {post.moderatorAction && (
                <span className="text-xs font-mono text-reddit-subtle bg-reddit-muted px-2 py-0.5 rounded">
                  {post.moderatorAction}
                </span>
              )}
            </div>
            <h3 className="font-display font-semibold text-reddit-text leading-snug line-clamp-2">
              {post.title}
            </h3>
          </div>
        </div>

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-reddit-subtle mb-4">
          <span className="flex items-center gap-1">
            <User size={11} />
            {post.author}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} />
            {timeAgo(post.createdAt)}
          </span>
          <span className="text-reddit-muted">{post.subreddit}</span>
          {post.reports > 0 && (
            <span className="text-red-400 flex items-center gap-1">
              <AlertTriangle size={11} />
              {post.reports} reports
            </span>
          )}
        </div>

        {/* Scores */}
        <div className="space-y-1.5 mb-4">
          <div className="flex items-center gap-3">
            <span className="text-xs text-reddit-subtle w-16 flex-shrink-0">Toxicity</span>
            <ScoreBar value={post.toxicity} color={
              post.toxicity > 70 ? 'bg-red-500' :
              post.toxicity > 40 ? 'bg-yellow-500' : 'bg-green-500'
            } />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-reddit-subtle w-16 flex-shrink-0">Spam</span>
            <ScoreBar value={post.spamScore} color={
              post.spamScore > 70 ? 'bg-orange-500' :
              post.spamScore > 40 ? 'bg-yellow-500' : 'bg-green-500'
            } />
          </div>
        </div>

        {/* AI Recommendation */}
        {post.recommendation && (
          <div className="flex items-center gap-2 bg-reddit-muted/50 rounded-lg px-3 py-2 mb-4">
            <div className="w-1.5 h-1.5 rounded-full bg-reddit-orange flex-shrink-0" />
            <span className="text-xs text-reddit-subtle">AI: </span>
            <span className="text-xs font-medium text-reddit-text">{post.recommendation}</span>
          </div>
        )}

        {/* Expanded content */}
        {expanded && post.content && (
          <div className="text-sm text-reddit-subtle bg-reddit-darker rounded-lg p-3 mb-4 border border-reddit-border animate-fade-up">
            {post.content}
            {post.moderatorNote && (
              <div className="mt-2 pt-2 border-t border-reddit-border text-xs text-reddit-orange/80 italic">
                Note: {post.moderatorNote}
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleAction('approved')}
            disabled={!!loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 transition-all disabled:opacity-40"
          >
            <CheckCircle size={13} />
            {loading === 'approved' ? '...' : 'Approve'}
          </button>
          <button
            onClick={() => handleAction('warned')}
            disabled={!!loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 hover:bg-yellow-500/20 transition-all disabled:opacity-40"
          >
            <AlertTriangle size={13} />
            {loading === 'warned' ? '...' : 'Warn'}
          </button>
          <button
            onClick={() => handleAction('removed')}
            disabled={!!loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-all disabled:opacity-40"
          >
            <XCircle size={13} />
            {loading === 'removed' ? '...' : 'Remove'}
          </button>
          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-1.5 rounded-lg text-reddit-subtle hover:text-reddit-text hover:bg-reddit-muted transition-all"
              title="Toggle content"
            >
              {expanded ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
            <button
              onClick={handleDelete}
              disabled={!!loading}
              className="p-1.5 rounded-lg text-reddit-subtle hover:text-red-400 hover:bg-red-400/10 transition-all disabled:opacity-40"
              title="Delete post"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
