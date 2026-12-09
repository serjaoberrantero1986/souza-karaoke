import { useState } from 'react';
import { Mail, MailOpen, Trash2 } from 'lucide-react';
import { useUiStore } from '../stores/uiStore';
import { Button } from './ui';

export function Notifications() {
  const [open, setOpen] = useState(false);
  const notifications = useUiStore(state => state.notifications);
  const markRead = useUiStore(state => state.markRead);
  const markAllRead = useUiStore(state => state.markAllRead);
  const clearRead = useUiStore(state => state.clearRead);
  const unread = notifications.filter(item => !item.read).length;
  return <div className="notification-center"><Button aria-label={`Notificações${unread ? `, ${unread} não lidas` : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}><Mail size={19}/>{unread > 0 && <span className="notification-count">{unread}</span>}</Button>{open && <section className="notification-panel" aria-label="Notificações"><header className="notification-header"><h2>Notificações</h2><Button aria-label="Marcar todas como lidas" title="Marcar todas como lidas" disabled={!unread} onClick={markAllRead}><MailOpen size={18}/></Button><Button aria-label="Excluir notificações lidas" title="Excluir notificações lidas" disabled={!notifications.some(item => item.read)} onClick={clearRead}><Trash2 size={18}/></Button></header>{!notifications.length && <p>Nenhuma notificação.</p>}{notifications.map(item => <details key={item.id} onToggle={event => { if (event.currentTarget.open) markRead(item.id); }}><summary>{!item.read && <span className="notification-dot" aria-label="Não lida"/>}{item.message}</summary><small>{new Date(item.createdAt).toLocaleString('pt-BR')}</small><p>{item.detail || 'Nenhum detalhe adicional.'}</p></details>)}</section>}</div>;
}
