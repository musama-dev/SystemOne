import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { useHRData } from '../context/HRDataContext';
import LoadingDots from '../components/common/LoadingDots';

const TIMEZONES = [
  { value: 'Asia/Karachi', label: 'Asia/Karachi (PKT · UTC+5)' },
  { value: 'Asia/Dubai', label: 'Asia/Dubai (GST · UTC+4)' },
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
  { value: 'America/New_York', label: 'America/New_York (EST/EDT)' },
];

export default function SettingsPage() {
  const { settings, updateSettings } = useHRData();

  const [organizationName, setOrganizationName] = useState(settings.organizationName);
  const [lateCutoffTime, setLateCutoffTime] = useState(settings.lateCutoffTime);
  const [timezone, setTimezone] = useState(settings.timezone);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  useEffect(() => {
    setOrganizationName(settings.organizationName);
    setLateCutoffTime(settings.lateCutoffTime);
    setTimezone(settings.timezone);
  }, [settings]);

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    setSaving(true);
    try {
      await updateSettings({ organizationName, lateCutoffTime, timezone });
      setFeedback({
        type: 'success',
        message: 'System settings saved. New check-ins will use the updated cutoff rule immediately.',
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-ink">Settings</h2>
        <p className="mt-0.5 text-sm text-muted">
          Configure workspace name, timezone and daily attendance cutoff.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-lg border border-line bg-surface p-6 shadow-card lg:col-span-2">
          <div className="border-b border-line pb-3">
            <h3 className="text-sm font-semibold text-ink">Organization & Attendance Policy</h3>
            <p className="mt-0.5 text-xs text-muted">Applies to all new daily check-ins</p>
          </div>

          {feedback.message && (
            <div
              role="status"
              className={`mt-4 flex items-start gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm ${
                feedback.type === 'error'
                  ? 'border-red-200 bg-red-50 text-danger'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {feedback.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-ink-secondary">
                Organization Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="mt-1.5 block h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Late Attendance Cutoff (24h) <span className="text-danger">*</span>
                </label>
                <input
                  type="time"
                  required
                  value={lateCutoffTime}
                  onChange={(e) => setLateCutoffTime(e.target.value)}
                  className="mt-1.5 block h-10 w-full rounded-lg border border-line bg-surface px-3 font-mono text-sm text-ink transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary">
                  Organization Timezone <span className="text-danger">*</span>
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="mt-1.5 block h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-ink transition focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/15"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end border-t border-line pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-9 items-center justify-center rounded-md bg-brand px-5 text-sm font-medium text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-75 cursor-pointer"
              >
                {saving ? (
                  <LoadingDots size="button" tone="light" label="Saving settings..." />
                ) : (
                  'Save Settings'
                )}
              </button>
            </div>
          </form>
        </section>

        <aside className="h-fit rounded-lg border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <Clock className="h-4 w-4 text-brand-accent" />
            Policy Summary
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Employees who check in on or before{' '}
            <span className="font-mono font-semibold text-ink">{lateCutoffTime}</span> ({timezone})
            are automatically marked <strong className="text-emerald-700">Present</strong>. Check-ins
            after <span className="font-mono font-semibold text-ink">{lateCutoffTime}</span> are
            marked <strong className="text-amber-700">Late</strong>.
          </p>
          <p className="mt-4 border-t border-line pt-3 text-xs text-muted">
            Only <strong className="text-ink">Administrators</strong> can modify these settings. HR
            Managers and Employees receive read-only policy enforcement.
          </p>
        </aside>
      </div>
    </div>
  );
}
