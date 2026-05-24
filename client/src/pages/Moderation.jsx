import React, { useEffect, useState, useCallback } from 'react'
import { Search, RefreshCw, CheckSquare, Square, Zap, Filter, SortDesc } from 'lucide-react'
import { getPosts, bulkModerate } from '../utils/api'
import PostCard from '../components/PostCard'

export default function Moderation({ activeFilter }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(new Set())
  const [bulkLoading, setBulkLoading] = useState(false)
  const [sort, setSort] = useState('newest')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const filter = activeFilter !== 'all' ? activeFilter : undefined
      const data = await getPosts(filter)
      setPosts(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [activeFilter])

  useEffect(() => { load() }, [load])

  const filtered = posts
    .filter(p => {
      if (!search) return true
      const q = search.toLowerCase()
      return p.title?.toLowerCase().includes(q) ||
        p.content?.toLowerCase().includes(q) ||
        p.author?.toLowerCase().includes(q) ||
        p.subreddit?.toLowerCase().includes(q)
    })
    .sort((a, b) => {
      if (sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt)
      if (sort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt)
      if (sort === 'toxicity') return b.toxicity - a.toxicity
      if (sort === 'spam') return b.spamScore - a.spamScore
      return 0
    })

  const toggleSelect = (id) => {
    const next = new Set(selected)
    next.has(id) ? next.delete(id) : next.add(id)
    setSelected(next)
  }

  const selectAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set())
    } else {
      setSelected(new Set(filtered.map(p => p._id)))
    }
  }

  const handleBulk = async (action) => {
    if (selected.size === 0) return
    setBulkLoading(true)
    try {
      await bulkModerate([...selected], action)
      setSelected(new Set())
      await load()
    } finally {
      setBulkLoading(false)
    }
  }

  const handleDelete = (id) => {
    setPosts(prev => prev.filter(p => p._id !== id))
  }

  const pending = filtered.filter(p => !p.moderatorAction).length

  return (
    <div className="p-6 space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-reddit-text">Moderation Queue</h1>
          <p className="text-sm text-reddit-subtle mt-0.5">
            {loading ? 'Loading...' : `${filtered.length} posts · ${pending} pending review`}
          </p>
        </div>
        <button onClick={load} className="btn-ghost text-xs flex items-center gap-1.5">
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-reddit-subtle" />
          <input
            type="text"
            placeholder="Search posts, authors, subreddits..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-reddit-card border border-reddit-border rounded-lg pl-9 pr-4 py-2.5 text-sm text-reddit-text placeholder-reddit-subtle focus:outline-none focus:border-reddit-orange/50 transition-colors"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <SortDesc size={14} className="text-reddit-subtle" />
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="bg-reddit-card border border-reddit-border rounded-lg px-3 py-2.5 text-sm text-reddit-text focus:outline-none focus:border-reddit-orange/50"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="toxicity">Highest toxicity</option>
            <option value="spam">Highest spam</option>
          </select>
        </div>
      </div>

      {/* Bulk actions */}
      {filtered.length > 0 && (
        <div className="flex items-center gap-3 p-3 bg-reddit-card border border-reddit-border rounded-lg">
          <button onClick={selectAll} className="text-reddit-subtle hover:text-reddit-text transition-colors">
            {selected.size === filtered.length ? <CheckSquare size={16} /> : <Square size={16} />}
          </button>
          <span className="text-xs text-reddit-subtle">
            {selected.size > 0 ? `${selected.size} selected` : 'Select all'}
          </span>
          {selected.size > 0 && (
            <>
              <div className="h-4 w-px bg-reddit-border" />
              <div className="flex gap-2">
                <button
                  onClick={() => handleBulk('approved')}
                  disabled={bulkLoading}
                  className="btn-ghost text-xs text-green-400 border-green-400/20 hover:bg-green-400/10 flex items-center gap-1"
                >
                  <Zap size={12} />
                  Approve All
                </button>
                <button
                  onClick={() => handleBulk('removed')}
                  disabled={bulkLoading}
                  className="btn-ghost text-xs text-red-400 border-red-400/20 hover:bg-red-400/10 flex items-center gap-1"
                >
                  <Zap size={12} />
                  Remove All
                </button>
                <button
                  onClick={() => handleBulk('warned')}
                  disabled={bulkLoading}
                  className="btn-ghost text-xs text-yellow-400 border-yellow-400/20 hover:bg-yellow-400/10 flex items-center gap-1"
                >
                  <Zap size={12} />
                  Warn All
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Posts grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-reddit-card border border-reddit-border rounded-xl p-5 space-y-3" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="shimmer-line h-4 w-16" />
              <div className="shimmer-line h-5 w-full" />
              <div className="shimmer-line h-3 w-32" />
              <div className="shimmer-line h-12 w-full" />
              <div className="shimmer-line h-8 w-full" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-reddit-subtle">
          <div className="text-4xl mb-3">🎉</div>
          <div className="font-display font-semibold text-reddit-text mb-1">Queue is empty</div>
          <div className="text-sm">No posts match the current filter.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((post, i) => (
            <div
              key={post._id}
              className="animate-fade-up relative"
              style={{ animationDelay: `${Math.min(i * 0.05, 0.3)}s` }}
            >
              {/* Selection overlay */}
              {selected.size > 0 && (
                <button
                  onClick={() => toggleSelect(post._id)}
                  className="absolute top-3 right-3 z-10"
                >
                  {selected.has(post._id)
                    ? <CheckSquare size={16} className="text-reddit-orange" />
                    : <Square size={16} className="text-reddit-subtle hover:text-reddit-text" />
                  }
                </button>
              )}
              <div onClick={() => selected.size > 0 && toggleSelect(post._id)}>
                <PostCard
                  post={post}
                  onUpdate={load}
                  onDelete={handleDelete}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
