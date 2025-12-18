
import React from 'react';

export type Category = 'Home' | 'Growth' | 'Health' | 'Routine' | 'Journal';

export interface Milestone {
  id: string;
  week: number;
  title: string;
  description: string;
  icon: string;
  category: 'Physical' | 'Cognitive' | 'Social' | 'Emotional';
}

export interface DailyLog {
  id: string;
  type: 'Feeding' | 'Sleep' | 'Diaper' | 'Bath';
  time: Date;
  details: string;
  value?: number; // Volume in ml or duration in mins
  subType?: string; // e.g., 'Breast', 'Bottle', 'Wet', 'Dirty'
}

export interface CardProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  color: 'blue' | 'pink' | 'green' | 'yellow' | 'white';
  children: React.ReactNode;
  footerAction?: string;
  onAction?: () => void;
}
