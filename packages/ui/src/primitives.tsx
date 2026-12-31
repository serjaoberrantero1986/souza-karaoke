import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Music2 } from 'lucide-react';

export function Button({ primary, danger, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean; danger?: boolean }) { return <button type="button" className={`button ${primary ? 'primary' : ''} ${danger ? 'danger' : ''} ${className}`} {...props} />; }
export function IconButton({ label, children, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) { return <Button aria-label={label} title={label} className="icon-button" {...props}>{children}</Button>; }
export function EmptyState({ title, description, children }: { title: string; description?: string; children?: ReactNode }) { return <div className="empty-state"><Music2 size={30} /><h2>{title}</h2>{description && <p>{description}</p>}{children}</div>; }
