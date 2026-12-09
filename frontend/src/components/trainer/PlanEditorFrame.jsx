import Button from "../ui/Button";
import { Card, CardHeader } from "../ui/Card";
import Notice from "../ui/Notice";
import StatusBadge from "../ui/StatusBadge";

export default function PlanEditorFrame({
  title,
  subtitle,
  status = "draft",
  notice = null,
  saving = false,
  onSaveDraft,
  onPublish,
  children,
}) {
  return (
    <Card delay={90}>
      <CardHeader
        title={title}
        subtitle={subtitle}
        right={<StatusBadge status={String(status || "draft").toLowerCase()} />}
      />

      {notice && (
        <Notice tone={notice.tone} className="mb-4">
          {notice.text}
        </Notice>
      )}

      <div className="space-y-5">{children}</div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-[#2b394c] pt-4">
        <Button variant="secondary" size="md" loading={saving} onClick={onSaveDraft}>
          Save Draft
        </Button>
        <Button variant="primary" size="md" loading={saving} onClick={onPublish}>
          Save & Assign to Client
        </Button>
      </div>
    </Card>
  );
}
