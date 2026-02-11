'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

// ============================================================================
// Context
// ============================================================================

interface DropdownContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  close: () => void;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdown() {
  const ctx = useContext(DropdownContext);
  if (!ctx) throw new Error('DropdownMenu sub-components must be used within <DropdownMenu>');
  return ctx;
}

// ============================================================================
// DropdownMenu
// ============================================================================

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Close on click outside
  useEffect(() => {
    if (!open) return;

    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <DropdownContext.Provider value={{ open, setOpen, close }}>
      <div ref={containerRef} className="relative">
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

// ============================================================================
// DropdownTrigger
// ============================================================================

export function DropdownTrigger({ children }: { children: React.ReactNode }) {
  const { open, setOpen } = useDropdown();

  return (
    <div
      onClick={e => {
        e.preventDefault();
        e.stopPropagation();
        setOpen(!open);
      }}
    >
      {children}
    </div>
  );
}

// ============================================================================
// DropdownContent
// ============================================================================

export function DropdownContent({
  children,
  align = 'right',
}: {
  children: React.ReactNode;
  align?: 'left' | 'right';
}) {
  const { open } = useDropdown();

  if (!open) return null;

  return (
    <div
      className={`animate-slide-down absolute top-full z-50 mt-1 min-w-[160px] rounded-xl border border-slate-100 bg-white py-1 shadow-xl ${
        align === 'right' ? 'right-0' : 'left-0'
      }`}
    >
      {children}
    </div>
  );
}

// ============================================================================
// DropdownItem
// ============================================================================

export interface DropdownItemProps {
  onClick: () => void;
  destructive?: boolean;
  children: React.ReactNode;
}

export function DropdownItem({ onClick, destructive = false, children }: DropdownItemProps) {
  const { close } = useDropdown();

  return (
    <button
      type="button"
      onClick={e => {
        e.preventDefault();
        e.stopPropagation();
        close();
        onClick();
      }}
      className={`flex w-full items-center px-3 py-2 text-left text-sm transition-colors ${
        destructive ? 'text-red-600 hover:bg-red-50' : 'text-slate-700 hover:bg-slate-50'
      }`}
    >
      {children}
    </button>
  );
}
