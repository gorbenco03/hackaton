import { useState, useEffect, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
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

interface Poll {
  id: string
  type: string
  question: string
  options: string[]
  votes: number[]
  closesAt?: string
  createdBy?: { name: string }
}

export default function ChatPage() {
  const user = useAuthStore(s => s.user)
  const token = useAuthStore(s => s.accessToken)
  const qc = useQueryClient()
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [showPollModal, setShowPollModal] = useState(false)
  const [pollQuestion, setPollQuestion] = useState('')
  const [pollType, setPollType] = useState<'VENUE' | 'TIME' | 'CUSTOM'>('CUSTOM')
  const [pollOptions, setPollOptions] = useState(['', ''])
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

  const { data: polls = [] } = useQuery<Poll[]>({
    queryKey: ['polls', activeMatch?.id],
    queryFn: () => api.get(`/api/groups/${activeMatch!.id}/polls`).then(r => r.data),
    enabled: !!activeMatch?.id,
    refetchInterval: 10000,
  })

  const createPoll = useMutation({
    mutationFn: () => api.post(`/api/groups/${activeMatch!.id}/polls`, {
      type: pollType,
      question: pollQuestion,
      options: pollOptions.filter(o => o.trim()),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['polls', activeMatch?.id] })
      setShowPollModal(false)
      setPollQuestion('')
      setPollOptions(['', ''])
    },
  })

  const votePoll = useMutation({
    mutationFn: ({ pollId, optionIndex }: { pollId: string; optionIndex: number }) =>
      api.post(`/api/groups/${activeMatch!.id}/polls/${pollId}/vote`, { optionIndex }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['polls', activeMatch?.id] }),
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
              <button onClick={() => setShowPollModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, border: '1px solid var(--border-2)', background: 'transparent', color: 'var(--text-2)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                {Icons.poll} Poll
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

            {/* Polls */}
            {polls.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border-1)', padding: '12px 28px', display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 220, overflow: 'auto' }} className="no-scroll">
                <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', fontWeight: 600, marginBottom: 2 }}>Active Polls</div>
                {polls.map((poll) => {
                  const total = poll.votes.reduce((a: number, b: number) => a + b, 0)
                  return (
                    <div key={poll.id} style={{ padding: '12px 14px', borderRadius: 14, background: 'var(--bg-1)', border: '1px solid var(--border-2)' }}>
                      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>{poll.question}</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {poll.options.map((opt: string, idx: number) => {
                          const pct = total > 0 ? Math.round((poll.votes[idx] / total) * 100) : 0
                          return (
                            <button key={idx} onClick={() => votePoll.mutate({ pollId: poll.id, optionIndex: idx })} style={{ position: 'relative', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border-1)', background: 'var(--bg-2)', cursor: 'pointer', textAlign: 'left', overflow: 'hidden' }}>
                              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, background: 'rgba(181,255,71,0.15)', transition: 'width 0.3s' }} />
                              <span style={{ position: 'relative', fontSize: 12, color: 'var(--text-1)', fontWeight: 500 }}>{opt}</span>
                              <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 11, color: 'var(--lime)', fontWeight: 700 }}>{pct}%</span>
                            </button>
                          )
                        })}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 6 }}>{total} vote{total !== 1 ? 's' : ''}</div>
                    </div>
                  )
                })}
              </div>
            )}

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

      {/* Poll creation modal */}
      {showPollModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
          <div style={{ width: 400, padding: 28, borderRadius: 24, background: 'var(--bg-1)', border: '1px solid var(--border-2)', boxShadow: '0 24px 60px rgba(0,0,0,0.5)' }}>
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 18 }}>Create Poll</div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase' }}>Type</div>
              <div style={{ display: 'flex', gap: 6 }}>
                {(['VENUE', 'TIME', 'CUSTOM'] as const).map(t => (
                  <button key={t} onClick={() => setPollType(t)} style={{ flex: 1, padding: '8px 0', borderRadius: 8, border: `1px solid ${pollType === t ? 'rgba(181,255,71,0.5)' : 'var(--border-1)'}`, background: pollType === t ? 'var(--lime-soft)' : 'var(--bg-2)', color: pollType === t ? 'var(--lime)' : 'var(--text-2)', fontWeight: 600, fontSize: 12, cursor: 'pointer' }}>{t}</button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase' }}>Question</div>
              <input value={pollQuestion} onChange={e => setPollQuestion(e.target.value)} placeholder="Where should we play?" style={{ width: '100%', padding: '10px 12px', borderRadius: 10, background: 'var(--bg-2)', border: '1px solid var(--border-1)', color: 'var(--text-1)', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
            </div>

            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6, fontWeight: 600, textTransform: 'uppercase' }}>Options</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {pollOptions.map((opt, i) => (
                  <input key={i} value={opt} onChange={e => { const o = [...pollOptions]; o[i] = e.target.value; setPollOptions(o) }} placeholder={`Option ${i + 1}`} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg-2)', border: '1px solid var(--border-1)', color: 'var(--text-1)', fontSize: 14, outline: 'none' }} />
                ))}
                {pollOptions.length < 6 && (
                  <button onClick={() => setPollOptions([...pollOptions, ''])} style={{ padding: '8px 0', borderRadius: 10, border: '1px dashed var(--border-2)', background: 'transparent', color: 'var(--text-3)', fontSize: 13, cursor: 'pointer' }}>+ Add option</button>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => createPoll.mutate()} disabled={!pollQuestion.trim() || pollOptions.filter(o => o.trim()).length < 2 || createPoll.isPending} style={{ flex: 1, padding: '12px 0', borderRadius: 12, background: 'var(--lime)', color: '#0c1208', fontWeight: 700, fontSize: 14, cursor: 'pointer', border: 'none' }}>
                {createPoll.isPending ? 'Creating...' : 'Create Poll'}
              </button>
              <button onClick={() => setShowPollModal(false)} style={{ padding: '12px 16px', borderRadius: 12, background: 'transparent', border: '1px solid var(--border-2)', color: 'var(--text-2)', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
