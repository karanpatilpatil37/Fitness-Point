import { useEffect, useMemo, useState } from 'react';
import type { AttendanceRecord, MemberRecord, PaymentRecord } from '../types/gym';
import { fetchMemberAttendance, fetchMemberPayments, formatDateIn, formatMoney } from '../lib/supabase';

interface MemberDashboardModalProps {
  open: boolean;
  member: MemberRecord | null;
  onClose: () => void;
  onLogout: () => Promise<void> | void;
}

export function MemberDashboardModal({ open, member, onClose, onLogout }: MemberDashboardModalProps) {
  const [attRows, setAttRows] = useState<AttendanceRecord[]>([]);
  const [attError, setAttError] = useState(false);
  const [payRows, setPayRows] = useState<PaymentRecord[]>([]);
  const [payError, setPayError] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    if (!open || !member?.id) return;
    let cancelled = false;
    Promise.all([fetchMemberAttendance(member.id), fetchMemberPayments(member.id)]).then(([a, p]) => {
      if (cancelled) return;
      setAttRows(a.rows);
      setAttError(a.error);
      setPayRows(p.rows);
      setPayError(p.error);
    });
    return () => {
      cancelled = true;
    };
  }, [open, member?.id]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const { streak, recent14 } = useMemo(() => {
    const presentDates = new Set<string>();
    const statusMap = new Map<string, string>();
    for (const r of attRows) {
      const raw = String(r.att_date || '').slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) continue;
      const st = String(r.status || '').toLowerCase();
      statusMap.set(raw, st);
      if (st === 'present') presentDates.add(raw);
    }

    const days: Array<{ key: string; label: string; state: 'present' | 'absent' | 'none' }> = [];
    const today = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const st = statusMap.get(key);
      days.push({
        key,
        label: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        state: st === 'present' ? 'present' : st ? 'absent' : 'none',
      });
    }

    let curStreak = 0;
    for (let i = 0; i < 60; i++) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      if (presentDates.has(key)) curStreak++;
      else if (i > 0) break;
    }

    return { streak: curStreak, recent14: days };
  }, [attRows]);

  if (!open || !member) return null;

  const start = member.plan_start_date ? new Date(String(member.plan_start_date)) : null;
  const end = member.plan_end_date ? new Date(String(member.plan_end_date)) : null;
  const remaining = end && !Number.isNaN(end.getTime()) ? Math.ceil((end.getTime() - Date.now()) / 86400000) : null;
  const totalPlanDays =
    start && end && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())
      ? Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000))
      : 30;
  const remainingPct = remaining == null ? 0 : Math.max(0, Math.min(100, Math.round((remaining / totalPlanDays) * 100)));
  const expiryTone = remaining == null ? '' : remaining < 0 ? 'expired' : remaining <= 7 ? 'warn' : 'ok';

  const total = attRows.length;
  const present = attRows.filter((r) => String(r.status || '').toLowerCase() === 'present').length;
  const attPct = total > 0 ? Math.round((present / total) * 100) : 0;
  const totalPaid = payRows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
  const memberCode = member.member_code || String(member.id);
  const safeAvatar =
    typeof member.photo_url === 'string' && /^https:\/\//.test(member.photo_url) ? member.photo_url : null;

  const copyMemberId = async () => {
    try {
      await navigator.clipboard.writeText(memberCode);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="ff-overlay open"
      id="ffDashOverlay"
      role="dialog"
      aria-modal="true"
      aria-label="Member dashboard"
      onClick={onClose}
    >
      <div className="ff-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ff-dash-head">
          <h3>
            Welcome, <span id="ffDashName">{member.name || 'Member'}</span>
          </h3>
          <div className="ff-dash-actions">
            <button type="button" className="btn btn-ghost" id="ffLogout" onClick={onLogout}>
              Logout
            </button>
            <button type="button" className="ff-close" id="ffDashClose" aria-label="Close" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>

        {/* Digital Membership Pass */}
        <div className="ff-member-pass">
          <div className="ff-mp-top">
            <div>
              <small>Force Fitness Unisex Gym • Digital Pass</small>
              <h4>{member.name || 'Member'}</h4>
            </div>
            <span className={`ff-mp-badge ${expiryTone}`}>
              {remaining == null ? member.status || 'Active' : remaining < 0 ? 'Expired' : 'Active'}
            </span>
          </div>
          <div className="ff-mp-meta">
            <div>
              <small>Member ID</small>
              <button type="button" className="ff-mp-copy" onClick={copyMemberId}>
                {memberCode} {copiedId ? '✓ Copied' : '📋'}
              </button>
            </div>
            <div>
              <small>Active Plan</small>
              <strong>{member.plan || '—'}</strong>
            </div>
            <div>
              <small>Valid Until</small>
              <strong>{formatDateIn(member.plan_end_date)}</strong>
            </div>
          </div>
        </div>

        <div className="ff-dash-grid" id="ffDashBody">
          <div className="ff-card-sm">
            <h4>Member Profile</h4>
            {safeAvatar ? (
              <img className="ff-avatar" src={safeAvatar} alt="" referrerPolicy="no-referrer" />
            ) : (
              <div className="ff-avatar" aria-hidden="true">
                👤
              </div>
            )}
            <div className="ff-kv">
              <span>Name</span>
              <span>{member.name || '—'}</span>
            </div>
            <div className="ff-kv">
              <span>Mobile</span>
              <span>{member.phone || '—'}</span>
            </div>
            <div className="ff-kv">
              <span>Email</span>
              <span>{member.email || '—'}</span>
            </div>
            <div className="ff-kv">
              <span>Member ID</span>
              <span>{memberCode}</span>
            </div>
            <div className="ff-kv">
              <span>Joining Date</span>
              <span>{formatDateIn(member.join_date)}</span>
            </div>
            <div className="ff-kv">
              <span>Status</span>
              <span>{member.status || '—'}</span>
            </div>
          </div>

          <div className="ff-card-sm">
            <h4>Membership Details</h4>
            <div className="ff-kv">
              <span>Plan</span>
              <span>{member.plan || '—'}</span>
            </div>
            <div className="ff-kv">
              <span>Paid</span>
              <span>{formatMoney(member.paid_total)}</span>
            </div>
            <div className="ff-kv">
              <span>Balance</span>
              <span>{formatMoney(member.balance)}</span>
            </div>
            <div className="ff-kv">
              <span>Start Date</span>
              <span>{formatDateIn(member.plan_start_date)}</span>
            </div>
            <div className="ff-kv">
              <span>Expiry Date</span>
              <span>{formatDateIn(member.plan_end_date)}</span>
            </div>
            <div className="ff-kv">
              <span>Remaining Days</span>
              <span>{remaining == null ? '—' : remaining < 0 ? 'Expired' : `${remaining} days`}</span>
            </div>
            {remaining !== null && (
              <div className="ff-expiry-wrap">
                <div className="ff-expiry-track">
                  <div className={`ff-expiry-fill ${expiryTone}`} style={{ width: `${remainingPct}%` }} />
                </div>
                <small>{remaining < 0 ? 'Plan expired — renew at reception' : `${remainingPct}% validity left`}</small>
              </div>
            )}
          </div>

          <div className="ff-card-sm">
            <h4>Attendance &amp; Streak</h4>
            {attError ? (
              <p className="ff-empty">Attendance abhi load nahi ho paayi.</p>
            ) : total === 0 ? (
              <p className="ff-empty">No records available.</p>
            ) : (
              <>
                <div className="ff-kv">
                  <span>Current Streak</span>
                  <span>{streak} day{streak === 1 ? '' : 's'}</span>
                </div>
                <div className="ff-kv">
                  <span>Total Days</span>
                  <span>{total}</span>
                </div>
                <div className="ff-kv">
                  <span>Present / Absent</span>
                  <span>
                    {present} / {total - present}
                  </span>
                </div>
                <div className="ff-kv">
                  <span>Attendance %</span>
                  <span>{attPct}%</span>
                </div>
                <div className="ff-streak-wrap">
                  <small>Last 14 days</small>
                  <div className="ff-streak-dots">
                    {recent14.map((d) => (
                      <span
                        key={d.key}
                        className={`ff-dot ${d.state}`}
                        title={`${d.label}: ${d.state === 'none' ? 'No record' : d.state}`}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="ff-card-sm">
            <h4>Payments</h4>
            {payError ? (
              <p className="ff-empty">Payment records abhi load nahi ho paaye.</p>
            ) : payRows.length === 0 ? (
              <p className="ff-empty">No records available.</p>
            ) : (
              <>
                <div className="ff-kv">
                  <span>Total Paid</span>
                  <span>₹{totalPaid.toLocaleString('en-IN')}</span>
                </div>
                <div style={{ overflowX: 'auto', marginTop: 8 }}>
                  <table className="ff-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Method</th>
                        <th>Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payRows.map((r, idx) => (
                        <tr key={String(r.id ?? idx)}>
                          <td>{formatDateIn(r.pay_date)}</td>
                          <td>{formatMoney(r.amount)}</td>
                          <td>{r.method || '—'}</td>
                          <td>{r.receipt_no || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
