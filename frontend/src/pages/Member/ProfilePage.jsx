import { useEffect, useState } from "react";
import MemberLayout from "../../components/layout/MemberLayout";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import { Card, CardHeader } from "../../components/ui/Card";
import Notice from "../../components/ui/Notice";
import { SelectField, TextField } from "../../components/ui/FormFields";
import { useAuth } from "../../context/AuthContext";
import { memberService } from "../../services/memberService";
import { validateHeightM, validatePassword, validateWeightKg } from "../../utils/validators";

const GOAL_OPTIONS = ["Muscle Gain", "Fat Loss", "Strength", "Endurance", "General Fitness"];

export default function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    goal: "Muscle Gain",
    weight: "",
    height: "",
    targetWeight: "",
  });
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileNotice, setProfileNotice] = useState(null);

  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwNotice, setPwNotice] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    setLoading(true);
    memberService
      .getProfile(user.id)
      .then((res) => {
        if (cancelled) return;
        const next = {
          firstName: res.firstName || "",
          lastName: res.lastName || "",
          email: res.email || "",
          phone: res.phone || "",
          goal: res.goal || "Muscle Gain",
          weight: res.weight ?? "",
          height: res.height ?? "",
          targetWeight: res.targetWeight ?? "",
        };
        setForm(next);
        setSavedSnapshot(next);
      })
      .catch((err) => {
        if (!cancelled) setProfileNotice({ tone: "error", text: err.message || "Failed to load profile." });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  async function handleSaveProfile(e) {
    e.preventDefault();
    setProfileNotice(null);

    const wErr = validateWeightKg(form.weight);
    const hErr = validateHeightM(form.height);
    if (wErr || hErr) {
      return setProfileNotice({ tone: "error", text: wErr || hErr });
    }

    setSaving(true);
    try {
      const updated = await memberService.updateProfile(user.id, {
        ...form,
        weight: form.weight !== "" ? Number(form.weight) : null,
        height: form.height !== "" ? Number(form.height) : null,
        targetWeight: form.targetWeight !== "" ? Number(form.targetWeight) : null,
      });
      setSavedSnapshot(updated);
      setEditing(false);
      setProfileNotice({ tone: "success", text: "Profile details updated." });
    } catch (err) {
      setProfileNotice({ tone: "error", text: err.message || "Could not update profile." });
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setPwNotice(null);
    if (!pwForm.currentPassword) {
      return setPwNotice({ tone: "error", text: "Enter your current password." });
    }
    const pwErr = validatePassword(pwForm.newPassword);
    if (pwErr) return setPwNotice({ tone: "error", text: pwErr });
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return setPwNotice({ tone: "error", text: "New passwords do not match." });
    }

    setPwSaving(true);
    try {
      await memberService.changePassword(user.id, {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPwNotice({ tone: "success", text: "Password updated successfully." });
    } catch (err) {
      setPwNotice({ tone: "error", text: err.message || "Could not update password." });
    } finally {
      setPwSaving(false);
    }
  }

  const displayName = [form.firstName, form.lastName].filter(Boolean).join(" ") || user?.fullName || "Member";

  return (
    <MemberLayout
      sectionLabel="Account Settings"
      pageTitle="My Profile"
      subtitle="Manage your personal information, fitness targets, and account security."
      headerRight={
        !editing ? (
          <Button variant="primary" size="md" onClick={() => setEditing(true)}>
            Edit Profile
          </Button>
        ) : null
      }
    >
      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl border border-[#2b394c] bg-[#161f2d]" />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Personal Information Form */}
          <Card delay={40} className="lg:col-span-7">
            <CardHeader
              title="Personal Information"
              subtitle="Contact details and training baseline"
              right={
                <Avatar name={displayName} size="md" />
              }
            />

            {profileNotice && (
              <Notice tone={profileNotice.tone} className="mb-4">
                {profileNotice.text}
              </Notice>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  label="First name"
                  value={form.firstName}
                  readOnly={!editing}
                  onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                />
                <TextField
                  label="Last name"
                  value={form.lastName}
                  readOnly={!editing}
                  onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <TextField
                  label="Email address"
                  type="email"
                  value={form.email}
                  readOnly
                />
                <TextField
                  label="Phone number"
                  value={form.phone}
                  readOnly={!editing}
                  placeholder="+63 9XX XXX XXXX"
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>

              <SelectField
                label="Primary goal"
                value={form.goal}
                onChange={(e) => setForm((f) => ({ ...f, goal: e.target.value }))}
                options={GOAL_OPTIONS}
                className={!editing ? "pointer-events-none opacity-80" : ""}
              />

              <div className="grid gap-3 sm:grid-cols-3">
                <TextField
                  label="Current weight"
                  type="number"
                  unit="kg"
                  value={form.weight}
                  readOnly={!editing}
                  onChange={(e) => setForm((f) => ({ ...f, weight: e.target.value }))}
                />
                <TextField
                  label="Height"
                  type="number"
                  unit="m"
                  inputProps={{ step: "0.01" }}
                  value={form.height}
                  readOnly={!editing}
                  onChange={(e) => setForm((f) => ({ ...f, height: e.target.value }))}
                />
                <TextField
                  label="Target weight"
                  type="number"
                  unit="kg"
                  value={form.targetWeight}
                  readOnly={!editing}
                  onChange={(e) => setForm((f) => ({ ...f, targetWeight: e.target.value }))}
                />
              </div>

              {editing && (
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button type="submit" variant="primary" size="md" loading={saving}>
                    Save Changes
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    onClick={() => {
                      if (savedSnapshot) setForm(savedSnapshot);
                      setEditing(false);
                      setProfileNotice(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </form>
          </Card>

          {/* Security Card */}
          <Card delay={90} className="lg:col-span-5">
            <CardHeader
              title="Security & Password"
              subtitle="Update your FitTrack sign-in password"
            />

            {pwNotice && (
              <Notice tone={pwNotice.tone} className="mb-4">
                {pwNotice.text}
              </Notice>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <TextField
                label="Current password"
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
              />
              <TextField
                label="New password"
                type="password"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
              />
              <TextField
                label="Confirm new password"
                type="password"
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              />
              <Button type="submit" variant="secondary" size="md" fullWidth loading={pwSaving}>
                Update Password
              </Button>
            </form>
          </Card>
        </div>
      )}
    </MemberLayout>
  );
}
