import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface SyncRequest {
  connectionId: string;
  rows: Record<string, unknown>[];
}

interface GoogleSheetsConnection {
  id: string;
  google_sheet_id: string;
  access_token: string;
  refresh_token: string;
  token_expiry: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { connectionId, rows } = await req.json() as SyncRequest;

    if (!connectionId || !rows || rows.length === 0) {
      return new Response(
        JSON.stringify({ error: "Missing connectionId or rows" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    const connectionResponse = await fetch(
      `${supabaseUrl}/rest/v1/google_sheets_connections?id=eq.${connectionId}`,
      {
        headers: {
          "apikey": supabaseKey || "",
          "Authorization": `Bearer ${supabaseKey}`,
        },
      }
    );

    if (!connectionResponse.ok) {
      return new Response(
        JSON.stringify({ error: "Failed to fetch connection" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const connections = await connectionResponse.json() as GoogleSheetsConnection[];
    if (connections.length === 0) {
      return new Response(
        JSON.stringify({ error: "Connection not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const connection = connections[0];
    let accessToken = connection.access_token;

    const now = new Date();
    const expiry = new Date(connection.token_expiry);

    if (now > expiry) {
      const refreshResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: Deno.env.get("GOOGLE_CLIENT_ID") || "",
          client_secret: Deno.env.get("GOOGLE_CLIENT_SECRET") || "",
          refresh_token: connection.refresh_token,
          grant_type: "refresh_token",
        }).toString(),
      });

      if (refreshResponse.ok) {
        const refreshData = await refreshResponse.json() as Record<string, unknown>;
        accessToken = refreshData.access_token as string;

        await fetch(
          `${supabaseUrl}/rest/v1/google_sheets_connections?id=eq.${connectionId}`,
          {
            method: "PATCH",
            headers: {
              "apikey": supabaseKey || "",
              "Authorization": `Bearer ${supabaseKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              access_token: accessToken,
              token_expiry: new Date(Date.now() + (refreshData.expires_in as number) * 1000).toISOString(),
            }),
          }
        );
      }
    }

    const headers = [
      ...Object.keys(rows[0] || {}),
    ];

    const values = [
      headers,
      ...rows.map(row => headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return "";
        if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
        return String(value);
      })),
    ];

    const sheetsResponse = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${connection.google_sheet_id}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ values }),
      }
    );

    if (!sheetsResponse.ok) {
      const error = await sheetsResponse.json();
      return new Response(
        JSON.stringify({ error: "Failed to sync to Google Sheets", details: error }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: "Data synced to Google Sheets" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
