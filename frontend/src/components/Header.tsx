'use client';

import Link from 'next/link';
import { useStore } from '@/store';

interface HeaderProps {
  workflowName?: string;
}

export default function Header({ workflowName }: HeaderProps) {
  const { setShowWorkflowList } = useStore();
  
  const handleBack = () => {
    setShowWorkflowList(true);
  };

  return (
    <header className="h-12 bg-gray-900 text-white flex items-center px-4">
      <button 
        onClick={handleBack}
        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
      >
        <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <span className="font-semibold text-lg">AgentFlow</span>
      </button>
      
      {workflowName && (
        <>
          <span className="mx-3 text-gray-600">/</span>
          <span className="text-gray-300">{workflowName}</span>
        </>
      )}
    </header>
  );
}
