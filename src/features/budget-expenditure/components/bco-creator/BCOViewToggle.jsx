import { Building2, User2 } from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { cn } from '@/lib/utils';

export function BCOViewToggle({ viewMode, onChange }) {
    return (
        <div className="bg-slate-100 rounded-lg p-1 flex gap-1">
            <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange('scheme')}
                className={cn(
                    'gap-2 px-3 h-8',
                    viewMode === 'scheme'
                        ? 'bg-white text-blue-700 shadow-sm hover:bg-white'
                        : 'text-slate-600 hover:bg-slate-200'
                )}
            >
                <Building2 size={16} />
                <span>Scheme View</span>
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange('ddo')}
                className={cn(
                    'gap-2 px-3 h-8',
                    viewMode === 'ddo'
                        ? 'bg-white text-blue-700 shadow-sm hover:bg-white'
                        : 'text-slate-600 hover:bg-slate-200'
                )}
            >
                <User2 size={16} />
                <span>DDO View</span>
            </Button>
        </div>
    );
}
