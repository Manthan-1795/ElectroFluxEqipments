import { useEffect, useState } from "react";
import { Edit, Eye, EyeOff, Plus, Trash2, Upload } from "lucide-react";
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminCategories,
  fetchAdminIndustries,
  fetchAdminProducts,
  updateAdminProduct,
  uploadAdminMedia,
} from "../../api/adminApi";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import LoadingState from "../../components/common/LoadingState";
import { useToast } from "../../context/ToastContext";
import { getCloudinaryImageUrl } from "../../services/cloudinaryUpload";

const EMPTY_FORM = {
  name: "",
  slug: "",
  category_id: "",
  short_description: "",
  introduction: "",
  working_principle: "",
  featuresText: "",
  applicationsText: "",
  configurationsText: "",
  primary_image_url: "",
  brochure_pdf_url: "",
  youtube_demo_url: "",
  is_featured: false,
  is_active: true,
  industry_ids: [],
  specsJsonText: "[]",
};

export default function ProductsManagerPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState(null);
  const { showToast } = useToast();

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, cRes, iRes] = await Promise.all([
        fetchAdminProducts(),
        fetchAdminCategories(),
        fetchAdminIndustries(),
      ]);
      setProducts(pRes.data || []);
      setCategories(cRes.data || []);
      setIndustries(iRes.data || []);
    } catch (err) {
      showToast({ type: "error", title: "Load Failed", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category_id: categories[0]?.id || "" });
    setModalOpen(true);
  };

  const openEdit = (prod) => {
    setEditingId(prod.id);
    setForm({
      name: prod.name || "",
      slug: prod.slug || "",
      category_id: prod.category_id || "",
      short_description: prod.short_description || "",
      introduction: prod.introduction || "",
      working_principle: prod.working_principle || "",
      featuresText: (prod.features_json || []).join("\n"),
      applicationsText: (prod.applications_json || []).join("\n"),
      configurationsText: (prod.configurations_json || []).join("\n"),
      primary_image_url: prod.primary_image_url || "",
      brochure_pdf_url: prod.brochure_pdf_url || "",
      youtube_demo_url: prod.youtube_demo_url || "",
      is_featured: Boolean(prod.is_featured),
      is_active: Boolean(prod.is_active),
      industry_ids: (prod.industries || []).map((i) => i.id),
      specsJsonText: JSON.stringify(
        (prod.specifications || []).map((s) => ({
          series_group: s.series_group || null,
          model_name: s.model_name,
          spec_attributes_json: s.spec_attributes_json,
        })),
        null,
        2,
      ),
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e, fieldName, folder) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(fieldName);
    try {
      const res = await uploadAdminMedia(file, folder);
      setForm((prev) => ({ ...prev, [fieldName]: res.data.url }));
      showToast({
        type: "success",
        title: "File Uploaded",
        message: "Cloudinary URL attached.",
      });
    } catch (err) {
      showToast({
        type: "error",
        title: "Upload Failed",
        message: err.message,
      });
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const toggleIndustry = (id) => {
    setForm((prev) => ({
      ...prev,
      industry_ids: prev.industry_ids.includes(id)
        ? prev.industry_ids.filter((x) => x !== id)
        : [...prev.industry_ids, id],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cat = categories.find(
        (c) => Number(c.id) === Number(form.category_id),
      );
      const slugVal =
        form.slug.trim() ||
        form.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      let specs = [];
      try {
        specs = JSON.parse(form.specsJsonText || "[]");
      } catch {
        throw new Error("Technical Specifications JSON is invalid.");
      }

      const payload = {
        name: form.name.trim(),
        slug: slugVal,
        category_id: Number(form.category_id),
        route_path: `/products/${cat?.slug || "equipment"}/${slugVal}`,
        short_description: form.short_description,
        introduction: form.introduction,
        working_principle: form.working_principle,
        features_json: form.featuresText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        applications_json: form.applicationsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        configurations_json: form.configurationsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        primary_image_url: form.primary_image_url || null,
        brochure_pdf_url: form.brochure_pdf_url || null,
        youtube_demo_url: form.youtube_demo_url || null,
        is_featured: form.is_featured,
        is_active: form.is_active,
        industry_ids: form.industry_ids,
        specifications: specs,
        ...(form.primary_image_url
          ? {
              images: [
                {
                  image_url: form.primary_image_url,
                  alt_text: form.name,
                  is_primary: true,
                },
              ],
            }
          : {}),
        ...(form.brochure_pdf_url
          ? {
              brochure: {
                title: `${form.name} Brochure`,
                file_url: form.brochure_pdf_url,
              },
            }
          : {}),
      };

      if (editingId) {
        await updateAdminProduct(editingId, payload);
        showToast({
          type: "success",
          title: "Product Updated",
          message: form.name,
        });
      } else {
        await createAdminProduct(payload);
        showToast({
          type: "success",
          title: "Product Created",
          message: form.name,
        });
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      showToast({ type: "error", title: "Save Failed", message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (prod) => {
    try {
      await updateAdminProduct(prod.id, { is_active: !prod.is_active });
      showToast({
        type: "info",
        title: prod.is_active ? "Product Unpublished" : "Product Published",
        message: prod.name,
      });
      loadAll();
    } catch (err) {
      showToast({
        type: "error",
        title: "Update Failed",
        message: err.message,
      });
    }
  };

  const handleDelete = async (prod) => {
    if (!window.confirm(`Delete "${prod.name}"?`)) return;
    try {
      await deleteAdminProduct(prod.id);
      showToast({
        type: "success",
        title: "Product Deleted",
        message: prod.name,
      });
      loadAll();
    } catch (err) {
      showToast({
        type: "error",
        title: "Delete Failed",
        message: err.message,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#101D35]">
            Product Management
          </h1>
          <p className="text-sm text-[#697586]">
            Manage all products, images, brochures, specifications, and industry
            connections.
          </p>
        </div>
        <Button variant="accent" leftIcon={Plus} onClick={openCreate}>
          Add Product
        </Button>
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F4F6F9] text-xs uppercase tracking-wider text-[#697586]">
              <tr>
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Specs</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-[#F4F6F9]/50">
                  <td className="py-3 px-4 font-semibold text-[#101D35]">
                    {p.name}
                  </td>
                  <td className="py-3 px-4 text-[#697586]">
                    {p.category?.name || "—"}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#697586]">
                    {p.specifications?.length || 0} models
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => togglePublish(p)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        p.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {p.is_active ? (
                        <Eye className="w-3.5 h-3.5" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5" />
                      )}
                      {p.is_active ? "Published" : "Unpublished"}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="p-1.5 rounded-lg text-[#174A78] hover:bg-slate-100"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? "Edit Product" : "Add New Product"}
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-industrial"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                Category *
              </label>
              <select
                required
                value={form.category_id}
                onChange={(e) =>
                  setForm({ ...form, category_id: e.target.value })
                }
                className="input-industrial"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                URL Slug
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-from-name"
                className="input-industrial"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                Primary Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.primary_image_url}
                  onChange={(e) =>
                    setForm({ ...form, primary_image_url: e.target.value })
                  }
                  className="input-industrial flex-1"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-[#F4F6F9] text-xs font-semibold cursor-pointer hover:bg-slate-200">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === "primary_image_url"
                    ? "Uploading..."
                    : "Upload"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    disabled={uploadingField !== null}
                    onChange={(e) =>
                      handleFileUpload(
                        e,
                        "primary_image_url",
                        "electroflux/products",
                      )
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {form.primary_image_url && (
            <div className="mt-2 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <img
                src={getCloudinaryImageUrl(form.primary_image_url, 600)}
                alt="Product upload preview"
                className="h-40 w-full object-contain"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                Brochure PDF URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.brochure_pdf_url}
                  onChange={(e) =>
                    setForm({ ...form, brochure_pdf_url: e.target.value })
                  }
                  className="input-industrial flex-1"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 bg-[#F4F6F9] text-xs font-semibold cursor-pointer hover:bg-slate-200">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingField === "brochure_pdf_url"
                    ? "Uploading..."
                    : "Upload PDF"}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    disabled={uploadingField !== null}
                    onChange={(e) =>
                      handleFileUpload(
                        e,
                        "brochure_pdf_url",
                        "electroflux/brochures",
                      )
                    }
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                YouTube Demo URL
              </label>
              <input
                type="text"
                value={form.youtube_demo_url}
                onChange={(e) =>
                  setForm({ ...form, youtube_demo_url: e.target.value })
                }
                className="input-industrial"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#101D35] mb-1">
              Short Description
            </label>
            <textarea
              rows={2}
              value={form.short_description}
              onChange={(e) =>
                setForm({ ...form, short_description: e.target.value })
              }
              className="input-industrial"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                Introduction
              </label>
              <textarea
                rows={3}
                value={form.introduction}
                onChange={(e) =>
                  setForm({ ...form, introduction: e.target.value })
                }
                className="input-industrial"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                Working Principle
              </label>
              <textarea
                rows={3}
                value={form.working_principle}
                onChange={(e) =>
                  setForm({ ...form, working_principle: e.target.value })
                }
                className="input-industrial"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                Features (one per line)
              </label>
              <textarea
                rows={4}
                value={form.featuresText}
                onChange={(e) =>
                  setForm({ ...form, featuresText: e.target.value })
                }
                className="input-industrial text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                Applications (one per line)
              </label>
              <textarea
                rows={4}
                value={form.applicationsText}
                onChange={(e) =>
                  setForm({ ...form, applicationsText: e.target.value })
                }
                className="input-industrial text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#101D35] mb-1">
                Configurations (one per line)
              </label>
              <textarea
                rows={4}
                value={form.configurationsText}
                onChange={(e) =>
                  setForm({ ...form, configurationsText: e.target.value })
                }
                className="input-industrial text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#101D35] mb-1.5">
              Connected Industries
            </label>
            <div className="flex flex-wrap gap-2">
              {industries.map((ind) => (
                <label
                  key={ind.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-[#F4F6F9] text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.industry_ids.includes(ind.id)}
                    onChange={() => toggleIndustry(ind.id)}
                  />
                  <span>{ind.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#101D35] mb-1">
              Verified Specifications (JSON Array)
            </label>
            <textarea
              rows={4}
              value={form.specsJsonText}
              onChange={(e) =>
                setForm({ ...form, specsJsonText: e.target.value })
              }
              className="input-industrial font-mono text-xs"
            />
          </div>

          <div className="flex items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
              />
              Published
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm({ ...form, is_featured: e.target.checked })
                }
              />
              Featured on Homepage
            </label>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="accent" loading={saving}>
              {editingId ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
