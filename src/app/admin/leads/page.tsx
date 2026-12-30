"use client";

import { useMemo, useState } from "react";
import { useDemo } from "@/components/demo/DemoProvider";
import { LEAD_STATUSES, type DemoLead, type DemoLeadStatus } from "@/data/demo";

export default function AdminLeadsPage() {
  const { leads, setLeads, staff, pushToast } = useDemo();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const filtered = useMemo(() => {
    return leads.filter((lead) => {
      if (statusFilter && lead.status !== statusFilter) return false;
      if (sourceFilter && lead.source !== sourceFilter) return false;
      if (query && !`${lead.customerName} ${lead.phone} ${lead.email}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [leads, query, statusFilter, sourceFilter]);

  const selected = leads.find((l) => l.id === selectedId) ?? null;

  const updateLead = (id: string, updater: (lead: DemoLead) => DemoLead) => {
    setLeads((prev) => prev.map((lead) => (lead.id === id ? updater(lead) : lead)));
  };

  const changeStatus = (id: string, status: DemoLeadStatus) => {
    updateLead(id, (lead) => ({
      ...lead,
      status,
      timeline: [{ date: new Date().toISOString().slice(0, 10), text: `Status changed to ${status}.` }, ...lead.timeline],
    }));
    pushToast("Lead status updated (demo).");
  };

  const assign = (id: string, name: string) => {
    updateLead(id, (lead) => ({ ...lead, assignedTo: name }));
    pushToast("Lead assigned (demo).");
  };

  const addNote = (id: string) => {
    if (!note.trim()) return;
    updateLead(id, (lead) => ({
      ...lead,
      notes: [...lead.notes, note.trim()],
      timeline: [{ date: new Date().toISOString().slice(0, 10), text: `Note added: ${note.trim()}` }, ...lead.timeline],
    }));
    setNote("");
    pushToast("Note added (demo).");
  };

  const setFollowUp = (id: string, date: string) => {
    updateLead(id, (lead) => ({ ...lead, followUpDate: date }));
    pushToast("Follow-up date updated (demo).");
  };

  return (
    <div>
      <h1>Lead Management (Demo)</h1>
      <div className="form-grid form-grid--2">
        <input className="input" placeholder="Search leads" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="select" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
          <option value="">All sources</option>
          {["Buy Car", "Sell Car", "Test Drive", "Finance", "Exchange", "Contact Form"].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="form-layout">
        <div>
          {filtered.map((lead) => (
            <div className="value-card" key={lead.id}>
              <h3>{lead.customerName}</h3>
              <p>{lead.source} · {lead.status}</p>
              <p>{lead.phone} · {lead.email}</p>
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setSelectedId(lead.id)}>View details</button>
            </div>
          ))}
          {filtered.length === 0 ? <p>No leads match the filters.</p> : null}
        </div>

        <div className="form-card">
          {selected ? (
            <div>
              <h2>{selected.customerName}</h2>
              <p>{selected.enquiryType} · {selected.source}</p>
              <p>{selected.message}</p>
              <label>Status
                <select className="select" value={selected.status} onChange={(e) => changeStatus(selected.id, e.target.value as DemoLeadStatus)}>
                  {LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label>Assigned to
                <select className="select" value={selected.assignedTo} onChange={(e) => assign(selected.id, e.target.value)}>
                  {staff.map((s) => <option key={s.id}>{s.name}</option>)}
                </select>
              </label>
              <label>Follow-up date
                <input className="input" type="date" value={selected.followUpDate} onChange={(e) => setFollowUp(selected.id, e.target.value)} />
              </label>
              <label>Add note
                <textarea className="textarea" value={note} onChange={(e) => setNote(e.target.value)} />
              </label>
              <button type="button" className="btn btn--primary" onClick={() => addNote(selected.id)}>Add Note</button>
              <h3>Notes</h3>
              <ul>{selected.notes.map((n, i) => <li key={i}>{n}</li>)}</ul>
              <h3>Activity Timeline</h3>
              <ul>{selected.timeline.map((t, i) => <li key={i}>{t.date}: {t.text}</li>)}</ul>
            </div>
          ) : (
            <p>Select a lead to view details.</p>
          )}
        </div>
      </div>
    </div>
  );
}