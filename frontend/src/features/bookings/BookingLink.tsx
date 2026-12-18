import { useState } from 'react';
import { Globe2 } from 'lucide-react';
import { Link, useHref } from 'react-router-dom';
import { useCreator } from '../creator/CreatorContext';
import './bookings.css';

export default function BookingLink({ inline = false }: { inline?: boolean }) {
  const { profile } = useCreator();
  const path = '/book/' + profile!.username;
  const href = useHref(path);
  const [label, setLabel] = useState('Copy');
  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(href, location.href).href);
      setLabel('Copied');
    } catch {
      setLabel('Copy failed');
    }
    setTimeout(() => setLabel('Copy'), 2000);
  }
  return (
    <div className={'book-url panel' + (inline ? ' inline' : '')}>
      <Globe2 size={16} />
      <div>
        <small>Your booking page</small>
        <span>
          creators.app
          {path}
        </span>
      </div>
      <button className="btn btn-sm" onClick={copy}>
        {label}
      </button>
      <Link className="btn btn-sm btn-dark" to={path}>
        Open
      </Link>
    </div>
  );
}
