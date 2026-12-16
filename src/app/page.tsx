import { RESERVATION_URL } from "@/lib/links";
import fs from "fs";
import path from "path";
import Image from "next/image";
import Header from "@/app/header";
import SelectDialog from "@/app/select-dialog";
import ImageGallery from "@/app/image-gallery";
import InstagramCta from "@/app/instagram-cta";
import IntroSection from "@/app/intro-section";
import ServicesSection from "@/app/services-section";
import WeeklyMenu from "@/app/weekly-menu";

const galleryDir = path.join(process.cwd(), "public/images/gallery");
const galleryImages = fs.existsSync(galleryDir)
  ? fs
      .readdirSync(galleryDir)
      .filter((file) => /\.(jpg|jpeg|png|webp)$/i.test(file))
      .sort()
      .map((file) => `/images/gallery/${file}`)
  : [];

const restaurant = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "@id": "https://le-panier.net/#restaurant",
  name: "le panier （ル パニエ）",
  url: "https://le-panier.net/",
  image: "https://le-panier.net/images/mv.jpg",
  address: {
    "@type": "PostalAddress",
    addressCountry: "JP",
    addressRegion: "兵庫県",
    addressLocality: "西宮市",
    streetAddress: "千歳町6番16号",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Thursday", "Sunday"],
      opens: "11:00",
      closes: "21:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Friday", "Saturday"],
      opens: "11:00",
      closes: "00:00",
    },
  ],
  acceptsReservations: RESERVATION_URL,
  hasMenu: "https://le-panier.net/#weekly-menu",
  sameAs: "https://www.instagram.com/le_panier_benaton/",
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurant).replace(/</g, "\\u003c") }}
      />
      <SelectDialog />
      <Header isTopPage />
      <main>
        <div className="relative w-full aspect-video max-h-[800px] overflow-hidden bg-black/15">
          <Image
            className="object-cover"
            src="/images/mv.jpg"
            alt="le panier の外観写真"
            fill
            sizes="100vw"
            priority
          />
        </div>

        <IntroSection />

        <WeeklyMenu />

        <ServicesSection />

        <ImageGallery images={galleryImages} />

        <InstagramCta />

        <div id="access" className="grid md:grid-cols-2">
          <div className="h-72 md:h-auto md:min-h-96">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3278.5688371055335!2d135.3279881127118!3d34.74126097279224!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6000f3a2c059a473%3A0x9e92f9a9e8539a22!2zbGUgcGFuaWVyICjjg6sg44OR44OL44KoKSDlpJnlt53lupc!5e0!3m2!1sja!2sjp!4v1772196418618!5m2!1sja!2sjp"
              className="w-full h-full border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
          <div className="p-5 md:p-12 text-gray-800 dark:text-gray-200">
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">店舗名</dt>
                <dd className="mt-1">{restaurant.name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">住所</dt>
                <dd className="mt-1">
                  {restaurant.address.addressRegion}
                  {restaurant.address.addressLocality}
                  {restaurant.address.streetAddress}（
                  <a
                    href="https://maps.app.goo.gl/qibejWXogWvvwiks8"
                    target="_blank"
                    className="underline text-blue-500 dark:text-[#9eb4d8]"
                  >
                    Google Map
                  </a>
                  ）
                  <br />
                  JRさくら夙川駅・阪急夙川駅から徒歩5分
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">電話番号</dt>
                <dd className="mt-1">
                  <a href="tel:0798-37-2656" className="underline text-blue-500 dark:text-[#9eb4d8]">
                    0798-37-2656
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">営業時間</dt>
                <dd className="mt-1">
                  月・火・木・日 11:00〜21:00
                  <br />
                  金・土 11:00〜24:00
                  <br />
                  水曜定休
                  <br />
                  モーニング 8:00〜11:00（不定期）
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">定休日</dt>
                <dd className="mt-1">水曜日</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">駐車場</dt>
                <dd className="mt-1">
                  駐車場はございませんが、近くにコインパーキングがございます（
                  <a
                    href="https://times-info.net/P28-hyogo/C204/park-detail-BUK0025568/"
                    target="_blank"
                    className="underline text-blue-500 dark:text-[#9eb4d8]"
                  >
                    タイムズ西宮千歳町
                  </a>
                  ）
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Instagram</dt>
                <dd className="mt-1">
                  <a
                    href={restaurant.sameAs}
                    target="_blank"
                    className="text-blue-500 underline dark:text-[#9eb4d8]"
                  >
                    @le_panier_benaton
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  お席のご予約
                </dt>
                <dd className="mt-1">
                  <a href={RESERVATION_URL} className="text-blue-500 underline dark:text-[#9eb4d8]">
                    オンライン予約
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">お問合せ</dt>
                <dd className="mt-1">
                  <a
                    href="https://lin.ee/u2sxjON"
                    target="_blank"
                    className="text-blue-500 underline dark:text-[#9eb4d8]"
                  >
                    LINE公式アカウント
                  </a>{" "}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </main>
    </>
  );
}

