import Link from "next/link";
import Image from "next/image";

const categoryTone = {
  Skincare: "bg-sky-50 text-sky-800",
  Makeup: "bg-violet-50 text-violet-800",
  Fragrance: "bg-amber-50 text-amber-900",
  Haircare: "bg-emerald-50 text-emerald-900",
};

function badgeClass(label) {
  return categoryTone[label] ?? "bg-indigo-50 text-indigo-800";
}

function StarRow({ rating }) {
  if (rating == null) return <p className="text-sm text-gray-300">☆☆☆☆☆ —</p>;
  const full = Math.floor(rating);
  const empty = 5 - full;
  return (
    <p className="flex items-center gap-0.5 text-amber-400 text-sm">
      {"★".repeat(full)}{"☆".repeat(empty)}
      <span className="ml-1 text-xs tabular-nums text-gray-500">{rating}</span>
    </p>
  );
}

const btnClass =
  "mt-2 block w-full rounded-xl border border-gray-900 bg-gray-900 py-2.5 text-center text-sm font-medium text-white transition hover:bg-gray-800";

export default function ShopCardComponent({ product, categoryName }) {
  const { productId, name, productName, price, imageUrl, star, description } = product;
  const displayName = name ?? productName;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={displayName}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-gray-100 text-gray-300 text-3xl">◇</div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-semibold leading-snug text-gray-900">{displayName}</h3>
          {description && (
            <p className="mt-1 min-h-10 line-clamp-2 text-sm leading-5 text-gray-500">{description}</p>
          )}
        </div>
        <StarRow rating={star ?? undefined} />
        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-2">
          <p className="text-xl font-semibold tabular-nums text-gray-900">${price}</p>
          {categoryName && (
            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${badgeClass(categoryName)}`}>
              {categoryName}
            </span>
          )}
        </div>
        <Link href={`/products/${productId}`} className={btnClass}>
          View Product
        </Link>
      </div>
    </article>
  );
}
