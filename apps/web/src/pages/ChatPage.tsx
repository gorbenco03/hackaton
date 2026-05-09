import { useState, useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Sidebar } from '../components/layout/Sidebar'
import { Avatar } from '../components/ui/Avatar'
import { Icons } from '../components/ui/Icons'
import { api } from '../lib/api'
import { socket } from '../lib/socket'
import { useAuthStore } from '../store/authStore'

interface Message {
  id: string
  type: string
  content: string
  createdAt: string
  user?: { id: string; name: string; avatarUrl?: string }
}

interface Match {
  id: string
  status: string
  sport: { name: string; key?: string }
  members: { user: { id: string; name: string } }[]
}

const SPORT_EMOJI: Record<string, string> = {
  Football: '⚽', Basketball: '🏀', Tennis: '🎾', Volleyball: '🏐',
  Running: '🏃', Cycling: '🚴', Swimming: '🏊', Badminton: '🏸',
  'Table Tennis': '🏓', Rugby: '🏉',
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function ChatPage() {
  const user = useAuthStore(s => s.user)
  const token = useAuthStore(s => s.accessToken)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)

  const { data: activeMatch } = useQuery<Match | null>({
    queryKey: ['active-match'],
    queryFn: () => api.get('/api/matches/active').then(r => r.data),
    retry: false,
  })

  const { data: chatData } = useQuery({
    queryKey: ['chat', activeMatch?.id],
    queryFn: () => api.get(`/api/groups/${activeMatch!.id}/chat`).then(r => r.data),
    enabled: !!activeMatch?.id,
  })

  // Load initial messages from API
  useEffect(() => {
    if (chatData?.messages) {
      setMessages(chatData.messages)
    }
  }, [chatData])

  // Socket.io connection
  useEffect(() => {
    if (!activeMatch?.id || !token) return

    socket.auth = { token }
    socket.connect()

    socket.emit('join_group', { matchId: activeMatch.id })

    socket.on('new_message', (msg: Message) => {
      setMessages(prev => [...prev, msg])
    })

    return () => {
      socket.off('new_message')
      socket.disconnect()
    }
  }, [activeMatch?.id, token])

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = () => {
    if (!input.trim() || !activeMatch?.id) return
    socket.emit('send_message', { matchId: activeMatch.id, content: input.trim() })
    setInput('')
  }

  const sportName = activeMatch?.sport?.name || 'Match'
  const sportEmoji = SPORT_EMOJI[sportName] || '🏅'
  const memberCount = activeMatch?.members?.length || 0

  return (
    <div style={{ width: '100%', height: '100%', background: 'var(--bg-0)', display: 'flex' }}>
      <Sidebar />

      {/* Chat list */}
      <div style={{ width: 300, flexShrink: 0, borderRight: '1px solid var(--border-1)', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '22px 18px', borderBottom: '1px solid var(--border-1)' }}>
          <h2 className="disp" style={{ fontSize: 22, marginBottom: 12 }}>Chats</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, background: 'var(--bg-1)', border: '1px solid var(--border-1)', color: 'var(--text-3)', fontSize: 13 }}>
            {Icons.search} <span>Search chats...</span>
          </div>
        </div>
        <div style={{ flex: 1, overflow: 'auto' }} className="no-scroll">
          {activeMatch ? (
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-1)', cursor: 'pointer', background: 'var(--bg-1)', borderLeft: '3px solid var(--lime)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--bg-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{sportEmoji}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{sportName} · Match</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{memberCount} players · {activeMatch.status}</div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ padding: 20, color: 'var(--text-3)', fontSize: 13, textAlign: 'center' }}>
              No active match yet.<br />Mark yourself available to get matched!
            </div>
          )}
        </div>
      </div>

      {/* Conversation */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {activeMatch ? (
          <>
            {/* Header */}
            <div style={{ padding: '18px 28px', borderBottom: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--bg-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{sportEmoji}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{sportName} · Match</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 2 }}>
                  <span style={{ width: 6, height: 6, borderRadius: 3, background: activeMatch.status === 'CONFIRMED' ? 'var(--lime)' : activeMatch.status === 'FORMING' ? 'var(--orange)' : 'var(--text-3)', display: 'inline-block' }} />
                  <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{activeMatch.status} · {memberCount} players</span>
                </div>
              </div>
              <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-2)', fontSize: 13, fontWeight: 600 }}>
                {Icons.user} Members
              </button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflow: 'auto', padding: '20px 28px', display: 'flex', flexDirection: 'column', gap: 12 }} className="no-scroll">
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-3)', fontSize: 13, marginTop: 40 }}>
                  No messages yet. Say hello!
                </div>
              )}
              {messages.map(msg => {
                if (msg.type === 'SYSTEM') return (
                  <div key={msg.id} style={{ textAlign: 'center', padding: '6px 14px', borderRadius: 999, background: 'var(--bg-2)', border: '1px solid var(--border-1)', fontSize: 12, color: 'var(--text-3)', alignSelf: 'center', maxWidth: 480 }}>{msg.content}</div>
                )
                const isSelf = msg.user?.id === user?.id
                if (isSelf) return (
                  <div key={msg.id} style={{ alignSelf: 'flex-end', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, maxWidth: '60%' }}>
                    <div style={{ padding: '10px 16px', borderRadius: '18px 18px 4px 18px', background: 'var(--lime)', color: '#0c1208', fontSize: 14, fontWeight: 500 }}>{msg.content}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-3)' }}>{formatTime(msg.createdAt)}</div>
                  </div>
                )
                return (
                  <div key={msg.id} style={{ alignSelf: 'flex-start', display: 'flex', gap: 10, maxWidth: '60%' }}>
                    <Avatar name={msg.user?.name?.slice(0, 2) || 'U'} size={30} />
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4 }}>{msg.user?.name}</div>
                      <div style={{ padding: '10px 16px', borderRadius: '4px 18px 18px 18px', background: 'var(--bg-1)', border: '1px solid var(--border-1)', fontSize: 14 }}>{msg.content}</div>
                      <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 4 }}>{formatTime(msg.createdAt)}</div>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input bar */}
            <div style={{ padding: '14px 28px', borderTop: '1px solid var(--border-1)', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', borderRadius: 14, background: 'var(--bg-1)', border: '1px solid var(--border-2)' }}>
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message..."
                  style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-1)', fontSize: 14 }}
                />
              </div>
              <button onClick={sendMessage} style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--lime)', color: '#0c1208', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {Icons.send}
              </button>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16, color: 'var(--text-3)' }}>
            <div style={{ fontSize: 48 }}>💬</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>No active match</div>
            <div style={{ fontSize: 13 }}>Mark yourself available on the dashboard to get matched!</div>
          </div>
        )}
      </div>
    </div>
  )
}
