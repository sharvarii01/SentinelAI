import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Construction } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface PlaceholderPageProps {
  title: string;
  description: string;
  badge?: string;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  description,
  badge = 'UNDER ACTIVE DEVELOPMENT',
}) => {
  return (
    <Card className="min-h-[70vh] flex flex-col items-center justify-center text-center p-8">
      <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4 shadow-2xs">
        <Construction className="w-7 h-7 text-blue-600" />
      </div>

      <Badge variant="outline" size="sm" className="font-mono text-blue-700 bg-blue-50 border-blue-200 mb-2">
        {badge}
      </Badge>

      <h1 className="text-xl font-bold tracking-tight text-slate-900 mb-2">{title}</h1>
      <p className="text-xs text-slate-500 max-w-md leading-relaxed mb-6">{description}</p>

      <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold">
        <Link to="/dashboard" className="flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Return to SOC Dashboard</span>
        </Link>
      </Button>
    </Card>
  );
};
