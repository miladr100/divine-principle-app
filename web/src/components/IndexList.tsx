'use client';

import { useState } from 'react';
import Link from 'next/link';
import { IndexNode } from '@/lib/public';

export function IndexList({ nodes }: { nodes: IndexNode[] }) {
  return (
    <div className="index">
      {nodes.map((node) => <Branch key={node.id} node={node} depth={0} />)}
    </div>
  );
}

function Branch({ node, depth }: { node: IndexNode; depth: number }) {
  const [open, setOpen] = useState(false);
  const hasChildren = node.children.length > 0;

  return (
    <div className={open ? 'index-branch open' : 'index-branch'}>
      {hasChildren ? (
        <button type="button" className={`index-row depth-${Math.min(depth, 3)} ${open ? 'open' : ''}`} onClick={() => setOpen((value) => !value)}>
          <RowBody node={node} open={open} />
        </button>
      ) : (
        <Link className={`index-row depth-${Math.min(depth, 3)}`} href={`/ler/${node.id}`}>
          <RowBody node={node} open={false} />
        </Link>
      )}
      {hasChildren ? (
        <div className="index-panel" inert={!open}>
          <div className="index-panel-inner">
            {node.readable ? <Link className="index-row depth-read" href={`/ler/${node.id}`}><span className="index-mark" /><span className="index-label">Ler o texto</span></Link> : null}
            {node.children.map((child) => <Branch key={child.id} node={child} depth={depth + 1} />)}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Chevron({ open }: { open: boolean }) {
  return (
    <span className={open ? 'index-chevron open' : 'index-chevron'} aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16">
        <polyline points="3 6 8 11 13 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function RowBody({ node, open }: { node: IndexNode; open: boolean }) {
  return (
    <>
      <span className="index-mark" aria-hidden="true" />
      <span className="index-label">{node.label}</span>
      <span className="index-side">
        {node.count > 0 ? <span className="index-count">{node.count}</span> : null}
        {node.children.length > 0 ? <Chevron open={open} /> : null}
      </span>
    </>
  );
}
