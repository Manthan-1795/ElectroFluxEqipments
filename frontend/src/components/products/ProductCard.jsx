import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Cog } from "lucide-react";
import Button from "../common/Button";
import { useModal } from "../../context/ModalContext";
import { getCloudinaryImageUrl } from "../../services/cloudinaryUpload";

export default function ProductCard({
  name,
  category,
  description,
  imageUrl,
  to = "/equipments",
}) {
  const [imgError, setImgError] = useState(false);
  const { openEnquiryModal } = useModal();

  return (
    <article className="group bg-white rounded-xl border border-slate-200 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 ease-out flex flex-col overflow-hidden">
      <div className="relative h-52 bg-white overflow-hidden border-b border-slate-100 flex items-center justify-center p-3">
        {imageUrl && !imgError ? (
          <img
            src={getCloudinaryImageUrl(imageUrl, 800)}
            alt={name}
            onError={() => setImgError(true)}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#697586]">
            <Cog className="w-10 h-10 text-[#174A78]/50" />
            <span className="mt-2 text-xs font-medium">
              Industrial Equipment
            </span>
          </div>
        )}
        {category && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#101D35]/90 text-white text-[11px] font-semibold tracking-wide">
            {category}
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold text-[#101D35] group-hover:text-[#174A78] transition-colors">
          {name}
        </h3>
        <p className="mt-2 text-sm text-[#697586] line-clamp-3 flex-1 leading-relaxed">
          {description}
        </p>

        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <Link
            to={to}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174A78] hover:text-[#101D35] transition-colors"
          >
            <span>View Specs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Button
            variant="accent"
            size="sm"
            onClick={() =>
              openEnquiryModal({
                mode: "quote",
                productName: name,
                categoryName: category,
              })
            }
          >
            Enquire
          </Button>
        </div>
      </div>
    </article>
  );
}
