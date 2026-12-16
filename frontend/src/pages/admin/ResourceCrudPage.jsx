import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Upload,
  Loader2,
  X,
  Check,
} from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { uploadAdminMedia } from "../../api/adminApi";
import { getCloudinaryImageUrl } from "../../services/cloudinaryUpload";

/**
 * Reusable schema-driven CRUD page for admin content resources:
 * Categories, Industries, Services, Clients, Testimonials, Blogs, Careers, Brochures, Gallery, FAQs.
 */
export default function ResourceCrudPage({
  title,
  subtitle,
  singularLabel = "Item",
  fetchList,
  createItem,
  updateItem,
  deleteItem,
  columns = [],
  fields = [],
  initialValues = {},
  allowCreate = true,
  allowEdit = true,
  allowDelete = true,
}) {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(initialValues);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [uploadingField, setUploadingField] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchList();
      const data = res?.data ?? res?.items ?? res ?? [];
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(
        err?.response?.data?.message || `Failed to load ${title.toLowerCase()}`,
        "error",
      );
    } finally {
      setLoading(false);
    }
  }, [fetchList, title, showToast]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const openCreateModal = () => {
    setFormError("");
    setEditingItem(null);
    const defaults = {};
    fields.forEach((f) => {
      if (f.defaultValue !== undefined) defaults[f.name] = f.defaultValue;
      else if (f.type === "checkbox") defaults[f.name] = true;
      else if (f.type === "number") defaults[f.name] = 0;
      else defaults[f.name] = "";
    });
    setFormData({ ...defaults, ...initialValues });
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setFormError("");
    setEditingItem(item);
    const populated = {};
    fields.forEach((f) => {
      const val = item[f.name];
      if (f.type === "json" && Array.isArray(val)) {
        populated[f.name] = val.join("\n");
      } else if (f.type === "checkbox") {
        populated[f.name] = Boolean(val);
      } else {
        populated[f.name] = val ?? "";
      }
    });
    setFormData(populated);
    setModalOpen(true);
  };

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (fieldName, file) => {
    if (!file) return;
    setUploadingField(fieldName);
    try {
      const res = await uploadAdminMedia(
        file,
        title.toLowerCase().replace(/\s+/g, "-"),
      );
      const url = res?.data?.url || res?.url;
      if (url) {
        handleFieldChange(fieldName, url);
        showToast("File uploaded successfully", "success");
      } else {
        showToast("Upload succeeded but no URL returned", "warning");
      }
    } catch (err) {
      showToast(
        err?.message || err?.response?.data?.message || "File upload failed",
        "error",
      );
    } finally {
      setUploadingField(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      const payload = { ...formData };
      for (const f of fields) {
        if (f.type === "json" && typeof payload[f.name] === "string") {
          payload[f.name] = payload[f.name]
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);
        }
        if (
          f.type === "number" &&
          payload[f.name] !== "" &&
          payload[f.name] !== null
        ) {
          const num = Number(payload[f.name]);
          const minVal = f.min ?? 0;
          if (Number.isNaN(num) || num < minVal) {
            const errMsg = `${f.label} must be ${minVal} or greater.`;
            setFormError(errMsg);
            showToast(errMsg, "error");
            return;
          }
          payload[f.name] = num;
        }
      }
      setSaving(true);

      if (editingItem && updateItem) {
        await updateItem(editingItem.id, payload);
        showToast(`${singularLabel} updated successfully`, "success");
      } else if (createItem) {
        await createItem(payload);
        showToast(`${singularLabel} created successfully`, "success");
      }
      setModalOpen(false);
      await loadItems();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        `Failed to save ${singularLabel.toLowerCase()}`;
      setFormError(msg);
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!deleteItem) return;
    if (
      !window.confirm(
        `Are you sure you want to delete this ${singularLabel.toLowerCase()}?`,
      )
    )
      return;
    setDeletingId(id);
    try {
      await deleteItem(id);
      showToast(`${singularLabel} deleted`, "success");
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      showToast(
        err?.response?.data?.message ||
          `Failed to delete ${singularLabel.toLowerCase()}`,
        "error",
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredItems = items.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return Object.values(item).some((v) =>
      typeof v === "string" || typeof v === "number"
        ? String(v).toLowerCase().includes(q)
        : false,
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#101D35]">{title}</h1>
          {subtitle && (
            <p className="mt-1 text-sm text-[#697586]">{subtitle}</p>
          )}
        </div>
        {allowCreate && createItem && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-lg bg-[#101D35] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#174A78]"
          >
            <Plus className="h-4 w-4" />
            Add {singularLabel}
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}...`}
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
          />
        </div>
        <span className="text-xs font-medium text-[#697586]">
          {filteredItems.length}{" "}
          {filteredItems.length === 1 ? "record" : "records"}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-[#697586]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#174A78]" />
            Loading {title.toLowerCase()}...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#697586]">
            No {title.toLowerCase()} found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-[#F4F6F9] text-xs font-semibold uppercase tracking-wider text-[#697586]">
                <tr>
                  {columns.map((col) => (
                    <th key={col.key} className="px-4 py-3.5">
                      {col.label}
                    </th>
                  ))}
                  {(allowEdit || allowDelete) && (
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="transition hover:bg-slate-50">
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3.5 text-[#1C2635]">
                        {col.render ? col.render(item) : (item[col.key] ?? "—")}
                      </td>
                    ))}
                    {(allowEdit || allowDelete) && (
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {allowEdit && updateItem && (
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-[#174A78] hover:text-[#174A78]"
                              title={`Edit ${singularLabel}`}
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}
                          {allowDelete && deleteItem && (
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              disabled={deletingId === item.id}
                              className="rounded-lg border border-slate-200 p-1.5 text-red-600 transition hover:border-red-300 hover:bg-red-50 disabled:opacity-50"
                              title={`Delete ${singularLabel}`}
                            >
                              {deletingId === item.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 className="text-lg font-bold text-[#101D35]">
                {editingItem ? `Edit ${singularLabel}` : `Add ${singularLabel}`}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {formError}
                </div>
              )}
              {fields.map((field) => (
                <div key={field.name}>
                  {field.type === "checkbox" ? (
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#1C2635]">
                      <input
                        type="checkbox"
                        checked={Boolean(formData[field.name])}
                        onChange={(e) =>
                          handleFieldChange(field.name, e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-[#174A78] focus:ring-[#174A78]"
                      />
                      {field.label}
                    </label>
                  ) : (
                    <>
                      <label className="mb-1.5 block text-sm font-medium text-[#1C2635]">
                        {field.label}
                        {field.required && (
                          <span className="ml-1 text-red-500">*</span>
                        )}
                      </label>

                      {field.type === "textarea" || field.type === "json" ? (
                        <textarea
                          rows={field.rows || 3}
                          required={field.required}
                          value={formData[field.name] ?? ""}
                          onChange={(e) =>
                            handleFieldChange(field.name, e.target.value)
                          }
                          placeholder={field.placeholder || ""}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
                        />
                      ) : field.type === "select" ? (
                        <select
                          required={field.required}
                          value={formData[field.name] ?? ""}
                          onChange={(e) =>
                            handleFieldChange(field.name, e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
                        >
                          <option value="">Select {field.label}</option>
                          {(field.options || []).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : field.type === "upload" ? (
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              required={field.required}
                              value={formData[field.name] ?? ""}
                              onChange={(e) =>
                                handleFieldChange(field.name, e.target.value)
                              }
                              placeholder={
                                field.placeholder ||
                                "https://... or upload below"
                              }
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
                            />
                            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#101D35] hover:bg-slate-100">
                              {uploadingField === field.name ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Upload className="h-4 w-4" />
                              )}
                              Upload
                              <input
                                type="file"
                                accept={field.accept || "image/*,.pdf"}
                                className="hidden"
                                onChange={(e) =>
                                  handleFileUpload(
                                    field.name,
                                    e.target.files?.[0],
                                  )
                                }
                              />
                            </label>
                          </div>
                          {field.accept?.startsWith("image/") &&
                          formData[field.name] ? (
                            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                              <img
                                src={getCloudinaryImageUrl(
                                  formData[field.name],
                                  600,
                                )}
                                alt="Upload preview"
                                className="h-40 w-full object-contain"
                              />
                            </div>
                          ) : null}
                        </div>
                      ) : (
                        <input
                          type={field.type || "text"}
                          required={field.required}
                          min={
                            field.min ??
                            (field.type === "number" ? 0 : undefined)
                          }
                          step={
                            field.step ??
                            (field.type === "number" ? 1 : undefined)
                          }
                          value={formData[field.name] ?? ""}
                          onChange={(e) =>
                            handleFieldChange(field.name, e.target.value)
                          }
                          placeholder={field.placeholder || ""}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
                        />
                      )}
                      {field.helpText && (
                        <p className="mt-1 text-xs text-[#697586]">
                          {field.helpText}
                        </p>
                      )}
                    </>
                  )}
                </div>
              ))}

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#101D35] px-5 py-2 text-sm font-semibold text-white hover:bg-[#174A78] disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  {editingItem ? "Save Changes" : `Create ${singularLabel}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
