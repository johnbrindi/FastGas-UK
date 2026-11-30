import { db } from "@/lib/db";
import { COUNTRY_NAMES, firstParam, formatDateTime } from "@/lib/utils";
import { reviewApplicationAction, updateEnquiryStatusAction } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { AdminHeader, Empty, TabLinks } from "@/components/admin/admin-ui";

export const metadata = { title: "Wholesale" };

export default async function AdminWholesale({ searchParams }: PageProps<"/admin/wholesale">) {
  const tab = firstParam((await searchParams).tab) === "enquiries" ? "enquiries" : "applications";
  const [apps, enquiries] = await Promise.all([
    db.wholesaleApplication.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], include: { reviewedBy: { select: { name: true } } } }),
    db.enquiry.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 200 }),
  ]);
  return (
    <div>
      <AdminHeader title="Wholesale & enquiries" />
      <TabLinks
        active={tab}
        tabs={[
          { key: "applications", href: "/admin/wholesale", label: `Trade applications (${apps.filter((a) => a.status === "PENDING").length} pending)` },
          { key: "enquiries", href: "/admin/wholesale?tab=enquiries", label: `Enquiries (${enquiries.filter((e) => e.status === "NEW").length} new)` },
        ]}
      />
      {tab === "applications" ? (
        apps.length === 0 ? (
          <Empty>No applications yet.</Empty>
        ) : (
          <div className="space-y-3">
            {apps.map((a) => (
              <div key={a.id} className="rounded-md border bg-card p-5 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{a.companyName}</p>
                    <p className="text-muted-foreground">
                      {a.businessType} · {a.contactName} · {a.email} · {a.phone}
                    </p>
                  </div>
                  <Badge tone={a.status === "APPROVED" ? "success" : a.status === "REJECTED" ? "destructive" : "warning"}>{a.status}</Badge>
                </div>
                <dl className="mt-3 grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
                  <div><dt className="inline text-muted-foreground">Address: </dt><dd className="inline">{a.addressLine}, {a.city} {a.postalCode}, {COUNTRY_NAMES[a.country] ?? a.country}</dd></div>
                  <div><dt className="inline text-muted-foreground">Reg / VAT: </dt><dd className="inline">{a.registrationNumber ?? "—"} / {a.vatNumber ?? "—"}</dd></div>
                  <div><dt className="inline text-muted-foreground">Website: </dt><dd className="inline">{a.website ?? "—"}</dd></div>
                  <div><dt className="inline text-muted-foreground">Volume: </dt><dd className="inline">{a.expectedVolume ?? "—"}</dd></div>
                  <div><dt className="inline text-muted-foreground">Submitted: </dt><dd className="inline">{formatDateTime(a.createdAt)}</dd></div>
                  {a.reviewedAt && <div><dt className="inline text-muted-foreground">Reviewed: </dt><dd className="inline">{formatDateTime(a.reviewedAt)} by {a.reviewedBy?.name ?? "—"}</dd></div>}
                </dl>
                {a.message && <p className="mt-3 rounded bg-secondary p-3 text-xs">{a.message}</p>}
                {a.reviewNote && <p className="mt-2 text-xs text-muted-foreground">Review note: {a.reviewNote}</p>}
                {a.status === "PENDING" && (
                  <form action={reviewApplicationAction} className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
                    <input type="hidden" name="id" value={a.id} />
                    <Input name="reviewNote" placeholder="Note (optional, shown to applicant if declined)" className="h-9 max-w-md flex-1" />
                    <Button type="submit" name="decision" value="APPROVED" size="sm" variant="accent">
                      Approve
                    </Button>
                    <Button type="submit" name="decision" value="REJECTED" size="sm" variant="outline">
                      Decline
                    </Button>
                  </form>
                )}
              </div>
            ))}
          </div>
        )
      ) : enquiries.length === 0 ? (
        <Empty>No enquiries yet.</Empty>
      ) : (
        <div className="space-y-3">
          {enquiries.map((e) => (
            <div key={e.id} className="rounded-md border bg-card p-5 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">
                    {e.subject || "(no subject)"} <Badge tone="outline" className="ml-1">{e.type}</Badge>
                  </p>
                  <p className="text-muted-foreground">
                    {e.name} · <a href={`mailto:${e.email}`} className="text-accent hover:underline">{e.email}</a>
                    {e.phone && ` · ${e.phone}`}
                    {e.company && ` · ${e.company}`} · {formatDateTime(e.createdAt)}
                  </p>
                </div>
                <form action={updateEnquiryStatusAction} className="flex gap-1">
                  <input type="hidden" name="id" value={e.id} />
                  {(["NEW", "IN_PROGRESS", "CLOSED"] as const).map((s) => (
                    <Button key={s} type="submit" name="status" value={s} size="sm" variant={e.status === s ? "primary" : "outline"}>
                      {s.replace("_", " ").toLowerCase()}
                    </Button>
                  ))}
                </form>
              </div>
              <p className="mt-3 whitespace-pre-line">{e.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
