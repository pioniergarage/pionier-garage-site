// Both codes are public identifiers. Never accept an arbitrary destination URL from the CMS.
export function formCode(kind, contact, partner) {
  if (!contact && !partner) return "";
  if (![contact, partner].every(code => code && /^[A-Za-z0-9_-]+$/.test(code)) || contact === partner) {
    throw new Error("Provide two distinct Form.taxi codes or leave both empty for preview.");
  }
  if (kind === "contact") return contact;
  if (kind === "partner") return partner;
  throw new Error("Unknown form kind");
}

export function formMode(host, code) {
  if (["localhost", "127.0.0.1", "[::1]"].includes(host)) return "preview";
  return code ? "live" : "unavailable";
}

export async function submitForm(host, code, data) {
  const mode = formMode(host, code);
  if (mode === "preview") return "preview";
  if (mode !== "live" || !/^[A-Za-z0-9_-]+$/.test(code)) throw new Error("No form endpoint");

  const response = await fetch("https://form.taxi/s/" + code, {
    method: "POST",
    body: data,
    headers: { Accept: "application/json" },
    credentials: "omit",
    referrerPolicy: "strict-origin",
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (response.status !== 200 || (await response.json()).success !== true) {
    throw new Error("Submission not confirmed");
  }
  return "sent";
}
