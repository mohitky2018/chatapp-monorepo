import { useState, useEffect, useRef, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../api/axios';
import echo from '../echo';
import { useAuth } from '../context/AuthContext';

export default function Chat() {
    const { user: currentUser } = useAuth();
    const { closeSidebar, setTotalUnread } = useOutletContext() || { closeSidebar: () => { }, setTotalUnread: () => { } };

    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [unreadCounts, setUnreadCounts] = useState({});
    const bottomRef = useRef(null);
    const selectedUserRef = useRef(null);

    useEffect(() => {
        selectedUserRef.current = selectedUser;
    }, [selectedUser]);

    useEffect(() => {
        const total = Object.values(unreadCounts).reduce((sum, c) => sum + c, 0);
        setTotalUnread(total);
    }, [unreadCounts, setTotalUnread]);

    useEffect(() => {
        if (!currentUser) return;

        api.get('/users')
            .then(({ data }) => setUsers(data))
            .catch((err) => console.error('Error fetching users:', err));

        api.get('/chat/unread-counts')
            .then(({ data }) => setUnreadCounts(data))
            .catch((err) => console.error('Error fetching unread counts:', err));
    }, [currentUser]);

    useEffect(() => {
        if (!currentUser) return;

        const channel = `chat.${currentUser.id}`;
        const privateChannel = echo.private(channel);

        privateChannel.listen('MessageSent', (e) => {
            const msg = e.message;
            const activeUser = selectedUserRef.current;

            if (activeUser && msg.sender_id === activeUser.id) {
                setMessages((prev) => [...prev, msg]);
                scrollToBottom();

                api.get(`/chat/${activeUser.id}`).catch(() => { });
            } else {
                setUnreadCounts((prev) => ({
                    ...prev,
                    [msg.sender_id]: (prev[msg.sender_id] || 0) + 1,
                }));
            }
        });
        return () => echo.leave(channel);
    }, [currentUser]);

    useEffect(() => {
        if (!selectedUser || !currentUser) return;

        api.get(`/chat/${selectedUser.id}`)
            .then(({ data }) => {
                setMessages(data);
                scrollToBottom();
            })
            .catch((err) => console.error('Error fetching messages:', err));

        setUnreadCounts((prev) => {
            const next = { ...prev };
            delete next[selectedUser.id];
            return next;
        });
    }, [selectedUser, currentUser]);

    const scrollToBottom = () => {
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        const text = newMessage.trim();
        if (!text || !selectedUser) return;

        try {
            const { data } = await api.post('/chat/send', {
                receiver_id: selectedUser.id,
                message: text,
            });
            setMessages((prev) => [...prev, data.data]);
            setNewMessage('');
            scrollToBottom();
        } catch (err) {
            console.error('Error sending message:', err);
        }
    };

    const selectUser = (user) => {
        setSelectedUser(user);
        closeSidebar();
    };

    const formatTime = (ts) =>
        new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const isMine = (msg) => msg.sender_id === currentUser.id;

    return (
        <>
            <aside data-sidebar>
                <nav>
                    <ul>
                        {users.map((u) => (
                            <li
                                key={u.id}
                                aria-current={selectedUser?.id === u.id ? 'true' : undefined}
                            >
                                <a href="#" onClick={(e) => { e.preventDefault(); selectUser(u); }} style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div>
                                        <strong>{u.name}</strong><br />
                                        <small style={{ opacity: 0.6 }}>{u.email}</small>
                                    </div>
                                    {unreadCounts[u.id] > 0 && (
                                        <span className="badge" style={{
                                            backgroundColor: 'var(--primary)',
                                            color: 'var(--primary-foreground)',
                                            minWidth: '1.4em',
                                            textAlign: 'center',
                                            borderRadius: '999px',
                                            fontSize: '0.75rem',
                                            padding: '0.15em 0.5em',
                                            flexShrink: 0,
                                        }}>
                                            {unreadCounts[u.id]}
                                        </span>
                                    )}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </aside>

            <main style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - var(--topnav-height, 3rem))' }}>
                {selectedUser ? (
                    <>
                        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', borderBottom: '1px solid var(--border)' }}>
                            <strong>{selectedUser.name}</strong>
                        </header>

                        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem' }}>
                            {messages.map((msg, i) => (
                                <div key={i} style={{
                                    display: 'flex',
                                    justifyContent: isMine(msg) ? 'flex-end' : 'flex-start'
                                }}>
                                    <div style={{
                                        padding: '0.5rem 1rem',
                                        maxWidth: '75%',
                                        borderRadius: '0.75rem',
                                        backgroundColor: isMine(msg) ? 'var(--primary)' : 'var(--card, #f1f5f9)',
                                        color: isMine(msg) ? 'var(--primary-foreground)' : 'inherit',
                                        border: isMine(msg) ? 'none' : '1px solid var(--border)',
                                        borderBottomRightRadius: isMine(msg) ? '0.2rem' : '0.75rem',
                                        borderBottomLeftRadius: isMine(msg) ? '0.75rem' : '0.2rem'
                                    }}>
                                        <p style={{ margin: 0 }}>{msg.message}</p>
                                        <small style={{
                                            display: 'block',
                                            fontSize: '0.7em',
                                            opacity: 0.7,
                                            marginTop: '0.25rem',
                                            textAlign: isMine(msg) ? 'right' : 'left'
                                        }}>
                                            {formatTime(msg.created_at)}
                                        </small>
                                    </div>
                                </div>
                            ))}
                            <div ref={bottomRef} />
                        </div>

                        <footer style={{ padding: '1rem', borderTop: '1px solid var(--border)' }}>
                            <form onSubmit={handleSend}>
                                <fieldset className="group">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="Message…"
                                    />
                                    <button type="submit">Send</button>
                                </fieldset>
                            </form>
                        </footer>
                    </>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.5 }}>
                        <p>Select a conversation</p>
                    </div>
                )}
            </main>
        </>
    );
}
