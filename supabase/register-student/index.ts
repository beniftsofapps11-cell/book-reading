import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

declare const Deno: {
  serve: (handler: (req: Request) => Response | Promise<Response>) => unknown;
  env: { get: (name: string) => string | undefined };
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { full_name, grade, school } = await req.json();

    if (
      typeof full_name !== "string" ||
      typeof grade !== "string" ||
      typeof school !== "string" ||
      full_name.trim().length < 2 ||
      full_name.trim().length > 120 ||
      school.trim().length < 2 ||
      school.trim().length > 160 ||
      !["First Intermediate", "Second Intermediate", "Third Intermediate"].includes(grade)
    ) {
      return new Response(JSON.stringify({ error: "Invalid registration details" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabase = createClient(supabaseUrl, serviceKey);

    const { data, error } = await supabase
      .from("student_registrations")
      .insert({
        full_name: full_name.trim(),
        grade,
        school: school.trim(),
      })
      .select("id")
      .single();

    if (error) throw error;

    let emailSent = false;
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const notifyEmail = Deno.env.get("NOTIFY_EMAIL");
    const fromEmail = Deno.env.get("FROM_EMAIL");

    if (resendKey && notifyEmail && fromEmail) {
      const emailResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [notifyEmail],
          subject: "New student registration",
          text: `Name: ${full_name}\nGrade: ${grade}\nSchool: ${school}`,
        }),
      });

      emailSent = emailResponse.ok;
    }

    return new Response(
      JSON.stringify({ success: true, id: data.id, emailSent }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Registration failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
