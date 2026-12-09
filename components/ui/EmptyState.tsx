import Link from 'next/link';

export default function EmptyState({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{text}</p>
      {href && action ? <Link className="btn btn--secondary btn--sm" href={href}>{action}</Link> : null}
    </div>
  );
}
