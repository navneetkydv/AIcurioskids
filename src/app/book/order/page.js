import BookOrderForm from "@/components/BookOrderForm";
import { Truck, PackageCheck, ShieldCheck, MapPin } from "lucide-react";
import {
  BOOK_TITLE,
  BOOK_MRP_INR,
  BOOK_PRICE_INR,
  BOOK_SAVE_PERCENT,
} from "@/lib/book";

export const metadata = {
  title: "Order the Book",
  description:
    "Order the “AI for Students” workbook and get it delivered to your home.",
};

export default function BookOrderPage() {
  return (
    <>
      

      <section className="py-8 md:py-12">
        <div className="mx-auto w-full max-w-2xl px-4">
          <BookOrderForm />
        </div>
      </section>
    </>
  );
}
