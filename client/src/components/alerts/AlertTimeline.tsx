import { CheckCircle2, Circle, Radio } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface TimelineStep {
  label: string;
  description: string;
  timestamp?: string;
  status: 'completed' | 'active' | 'pending';
}

interface AlertTimelineProps {
  steps: TimelineStep[];
  className?: string;
}

export const AlertTimeline: React.FC<AlertTimelineProps> = ({ steps, className }) => {
  return (
    <div className={cn("flow-root space-y-1 font-sans", className)}>
      <ul role="list" className="-mb-8">
        {steps.map((step, stepIdx) => {
          const isLast = stepIdx === steps.length - 1;
          
          return (
            <li key={step.label}>
              <div className="relative pb-8">
                {/* Visual Connector Line */}
                {!isLast && (
                  <span
                    className={cn(
                      "absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200",
                      step.status === 'completed' && "bg-blue-500"
                    )}
                    aria-hidden="true"
                  />
                )}

                <div className="relative flex space-x-3 items-start">
                  {/* Status Indicator Node Icon */}
                  <div>
                    {step.status === 'completed' && (
                      <span className="h-8.5 w-8.5 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 ring-4 ring-white">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                      </span>
                    )}

                    {step.status === 'active' && (
                      <span className="h-8.5 w-8.5 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-600 ring-4 ring-white relative">
                        <span className="animate-ping absolute inline-flex h-3.5 w-3.5 rounded-full bg-red-400 opacity-75"></span>
                        <Radio className="w-4 h-4 text-red-500 relative" />
                      </span>
                    )}

                    {step.status === 'pending' && (
                      <span className="h-8.5 w-8.5 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 ring-4 ring-white">
                        <Circle className="w-3 h-3 text-slate-300" />
                      </span>
                    )}
                  </div>

                  {/* Step Metadata text */}
                  <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                    <div className="text-xs">
                      <p className={cn(
                        "font-bold text-[#0F172A]",
                        step.status === 'active' && "text-red-600"
                      )}>
                        {step.label}
                      </p>
                      <p className="text-[#64748B] text-[11px] mt-0.5 max-w-md leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                    {step.timestamp && (
                      <div className="text-right whitespace-nowrap text-[10px] text-[#94A3B8] font-mono">
                        <div className="font-semibold text-slate-500">{step.timestamp}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
