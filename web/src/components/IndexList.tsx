'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { IndexNode } from '@/lib/public';

export function IndexList({ nodes }: { nodes: IndexNode[] }) {
  const narrow = useNarrow();
  if (narrow) return <Drill nodes={nodes} />;
  return (
    <div className="index">
      {nodes.map((node) => <Branch key={node.id} node={node} depth={0} />)}
    </div>
  );
}

function Drill({ nodes }: { nodes: IndexNode[] }) {
  const [stack, setStack] = useState<IndexNode[]>([]);
  const [fromBelow, setFromBelow] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const skipScroll = useRef(true);
  const current = stack[stack.length - 1];
  const list = current ? current.children : nodes;

  useEffect(() => {
    if (skipScroll.current) {
      skipScroll.current = false;
      return;
    }
    box.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [stack]);

  function open(node: IndexNode) {
    setFromBelow(true);
    setStack((path) => [...path, node]);
  }

  function back() {
    setFromBelow(false);
    setStack((path) => path.slice(0, -1));
  }

  return (
    <div className="index index-drill" ref={box}>
      <div key={current?.id ?? 'root'} className={fromBelow ? 'index-level from-below' : 'index-level from-above'}>
        {current ? (
          <button type="button" className="index-row index-back open" onClick={back}>
            <Chevron up />
            <span className="index-label">{current.label}</span>
            {current.count > 0 ? <span className="index-count">{current.count}</span> : null}
          </button>
        ) : null}
        {current?.readable ? (
          <Link className="index-row" href={`/ler/${current.id}`}>
            <span className="index-mark" />
            <span className="index-label">Ler o texto</span>
          </Link>
        ) : null}
        {list.map((node) => node.children.length > 0 ? (
          <button key={node.id} type="button" className="index-row" onClick={() => open(node)}>
            <RowBody node={node} open={false} />
          </button>
        ) : (
          <Link key={node.id} className="index-row" href={`/ler/${node.id}`}>
            <RowBody node={node} open={false} />
          </Link>
        ))}
      </div>
    </div>
  );
}

function useNarrow() {
  return useSyncExternalStore(subscribeNarrow, readNarrow, () => false);
}

function subscribeNarrow(onStoreChange: () => void) {
  const media = window.matchMedia('(max-width: 720px)');
  media.addEventListener('change', onStoreChange);
  return () => media.removeEventListener('change', onStoreChange);
}

function readNarrow() {
  return window.matchMedia('(max-width: 720px)').matches;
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

function Chevron({ open = false, up = false }: { open?: boolean; up?: boolean }) {
  return (
    <span className={open || up ? 'index-chevron open' : 'index-chevron'} aria-hidden="true">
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
