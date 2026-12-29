// Search movies by genre keywords or movie title using TMDB.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.TMDB_API_READ_ACCESS_TOKEN || process.env.TMDB_BEARER_TOKEN;
  if (!token) {
    return res.status(503).json({
      error: "TMDB_API_READ_ACCESS_TOKEN မတွေ့ပါ။ Vercel Environment Variables မှာ ထည့်ပြီး Redeploy လုပ်ပါ။"
    });
  }

  const q = String(req.query?.q || "").trim();
  if (!q || q.length > 100) {
    return res.status(400).json({ error: "ရှာဖွေရန် စကားလုံး ၁ လုံးမှ ၁၀၀ အတွင်း ထည့်ပါ။" });
  }

  const sort = ["popularity.desc", "vote_average.desc", "primary_release_date.desc"].includes(req.query?.sort)
    ? req.query.sort
    : "popularity.desc";

  const genres = [
    { id: 10749, terms: ["အချစ်", "အချစ်ကား", "romance", "romantic", "love story"] },
    { id: 27, terms: ["သရဲ", "သရဲကား", "ကြောက်", "horror", "ghost", "scary"] },
    { id: 35, terms: ["ဟာသ", "ဟာသကား", "comedy", "funny"] },
    { id: 28, terms: ["အက်ရှင်", "အက်ရှင်ကား", "action", "တိုက်ခိုက်"] },
    { id: 53, terms: ["သည်းထိတ်ရင်ဖို", "thriller", "suspense"] },
    { id: 18, terms: ["ဒရာမာ", "ဒရာမာကား", "drama"] },
    { id: 878, terms: ["သိပ္ပံ", "သိပ္ပံကား", "sci-fi", "science fiction"] },
    { id: 16, terms: ["ကာတွန်း", "animation", "animated"] },
    { id: 12, terms: ["စွန့်စားခန်း", "adventure"] },
    { id: 99, terms: ["မှတ်တမ်း", "documentary"] }
  ];

  const normalized = q.toLocaleLowerCase();
  const matched = genres.find(g => g.terms.some(term => normalized.includes(term.toLocaleLowerCase())));
  const endpoint = matched
    ? "https://api.themoviedb.org/3/discover/movie?include_adult=false&language=en-US&page=1&sort_by=" +
      encodeURIComponent(sort) + "&with_genres=" + matched.id
    : "https://api.themoviedb.org/3/search/movie?include_adult=false&language=en-US&page=1&query=" +
      encodeURIComponent(q);

  try {
    const response = await fetch(endpoint, {
      headers: { Authorization: "Bearer " + token, accept: "application/json" },
      signal: AbortSignal.timeout(15000)
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const detail = data.status_message || data.message || "TMDB ရှာဖွေမှု မအောင်မြင်ပါ။";
      return res.status(response.status === 401 || response.status === 403 ? 502 : response.status)
        .json({ error: "TMDB API အမှား: " + detail });
    }

    const results = (data.results || []).slice(0, 20).map(movie => ({
      id: movie.id,
      title: movie.title || movie.original_title || "Untitled",
      overview: movie.overview || "",
      poster_path: movie.poster_path || null,
      release_date: movie.release_date || "",
      vote_average: movie.vote_average || 0
    }));

    return res.status(200).json({
      results,
      total_results: data.total_results || 0,
      page: data.page || 1,
      genre: matched ? matched.id : null,
      attribution: "Movie metadata and images provided by TMDB."
    });
  } catch (error) {
    return res.status(502).json({
      error: error.name === "TimeoutError"
        ? "TMDB ဆာဗာတုံ့ပြန်ချိန်ကျော်သွားပါတယ်။ ထပ်စမ်းပါ။"
        : "Movie search ချိတ်ဆက်မှု မအောင်မြင်ပါ။"
    });
  }
}
