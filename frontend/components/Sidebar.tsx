'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_GROUPS = [
  {
    title: 'Market',
    items: [
      { href: '/', label: 'Regime' },
      { href: '/signals', label: 'Signals' },
      { href: '/evidence', label: 'Evidence' },
    ],
  },
  {
    title: 'Research',
    items: [
      { href: '/theses', label: 'Theses' },
      { href: '/candidates', label: 'Candidates' },
      { href: '/causal', label: 'Causal graph' },
      { href: '/debates', label: 'Debates' },
    ],
  },
  {
    title: 'Validation',
    items: [
      { href: '/backtest', label: 'Backtest' },
      { href: '/learning', label: 'Learning' },
      { href: '/alerts', label: 'Alerts' },
    ],
  },
];

interface SidebarProps {
  open: boolean;
  onNavigate: () => void;
}

export function Sidebar({ open, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      <nav id="primary-nav" className={`sidebar${open ? ' is-open' : ''}`} aria-label="Primary">
        <div className="sidebar-brand">
          <span className="sidebar-brand-text">Omega Prime X</span>
          <span className="sidebar-brand-sub">Equity research prototype</span>
        </div>
        <div className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="sidebar-group">
              <div className="sidebar-group-title" id={`nav-${group.title}`}>
                {group.title}
              </div>
              <ul aria-labelledby={`nav-${group.title}`}>
                {group.items.map((item) => {
                  const active =
                    item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`sidebar-link${active ? ' active' : ''}`}
                        aria-current={active ? 'page' : undefined}
                        onClick={onNavigate}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          Simulated data from deterministic mock connectors.
          <br />
          Not investment advice.
        </div>
      </nav>
      <div
        className={`sidebar-backdrop${open ? ' is-open' : ''}`}
        onClick={onNavigate}
        aria-hidden="true"
      />
    </>
  );
}
