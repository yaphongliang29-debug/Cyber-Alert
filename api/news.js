const RSS_FEEDS = [
  // 1. 全球顶级网络安全媒体
  { name: "The Hacker News", url: "https://feeds.feedburner.com/TheHackersNews" },
  { name: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/" },
  { name: "SecurityWeek", url: "https://www.securityweek.com/feed/" },
  { name: "Dark Reading", url: "https://www.darkreading.com/rss.xml" },
  { name: "The Record", url: "https://therecord.media/feed" },
  { name: "Krebs on Security", url: "https://krebsonsecurity.com/feed/" },
  { name: "Help Net Security", url: "https://www.helpnetsecurity.com/feed/" },
  { name: "CSO Online", url: "https://www.csoonline.com/feed/" },
  { name: "Infosecurity Magazine", url: "https://www.infosecurity-magazine.com/rss/news/" },
  { name: "Security Affairs", url: "https://securityaffairs.com/feed" },
  { name: "Cybernews", url: "https://cybernews.com/news/feed/" },
  { name: "TechCrunch Security", url: "https://techcrunch.com/category/security/feed/" },
  { name: "ZDNET Security", url: "https://www.zdnet.com/topic/security/rss.xml" },

  // 2. 威胁情报与厂商安全研究
  { name: "Palo Alto Unit 42", url: "https://unit42.paloaltonetworks.com/feed/" },
  { name: "SANS ISC", url: "https://isc.sans.edu/rssfeed_full.xml" },

  // 3. 官方网络安全机构
  { name: "CISA Advisories", url: "https://www.cisa.gov/cybersecurity-advisories/all.xml" },

  // 4. Google News 全网实时聚合（全球 + 马来西亚本地）
  {
    name: "Global News Wire",
    url: "https://news.google.com/rss/search?q=cyberattack+OR+ransomware+OR+data+breach+OR+zero-day+OR+cybersecurity&hl=en-US&gl=US&ceid=US:en",
  },
  {
    name: "Malaysia Cyber Wire",
    url: "https://news.google.com/rss/search?q=Malaysia+scam+OR+cyberattack+OR+phishing+OR+Cyber999&hl=en-MY&gl=MY&ceid=MY:en",
  },
];

function decodeXml(str) {
  return String(str || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getTag(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? m[1] : "";
}

function parseRss(xml, sourceName) {
  const items = [];
  const itemMatches = xml.match(/<item[\s\S]*?<\/item>/gi) || [];

  for (const rawItem of itemMatches.slice(0, 10)) {
    const title = decodeXml(getTag(rawItem, "title"));
    const link = decodeXml(getTag(rawItem, "link")).trim();
    const pubDate = decodeXml(getTag(rawItem, "pubDate"));
    const desc = decodeXml(getTag(rawItem, "description")).slice(0, 160);
    const timestamp = new Date(pubDate || 0).getTime() || 0;

    if (!title || !/^https?:\/\//i.test(link)) continue;
    items.push({
      title,
      link,
      source: sourceName,
      pubDate,
      timestamp,
      description: desc.length >= 160 ? `${desc}...` : desc,
    });
  }
  return items;
}

async function fetchFeed(feed) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: { "User-Agent": "CyberGuardMY/1.0" },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRss(xml, feed.name);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  const results = await Promise.allSettled(RSS_FEEDS.map(fetchFeed));
  const combined = results
    .filter((r) => r.status === "fulfilled")
    .flatMap((r) => r.value);

  const seen = new Set();
  const unique = [];
  for (const item of combined) {
    const key = item.title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }

  unique.sort((a, b) => b.timestamp - a.timestamp);

  res.setHeader("Cache-Control", "s-maxage=600, stale-while-revalidate=300");
  res.status(200).json({
    ok: true,
    sourcesCount: RSS_FEEDS.length,
    updatedAt: new Date().toISOString(),
    count: unique.length,
    items: unique.slice(0, 80),
  });
};