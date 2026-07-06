import type { SubmittedTicket, TriageResult } from "@/lib/types";

const urgencyTone: Record<TriageResult["urgency"], string> = {
  Low: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  Medium: "bg-amber-50 text-amber-800 ring-amber-200",
  High: "bg-orange-50 text-orange-800 ring-orange-200",
  Critical: "bg-rose-50 text-rose-800 ring-rose-200",
};

type TicketQueueProps = {
  tickets: SubmittedTicket[];
  selectedTicketId: string | null;
  onSelectTicket: (ticket: SubmittedTicket) => void;
};

export function TicketQueue({
  tickets,
  selectedTicketId,
  onSelectTicket,
}: TicketQueueProps) {
  return (
    <section aria-labelledby="ticket-queue" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#68736d]">
            Queue
          </p>
          <h2 id="ticket-queue" className="mt-2 text-2xl font-semibold text-[#18201c]">
            Submitted tickets
          </h2>
        </div>
        <span className="w-fit rounded-full border border-[#dbe2dc] bg-white px-3 py-1 text-sm font-semibold text-[#3d4942]">
          {tickets.length} queued
        </span>
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#c9d4cc] bg-white p-8 text-center">
          <p className="text-base font-semibold text-[#27312c]">Queue is empty</p>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#68736d]">
            Submitted tickets stay in this browser session after /api/triage returns a
            result.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-lg border border-[#dbe2dc] bg-white shadow-sm md:block">
            <table className="min-w-full divide-y divide-[#e5ebe5]">
              <thead className="bg-[#f2f5ef]">
                <tr>
                  {["Customer", "Company", "Issue type", "Urgency", "Status", "Created"].map(
                    (heading) => (
                      <th
                        className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.14em] text-[#68736d]"
                        key={heading}
                        scope="col"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#edf1ed]">
                {tickets.map((ticket) => (
                  <tr
                    className={`cursor-pointer transition ${
                      ticket.id === selectedTicketId ? "bg-[#eef7f1]" : "hover:bg-[#fbfcf9]"
                    }`}
                    key={ticket.id}
                    onClick={() => onSelectTicket(ticket)}
                  >
                    <td className="px-4 py-4 text-sm font-semibold text-[#222b26]">
                      {ticket.customerName}
                    </td>
                    <td className="px-4 py-4 text-sm text-[#4c5a53]">{ticket.company}</td>
                    <td className="px-4 py-4 text-sm text-[#4c5a53]">{ticket.issueType}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ${urgencyTone[ticket.triage.urgency]}`}
                      >
                        {ticket.triage.urgency}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-[#4c5a53]">{ticket.status}</td>
                    <td className="px-4 py-4 text-sm text-[#4c5a53]">
                      {formatCreatedTime(ticket.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-3 md:hidden">
            {tickets.map((ticket) => (
              <button
                className={`rounded-lg border p-4 text-left shadow-sm transition ${
                  ticket.id === selectedTicketId
                    ? "border-emerald-300 bg-[#eef7f1]"
                    : "border-[#dbe2dc] bg-white"
                }`}
                key={ticket.id}
                onClick={() => onSelectTicket(ticket)}
                type="button"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[#222b26]">{ticket.customerName}</p>
                    <p className="mt-1 text-sm text-[#68736d]">{ticket.company}</p>
                  </div>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ${urgencyTone[ticket.triage.urgency]}`}
                  >
                    {ticket.triage.urgency}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7a857e]">
                      Issue
                    </dt>
                    <dd className="mt-1 text-[#334039]">{ticket.issueType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7a857e]">
                      Created
                    </dt>
                    <dd className="mt-1 text-[#334039]">
                      {formatCreatedTime(ticket.createdAt)}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#7a857e]">
                      Status
                    </dt>
                    <dd className="mt-1 text-[#334039]">{ticket.status}</dd>
                  </div>
                </dl>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function formatCreatedTime(createdAt: string) {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
    month: "short",
    day: "numeric",
  }).format(new Date(createdAt));
}
