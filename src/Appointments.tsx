import React, { useState } from "react";
import { INITIAL_APPOINTMENTS, Appointment, FACULTY, Role } from "./data";
import { card, primary, ghost, Pill, Modal, Empty, showToast } from "./ui";
import { UserCheck, Clock, Calendar, MapPin, Video, Plus, ArrowLeft, Sun, Moon, XCircle, CheckCircle2 } from "lucide-react";

type FilterTab = "All" | Appointment["status"];
const TABS: FilterTab[] = ["All", "Pending", "Approved", "Completed"];

export default function Appointments({
  role = "Student",
  userName = "Rajveer Singh",
  appointments: sharedAppointments,
  setAppointments: setSharedAppointments,
  onBack,
  dark,
  onToggleDark,
}: {
  role?: Role;
  userName?: string;
  appointments?: Appointment[];
  setAppointments?: React.Dispatch<React.SetStateAction<Appointment[]>>;
  onBack?: () => void;
  dark?: boolean;
  onToggleDark?: () => void;
}) {
  const today = new Date().toISOString().slice(0, 10);
  const [localAppointments, setLocalAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const appointments = sharedAppointments ?? localAppointments;
  const setAppointments = setSharedAppointments ?? setLocalAppointments;
  const isStudent = role === "Student";
  const [tab, setTab] = useState<FilterTab>("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [faculty, setFaculty] = useState(FACULTY[0] ?? "");
  const [date, setDate] = useState(today);
  const [slot, setSlot] = useState("11:30 AM");
  const [topic, setTopic] = useState("");

  const timeSlots = ["09:30 AM", "10:15 AM", "11:30 AM", "01:00 PM", "02:30 PM", "03:15 PM", "04:00 PM"];

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      showToast("Please provide an agenda or discussion topic.", "error");
      return;
    }

    const newApt: Appointment = {
      id: `apt-${Date.now()}`,
      studentName: userName,
      facultyName: faculty,
      date: new Date(date + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
      timeSlot: slot,
      topic,
      status: "Pending",
      location: "Faculty Office B-205 / Virtual Meet"
    };

    setAppointments([newApt, ...appointments]);
    showToast(`15-min slot requested with ${faculty}!`, "success");
    setIsModalOpen(false);
    setTopic("");
  };

  const statusTone = {
    Approved: "green",
    Pending: "amber",
    Completed: "slate",
    Cancelled: "red",
  } as const;

  const visible = tab === "All" ? appointments : appointments.filter((a) => a.status === tab);
  const countOf = (t: FilterTab) => (t === "All" ? appointments.length : appointments.filter((a) => a.status === t).length);

  const updateStatus = (id: string, status: Appointment["status"], msg: string, tone: "success" | "info" = "info") => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    showToast(msg, tone);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 pb-24 md:pb-8">
      {/* Dedicated Separate Appointments Nav Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {onBack && (
              <button
                onClick={onBack}
                aria-label="Back to portal"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ArrowLeft size={15} />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}
            <div className="flex items-center gap-2 min-w-0">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white">
                <UserCheck size={16} />
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold">
                  {isStudent ? "Appointment Desk" : "Student Appointments"}
                </h1>
                <p className="hidden sm:block text-[11px] text-slate-500">
                  {isStudent ? "1-on-1 Faculty Guidance Slots" : "Accept or decline student slot requests"}
                </p>
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" aria-label="Appointments Navigation">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  tab === t ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-400" : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {t} ({countOf(t)})
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {onToggleDark && (
              <button
                onClick={onToggleDark}
                aria-label="Toggle theme"
                className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {dark ? <Sun size={17} /> : <Moon size={17} />}
              </button>
            )}
            {isStudent && (
              <button onClick={() => setIsModalOpen(true)} className={`${primary} text-xs px-3 py-2`}>
                <Plus size={15} /> Book Slot
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 p-4 md:p-6">
        {visible.length === 0 ? (
          <Empty
            icon={<UserCheck size={22} />}
            title={`No ${tab.toLowerCase()} appointments`}
            hint={isStudent ? "Book a 15-minute slot with a faculty member." : "Student appointment requests will appear here."}
            action={
              isStudent ? (
                <button onClick={() => setIsModalOpen(true)} className={primary}>
                  <Plus size={15} /> Book New Slot
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {visible.map(apt => (
              <div key={apt.id} className={`${card} p-4 sm:p-5 flex flex-col justify-between`}>
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {isStudent ? apt.facultyName : `${apt.studentName} → ${apt.facultyName}`}
                    </span>
                    <Pill tone={statusTone[apt.status]}>{apt.status}</Pill>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">
                    {apt.topic}
                  </h3>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400 my-3">
                    <div className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <Calendar size={14} className="text-indigo-500 shrink-0" />
                      <span className="truncate">{apt.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <Clock size={14} className="text-indigo-500 shrink-0" />
                      <span className="truncate">{apt.timeSlot} (15m)</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-1 text-slate-500 truncate">
                    <MapPin size={13} className="shrink-0" /> {apt.location}
                  </span>
                  {apt.status === "Approved" && (
                    <a
                      href="#meet"
                      onClick={(e) => { e.preventDefault(); showToast("Connecting to Google Meet room...", "info"); }}
                      className="flex shrink-0 items-center gap-1 font-semibold text-emerald-600 hover:underline"
                    >
                      <Video size={13} /> Join Meet
                    </a>
                  )}
                  {apt.status === "Pending" && isStudent && (
                    <button
                      onClick={() => updateStatus(apt.id, "Cancelled", "Appointment cancelled.")}
                      className="flex shrink-0 items-center gap-1 font-semibold text-red-600 hover:underline"
                    >
                      <XCircle size={13} /> Cancel
                    </button>
                  )}
                  {apt.status === "Pending" && !isStudent && (
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        onClick={() => updateStatus(apt.id, "Cancelled", `Declined ${apt.studentName}'s request.`)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:hover:bg-red-950/40"
                      >
                        Decline
                      </button>
                      <button
                        onClick={() => updateStatus(apt.id, "Approved", `Accepted ${apt.studentName}'s appointment!`, "success")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 size={13} /> Accept
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Mobile Bottom Nav Bar for Appointments */}
      <nav
        aria-label="Mobile Appointments Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex flex-col items-center rounded-xl py-1.5 text-[11px] font-semibold ${
                tab === t ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400" : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <span>{t}</span>
              <span className="text-[10px] opacity-75">{countOf(t)}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Booking Modal (Students only) */}
      {isStudent && (
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Book 15-Minute Faculty Slot"
      >
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Select Faculty Member
            </label>
            <select
              value={faculty}
              onChange={e => setFaculty(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              {FACULTY.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Preferred Date
              </label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                min={today}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                15-Min Available Slot
              </label>
              <select
                value={slot}
                onChange={e => setSlot(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
              >
                {timeSlots.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Topic or Agenda
            </label>
            <textarea
              required
              value={topic}
              onChange={e => setTopic(e.target.value)}
              rows={3}
              placeholder="E.g. Review Docker container setup for Cloud Computing project..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className={ghost}>
              Cancel
            </button>
            <button type="submit" className={primary}>
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
      )}
    </div>
  );
}
