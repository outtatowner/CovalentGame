import React, { useState } from 'react';
import { HelpCircle, X, BookOpen, AlertCircle, Sparkles } from 'lucide-react';

interface UIAnnotationWrapperProps {
  id: string; // targets elements for locating
  title: string;
  conceptId: string;
  usage: string;
  actions: string[];
  covalentTerm?: string;
  children: React.ReactNode;
  onLookup?: (conceptId: string) => void;
  className?: string;
}

export default function UIAnnotationWrapper({
  id,
  title,
  conceptId,
  usage,
  actions,
  covalentTerm,
  children,
  onLookup,
  className = ''
}: UIAnnotationWrapperProps) {
  return <>{children}</>;
}
