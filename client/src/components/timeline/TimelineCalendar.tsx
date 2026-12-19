import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import type { DayAlertSummary } from '../../types/timeline.types';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  getDay,
} from 'date-fns';

interface TimelineCalendarProps {
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  summaries: Record<string, DayAlertSummary>;
}

export const TimelineCalendar: React.FC<TimelineCalendarProps> = ({
  currentMonth,
  onMonthChange,
  selectedDate,
  onDateSelect,
  summaries,
}) => {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const handlePrevMonth = () => onMonthChange(subMonths(currentMonth, 1));
  const handleNextMonth = () => onMonthChange(addMonths(currentMonth, 1));
  const handleToday = () => {
    const today = new Date('2026-08-08');
    onMonthChange(today);
    onDateSelect(today);
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const startDayPadding = Array.from({ length: getDay(monthStart) });

  // Calculate total monthly stats
  const totalMonthEvents = Object.values(summaries).reduce(
    (acc, curr) => acc + curr.totalCount,
    0
  );
  const totalMonthCritical = Object.values(summaries).reduce(
    (acc, curr) => acc + curr.criticalCount,
    0
  );

  return (
    <Card className="flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      {/* Calendar Header */}
      <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/70">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                {format(currentMonth, 'MMMM yyyy')}
              </h2>
              {totalMonthEvents > 0 && (
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100/70 text-blue-700 font-mono">
                  {totalMonthEvents} events ({totalMonthCritical} critical)
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 font-normal">
              Click any date to inspect hourly incidents
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleToday}
            className="h-7 sm:h-8 px-2.5 sm:px-3 text-xs font-medium text-slate-700 hover:bg-slate-100 border-slate-200 rounded-lg cursor-pointer shadow-2xs"
          >
            Today
          </Button>
          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-white shadow-2xs">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevMonth}
              className="h-7 w-7 sm:h-8 sm:w-8 text-slate-600 hover:bg-slate-100 rounded-none border-r border-slate-200 cursor-pointer"
              aria-label="Previous Month"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextMonth}
              className="h-7 w-7 sm:h-8 sm:w-8 text-slate-600 hover:bg-slate-100 rounded-none cursor-pointer"
              aria-label="Next Month"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-100/60">
        {weekDays.map((day) => (
          <div
            key={day}
            className="py-2 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days Grid with Fixed Proportions */}
      <div className="grid grid-cols-7 gap-px bg-slate-200/80">
        {/* Leading Empty Cells for Previous Month */}
        {startDayPadding.map((_, index) => (
          <div
            key={`padding-${index}`}
            className="bg-slate-50/50 h-16 sm:h-20"
          />
        ))}

        {/* Days of Current Month */}
        {daysInMonth.map((date) => {
          const dateStr = format(date, 'yyyy-MM-dd');
          const summary = summaries[dateStr];
          const isSelected = isSameDay(date, selectedDate);
          const isToday = isSameDay(date, new Date('2026-08-08'));
          const isCurrentMonth = isSameMonth(date, currentMonth);

          const hasCritical = summary && summary.criticalCount > 0;
          const hasWarning = summary && summary.warningCount > 0;
          const hasEvents = summary && summary.totalCount > 0;

          return (
            <div
              key={dateStr}
              onClick={() => onDateSelect(date)}
              className={`
                h-16 sm:h-20 p-1.5 sm:p-2 flex flex-col justify-between cursor-pointer transition-all duration-150 relative group select-none
                ${
                  isSelected
                    ? 'bg-blue-50/95 ring-2 ring-blue-600 ring-inset z-10 shadow-xs'
                    : isCurrentMonth
                    ? 'bg-white hover:bg-slate-50'
                    : 'bg-slate-50/40 text-slate-400'
                }
              `}
            >
              {/* Day Number Row */}
              <div className="flex justify-between items-center">
                <span
                  className={`
                    text-xs font-semibold w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center rounded-full transition-all
                    ${
                      isSelected
                        ? 'bg-blue-600 text-white font-bold shadow-xs'
                        : isToday
                        ? 'bg-slate-900 text-white font-bold'
                        : 'text-slate-700 group-hover:text-slate-900'
                    }
                  `}
                >
                  {format(date, 'd')}
                </span>

                {hasEvents && (
                  <span
                    className={`
                      text-[9px] sm:text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-md
                      ${
                        isSelected
                          ? 'bg-blue-200/80 text-blue-900'
                          : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200/70'
                      }
                    `}
                  >
                    {summary.totalCount} {summary.totalCount === 1 ? 'evt' : 'evts'}
                  </span>
                )}
              </div>

              {/* Event Severity Status Badge / Indicator */}
              <div className="mt-auto">
                {hasEvents ? (
                  <div className="space-y-0.5">
                    {hasCritical ? (
                      <div className="flex items-center gap-1 text-[9px] sm:text-[10px] font-semibold text-red-700 bg-red-50 border border-red-200/80 px-1 py-0.5 rounded leading-none truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0 animate-pulse" />
                        <span className="truncate">{summary.criticalCount} crit</span>
                      </div>
                    ) : hasWarning ? (
                      <div className="flex items-center gap-1 text-[9px] sm:text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200/80 px-1 py-0.5 rounded leading-none truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                        <span className="truncate">{summary.warningCount} warn</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-[9px] sm:text-[10px] font-semibold text-blue-700 bg-blue-50 border border-blue-200/80 px-1 py-0.5 rounded leading-none truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                        <span className="truncate">{summary.infoCount} routine</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-3" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Calendar Legend Footer */}
      <div className="flex flex-wrap items-center justify-between px-3 sm:px-4 py-2.5 border-t border-slate-200 bg-slate-50/70 text-[11px] text-slate-500 gap-2">
        <span className="font-semibold text-slate-600 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-blue-600" />
          Severity Levels:
        </span>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="font-medium text-slate-700">Critical</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="font-medium text-slate-700">Warning</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="font-medium text-slate-700">Routine</span>
          </div>
        </div>
      </div>
    </Card>
  );
};
