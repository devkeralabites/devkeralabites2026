"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { AdminSettingRecord } from "@/lib/admin-db";
import { SettingsSkeleton } from "./skeletons";
import type { NotifyFn } from "./types";
import {
  AdminButton,
  AdminCard,
  AdminEmptyState,
  AdminField,
  AdminInput,
  AdminSelect,
} from "./ui";

function isBooleanSetting(item: AdminSettingRecord, currentVal: string): boolean {
  const normalized = currentVal.trim().toLowerCase();
  if (normalized === "true" || normalized === "false") return true;
  return (
    item.settingGroup === "payments" ||
    item.settingKey.startsWith("enable_") ||
    item.settingKey.endsWith("_enabled")
  );
}

type SettingsSectionProps = {
  settings: AdminSettingRecord[];
  loading: boolean;
  onChange: (next: AdminSettingRecord[]) => void;
  notify: NotifyFn;
};

export function SettingsSection({
  settings,
  loading,
  onChange,
  notify,
}: SettingsSectionProps) {
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const values = useMemo(() => {
    const map: Record<string, string> = {};
    for (const item of settings) {
      map[item.settingKey] =
        draftValues[item.settingKey] ?? item.settingValue;
    }
    return map;
  }, [settings, draftValues]);

  const grouped = useMemo(() => {
    const groups: Record<string, AdminSettingRecord[]> = {};
    for (const s of settings) {
      if (!groups[s.settingGroup]) groups[s.settingGroup] = [];
      groups[s.settingGroup].push(s);
    }
    return groups;
  }, [settings]);

  const handleSaveAll = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const entries = settings.map((s) => ({
        settingKey: s.settingKey,
        settingValue: values[s.settingKey] ?? s.settingValue,
        settingGroup: s.settingGroup,
        label: s.label,
      }));
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
      });
      const data = (await res.json()) as {
        settings?: AdminSettingRecord[];
        error?: string;
      };
      if (!res.ok || !data.settings) {
        notify("error", data.error || "Could not save settings.");
      } else {
        setDraftValues({});
        onChange(data.settings);
        notify("success", "Settings saved to MySQL.");
      }
    } catch {
      notify("error", "Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <SettingsSkeleton />;
  }

  return (
    <div className="space-y-6">
      {settings.length === 0 ? (
        <AdminEmptyState message="No settings found in site_settings table." />
      ) : (
        <form onSubmit={handleSaveAll} className="space-y-6">
          {Object.entries(grouped).map(([group, list]) => (
            <AdminCard key={group}>
              <h3 className="mb-4 text-sm font-semibold capitalize text-ink">
                {group} Settings
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {list.map((item) => {
                  const val = values[item.settingKey] ?? "";
                  const isBool = isBooleanSetting(item, val);
                  return (
                    <AdminField key={item.settingKey} label={item.label}>
                      {isBool ? (
                        <AdminSelect
                          value={
                            val.trim().toLowerCase() === "false"
                              ? "false"
                              : "true"
                          }
                          onChange={(e) =>
                            setDraftValues((prev) => ({
                              ...prev,
                              [item.settingKey]: e.target.value,
                            }))
                          }
                        >
                          <option value="true">Enabled</option>
                          <option value="false">Disabled</option>
                        </AdminSelect>
                      ) : (
                        <AdminInput
                          value={val}
                          onChange={(e) =>
                            setDraftValues((prev) => ({
                              ...prev,
                              [item.settingKey]: e.target.value,
                            }))
                          }
                        />
                      )}
                    </AdminField>
                  );
                })}
              </div>
            </AdminCard>
          ))}

          <div className="flex justify-end">
            <AdminButton type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving Settings..." : "Save All Settings"}
            </AdminButton>
          </div>
        </form>
      )}
    </div>
  );
}
