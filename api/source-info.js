// Retrieve public metadata for supported video page links. This does not download or analyze video content.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  let url;
  try {
    url = new URL(String(req.body?.url || ""));
  } catch {
    return res.status(400).json({ error: "မှန်ကန်တဲ့ Video Link ထည့်ပါ။" });
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return res.status(400).json({ error: "HTTP သို့မဟုတ် HTTPS Link သာ အသုံးပြုနိုင်ပါတယ်။" });
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  let endpoint = "";
  let provider = "";
  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be") {
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname !== "/watch" || !url.searchParams.get("v")) {
        return res.status(400).json({ error: "YouTube မှာ ပုံမှန် watch video link ကို ထည့်ပါ။" });
      }
    }
    provider = "YouTube";
    endpoint = "https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(url.toString());
  } else if (host === "vimeo.com" || host === "player.vimeo.com") {
    provider = "Vimeo";
    endpoint = "https://vimeo.com/api/oembed.json?url=" + encodeURIComponent(url.toString());
  } else {
    return res.status(400).json({
      error: "လက်ရှိ YouTube နဲ့ Vimeo public video link တွေကိုသာ စစ်ဆေးနိုင်ပါတယ်။ MP4 သို့မဟုတ် အခြား website link တွေကို အလိုအလျောက်ဖတ်ရှုနိုင်ခြင်း မရှိသေးပါ။"
    });
  }

  try {
    const response = await fetch(endpoint, { signal: AbortSignal.timeout(12000) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return res.status(422).json({ error: "ဒီ Video Link ရဲ့ အချက်အလက်ကို မရရှိပါ။ Video ကို Public အဖြစ်ထားပြီး Link မှန်မမှန် စစ်ပါ။" });
    }
    return res.status(200).json({
      provider,
      title: data.title || "",
      author: data.author_name || "",
      thumbnail: data.thumbnail_url || "",
      sourceUrl: url.toString(),
      message: "Video ခေါင်းစဉ်ကို ရရှိပါပြီ။ Video ထဲက ဇာတ်လမ်း/အသံကို အလိုအလျောက်ဖတ်ရှုခြင်း မလုပ်နိုင်သေးပါ။ Recap ရေးရန် ဇာတ်လမ်းအကျဉ်း သို့မဟုတ် transcript ကို ထည့်ပေးပါ။"
    });
  } catch {
    return res.status(502).json({ error: "Video link ကို စစ်ဆေးရာမှာ ချိတ်ဆက်မှု မအောင်မြင်ပါ။ ထပ်စမ်းပါ။" });
  }
}
