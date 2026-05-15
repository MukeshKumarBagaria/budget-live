import { Building2, CheckCircle, Clock, FileText, User2, Zap } from 'lucide-react';

function StatTile({ icon, label, value, accent }) {
    return (
        <div className="bg-white rounded-lg p-3 border border-slate-200 flex items-center gap-3">
            <div className={`p-2 rounded-lg ${accent}`}>{icon}</div>
            <div>
                <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
                <p className="text-lg font-semibold text-slate-900 leading-tight">{value}</p>
            </div>
        </div>
    );
}

export function BCOStatsRow({ stats }) {
    if (!stats) return null;
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <StatTile
                icon={<User2 size={18} className="text-blue-600" />}
                label="Total DDOs"
                value={stats.totalDDOs}
                accent="bg-blue-50"
            />
            <StatTile
                icon={<Building2 size={18} className="text-indigo-600" />}
                label="Submitted DDOs"
                value={`${stats.submittedDDOs}/${stats.totalDDOs}`}
                accent="bg-indigo-50"
            />
            <StatTile
                icon={<FileText size={18} className="text-slate-600" />}
                label="Submissions"
                value={stats.totalSubmissions}
                accent="bg-slate-100"
            />
            <StatTile
                icon={<Clock size={18} className="text-amber-600" />}
                label="Pending Review"
                value={stats.pending}
                accent="bg-amber-50"
            />
            <StatTile
                icon={<CheckCircle size={18} className="text-emerald-600" />}
                label="Accepted"
                value={stats.accepted}
                accent="bg-emerald-50"
            />
            <StatTile
                icon={<Zap size={18} className="text-violet-600" />}
                label="System Generated"
                value={stats.systemGen}
                accent="bg-violet-50"
            />
        </div>
    );
}
