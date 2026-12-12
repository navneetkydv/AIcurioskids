import { NextResponse } from "next/server";
import { leadSchema } from "@/lib/validations";
import { getServiceSupabase } from "@/lib/supabase";

const resources = {
  "course-brochure": {
    message: "Course brochure download request",
    source: "brochure",
    downloadUrl: "/brochure.pdf",
  },
  "book-sample": {
    message: "AI book sample download request",
    source: "book-sample",
    downloadUrl: "/book-sample.pdf",
  },
  "demo-class": {
    message: "Free demo class request (popup). Continues on WhatsApp.",
    source: "demo_popup",
    downloadUrl: null,
  },
};

export async function POST(req) {
  try {
    const body = await req.json();

    // Honeypot spam protection (checked first so bots get no validation feedback)
    if (body?.website) {
      return NextResponse.json({ ok: true });
    }

    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, email, phone, resourceType, utm_source, utm_medium, utm_campaign } =
      parsed.data;

    const resource = Object.hasOwn(resources, resourceType)
      ? resources[resourceType]
      : null;
    if (!resource) {
      return NextResponse.json({ error: "Unknown request type" }, { status: 400 });
    }

    const supabase = getServiceSupabase();

    const { error } = await supabase.from("leads").insert({
      name,
      email,
      phone: phone.startsWith("+") ? phone : `+91${phone.replace(/^0/, "")}`,
      message: resource.message,
      source: resource.source,
      utm_source: utm_source || null,
      utm_medium: utm_medium || null,
      utm_campaign: utm_campaign || null,
    });

    if (error) {
      console.error("Lead insert error:", {
        message: error.message,
        code: error.code,
        details: error.details,
      });
      return NextResponse.json({ error: "Could not save" }, { status: 500 });
    }

    return NextResponse.json({ ok: true, downloadUrl: resource.downloadUrl });
  } catch (e) {
    console.error("Leads route error:", e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}