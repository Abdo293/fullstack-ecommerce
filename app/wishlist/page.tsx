"use client";

import Image from "next/image";
import Link from "next/link";
import { X, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Products } from "@/types/Products";
import { useShopStore } from "@/store/useShopStore";
import { PagesHeader } from "@/components/PagesHeader";
import { useTranslations, useLocale } from "next-intl";

const DEFAULT_CLOUD = "demo";
const DEFAULT_CURRENCY = "EGP";

/* ----------------------- helpers ----------------------- */
function pickByLocale<T extends string | undefined>(
  ar: T,
  en: T,
  locale: string
) {
  return locale.startsWith("ar") ? ar ?? en : en ?? ar;
}

function isArabicText(s?: string) {
  return !!s && /[\u0600-\u06FF]/.test(s);
}

function titleOf(p: Products, locale: string) {
  const anyP = p as any;
  return pickByLocale<any>(anyP?.name_ar, anyP?.name_en, locale) || "بدون اسم";
}

function typeLabelOf(p: Products, locale: string) {
  const anyP = p as any;
  // دعم أشكال مختلفة: productType_ar / productType_en / productType واحد فقط
  const fromSingle =
    anyP?.productType &&
    (isArabicText(anyP.productType)
      ? { ar: anyP.productType, en: undefined }
      : { ar: undefined, en: anyP.productType });

  const ar = anyP?.productType_ar ?? fromSingle?.ar;
  const en = anyP?.productType_en ?? fromSingle?.en;

  return pickByLocale<any>(ar, en, locale) || "";
}

function imageOf(p: Products) {
  const anyP = p as any;
  if (anyP?.img) return anyP.img as string;
  if (anyP?.public_id) {
    return `https://res.cloudinary.com/${DEFAULT_CLOUD}/image/upload/f_auto,q_auto/${anyP.public_id}`;
  }
  return "/placeholder.svg";
}

function priceOf(p: Products) {
  const anyP = p as any;
  return typeof anyP?.price === "number" ? anyP.price : undefined;
}

function formatCurrency(
  n?: number,
  currency = DEFAULT_CURRENCY,
  locale?: string
) {
  if (typeof n !== "number") return "";
  try {
    return new Intl.NumberFormat(locale || undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(n);
  } catch {
    return `${n.toFixed(2)} ${currency}`;
  }
}

/* ----------------------- page ----------------------- */
export default function WishlistPage() {
  const locale = useLocale();
  const t = useTranslations("wishlist");

  const wishlist = useShopStore((s) => s.wishlist);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const addToCart = useShopStore((s) => s.addToCart);
  const openCart = useShopStore((s) => s.openCart);

  if (!wishlist.length) {
    return (
      <section className="">
        <div className="bg-[#f0f0f0]">
          <div className="container mx-auto max-md:px-3">
            <PagesHeader routes="wishlist" title={t("title")} />
          </div>
        </div>
        <div className="container mx-auto my-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("title")}
          </h1>
          <p className="text-sm text-muted-foreground mt-2">{t("empty")}</p>
          <div className="mt-6">
            <Link href="/shop">
              <Button>{t("continue")}</Button>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section>
      <div className="bg-[#f0f0f0]">
        <div className="container mx-auto max-md:px-3">
          <PagesHeader routes="wishlist" title={t("title")} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 container mx-auto my-8">
        {wishlist.map((p) => {
          const img = imageOf(p);
          const title = titleOf(p, locale);
          const typeLabel = typeLabelOf(p, locale);
          const priceNum = priceOf(p);

          return (
            <Card
              key={p.id}
              className="relative overflow-hidden rounded-2xl border-blue-200/60 shadow-sm hover:shadow-md transition-all"
            >
              {/* remove from wishlist */}
              <Button
                size="icon"
                variant="ghost"
                className="absolute right-2 top-2 h-8 w-8 rounded-full border border-blue-200 hover:bg-blue-50"
                onClick={() => toggleWishlist(p)}
                aria-label="Remove from wishlist"
              >
                <X className="h-4 w-4 text-blue-600" />
              </Button>

              <CardContent className="p-4">
                {/* image */}
                <div className="relative mb-4 aspect-square w-full overflow-hidden rounded-xl">
                  <Image
                    src={img}
                    alt={title}
                    fill
                    className="object-contain p-4"
                    sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 25vw"
                  />
                </div>

                {/* type label */}
                {typeLabel ? (
                  <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    {typeLabel}
                  </div>
                ) : (
                  <div className="h-[13px]" />
                )}

                {/* title */}
                <h3 className="mt-1 line-clamp-2 text-2xl font-semibold">
                  {title}
                </h3>

                {/* price */}
                {typeof priceNum === "number" && (
                  <div className="mt-2 text-lg text-blue-600 font-semibold">
                    {formatCurrency(priceNum, DEFAULT_CURRENCY, locale)}
                  </div>
                )}

                {/* add to cart */}
                <Button
                  variant="ghost"
                  className="mt-4 w-full rounded-full border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
                  onClick={() => {
                    addToCart(p);
                    openCart();
                  }}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  {t("addToCart")}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
