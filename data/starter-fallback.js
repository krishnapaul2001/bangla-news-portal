// Local file:// preview fallback so double-clicking index.html works even without Live Server.
// On http:// or https:// (Live Server / GitHub Pages), config.json and data/news.json are always loaded live.
window.__NEWS_PORTAL_FALLBACK__ = {
  config: {
    siteName: "বাংলা সংবাদ পোর্টাল",
    siteTagline: "সবার আগে সব খবর — প্রতিদিন ভোর ৫টা ও প্রতি ঘণ্টায় স্বয়ংক্রিয় আপডেট",
    breakingLabel: "ব্রেকিং নিউজ",
    categories: [
      { id: "all", label: "সব খবর" },
      { id: "west-bengal", label: "পশ্চিমবঙ্গ" },
      { id: "india", label: "ভারত" },
      { id: "world", label: "বিশ্ব" },
      { id: "sports", label: "খেলা" },
      { id: "entertainment", label: "বিনোদন" },
      { id: "business-tech", label: "ব্যবসা ও প্রযুক্তি" }
    ]
  },
  news: {
    updatedAtIST: "নমুনা প্রিভিউ (Live Server বা GitHub Pages-এ লাইভ আপডেট চলবে)",
    sources: ["আনন্দবাজার", "বর্তমান", "সংবাদ প্রতিদিন", "এই সময়", "এবিপি আনন্দ", "BBC বাংলা"],
    breaking: [
      {
        id: "demo-1",
        title: "কলকাতা ও জেলায় শীতের আমেজ বাড়ল, ভোরের দিকে কুয়াশার সতর্কতা আবহাওয়া দফতরের",
        source: "আনন্দবাজার",
        url: "https://news.google.com/search?q=anandabazar&hl=bn&gl=IN&ceid=IN:bn",
        category: "west-bengal"
      },
      {
        id: "demo-2",
        title: "রাজ্যে নতুন বিনিয়োগ ও কর্মসংস্থান নিয়ে নবান্নে বিশেষ বৈঠক, একাধিক প্রকল্পে সবুজ সংকেত",
        source: "বর্তমান",
        url: "https://news.google.com/search?q=bartaman&hl=bn&gl=IN&ceid=IN:bn",
        category: "west-bengal"
      },
      {
        id: "demo-3",
        title: "ডিজিটাল শিক্ষা ও এআই প্রযুক্তিতে বড় পদক্ষেপ, স্কুল-কলেজে নতুন প্রশিক্ষণ কর্মসূচি",
        source: "সংবাদ প্রতিদিন",
        url: "https://news.google.com/search?q=sangbad+pratidin&hl=bn&gl=IN&ceid=IN:bn",
        category: "india"
      },
      {
        id: "demo-4",
        title: "আন্তর্জাতিক বাজারে জ্বালানির দামে বড় পরিবর্তন, প্রভাব পড়তে পারে আমদানি খরচে",
        source: "BBC বাংলা",
        url: "https://news.google.com/search?q=world+news+bengali&hl=bn&gl=IN&ceid=IN:bn",
        category: "world"
      },
      {
        id: "demo-5",
        title: "ইডেন গার্ডেন্সে রোমাঞ্চকর লড়াইয়ে জয় ভারতের, দুরন্ত পারফরম্যান্সে ম্যাচের সেরা তরুণ পেসার",
        source: "এই সময়",
        url: "https://news.google.com/search?q=eisamay+sports&hl=bn&gl=IN&ceid=IN:bn",
        category: "sports"
      }
    ],
    articles: [
      {
        id: "demo-1",
        title: "কলকাতা ও জেলায় শীতের আমেজ বাড়ল, ভোরের দিকে কুয়াশার সতর্কতা আবহাওয়া দফতরের",
        summary: "দক্ষিণবঙ্গের একাধিক জেলায় সর্বনিম্ন তাপমাত্রা স্বাভাবিকের নীচে নেমেছে। ভোরের দিকে দৃশ্যমানতা কম থাকায় যান চলাচলে সতর্কতা জারি হয়েছে।",
        url: "https://news.google.com/search?q=anandabazar&hl=bn&gl=IN&ceid=IN:bn",
        source: "আনন্দবাজার",
        category: "west-bengal",
        image: "assets/west-bengal.jpg",
        publishedAt: "2026-12-14T23:45:00+05:30"
      },
      {
        id: "demo-2",
        title: "রাজ্যে নতুন বিনিয়োগ ও কর্মসংস্থান নিয়ে নবান্নে বিশেষ বৈঠক, একাধিক প্রকল্পে সবুজ সংকেত",
        summary: "শিল্প ও তথ্যপ্রযুক্তি ক্ষেত্রে নতুন পরিকাঠামো গড়ে তুলতে একগুচ্ছ পরিকল্পনার অনুমোদন দেওয়া হয়েছে। আগামী মাসেই কাজ শুরু হওয়ার সম্ভাবনা।",
        url: "https://news.google.com/search?q=bartaman&hl=bn&gl=IN&ceid=IN:bn",
        source: "বর্তমান",
        category: "west-bengal",
        image: "assets/business-tech.jpg",
        publishedAt: "2026-12-14T23:10:00+05:30"
      },
      {
        id: "demo-3",
        title: "ডিজিটাল শিক্ষা ও এআই প্রযুক্তিতে বড় পদক্ষেপ, স্কুল-কলেজে নতুন প্রশিক্ষণ কর্মসূচি",
        summary: "ছাত্রছাত্রীদের আধুনিক প্রযুক্তি ও কোডিং দক্ষতা বাড়াতে বিনামূল্যে অনলাইন ওয়ার্কশপ চালু করার ঘোষণা করেছে শিক্ষা মন্ত্রক।",
        url: "https://news.google.com/search?q=sangbad+pratidin&hl=bn&gl=IN&ceid=IN:bn",
        source: "সংবাদ প্রতিদিন",
        category: "india",
        image: "assets/india.jpg",
        publishedAt: "2026-12-14T22:30:00+05:30"
      },
      {
        id: "demo-4",
        title: "আন্তর্জাতিক বাজারে জ্বালানির দামে বড় পরিবর্তন, প্রভাব পড়তে পারে আমদানি খরচে",
        summary: "বিশ্ব অর্থনীতির সাম্প্রতিক গতিপ্রকৃতি এবং সরবরাহ শৃঙ্খলের পরিবর্তনের ফলে আন্তর্জাতিক বাজারে অশোধিত তেলের দামে ওঠানামা দেখা যাচ্ছে।",
        url: "https://news.google.com/search?q=world+news+bengali&hl=bn&gl=IN&ceid=IN:bn",
        source: "BBC বাংলা",
        category: "world",
        image: "assets/world.jpg",
        publishedAt: "2026-12-14T21:50:00+05:30"
      },
      {
        id: "demo-5",
        title: "ইডেন গার্ডেন্সে রোমাঞ্চকর লড়াইয়ে জয় ভারতের, দুরন্ত পারফরম্যান্সে ম্যাচের সেরা তরুণ পেসার",
        summary: "শেষ ওভারের নাটকীয়তায় প্রতিপক্ষকে হারিয়ে সিরিজের গুরুত্বপূর্ণ ম্যাচে জয় তুলে নিল টিম ইন্ডিয়া। গ্যালারিতে ছিল উপচে পড়া ভিড়।",
        url: "https://news.google.com/search?q=eisamay+sports&hl=bn&gl=IN&ceid=IN:bn",
        source: "এই সময়",
        category: "sports",
        image: "assets/sports.jpg",
        publishedAt: "2026-12-14T21:15:00+05:30"
      },
      {
        id: "demo-6",
        title: "শহর কলকাতায় মেট্রো রেলের নতুন রুটে পরীক্ষামূলক যাত্রা সফল, স্বস্তিতে নিত্যযাত্রীরা",
        summary: "পূর্ব-পশ্চিম ও উত্তর-দক্ষিণ সংযোগকারী নতুন স্টেশনগুলিতে সিগন্যালিং ও নিরাপত্তা পরীক্ষা সম্পূর্ণ হয়েছে বলে জানিয়েছে মেট্রো কর্তৃপক্ষ।",
        url: "https://news.google.com/search?q=abp+ananda&hl=bn&gl=IN&ceid=IN:bn",
        source: "এবিপি আনন্দ",
        category: "west-bengal",
        image: "assets/west-bengal.jpg",
        publishedAt: "2026-12-14T20:40:00+05:30"
      },
      {
        id: "demo-7",
        title: "নতুন বছরেই আসছে বাংলা সিনেমার বড় চমক, প্রকাশ্যে এল বহু প্রতীক্ষিত ছবির প্রথম ঝলক",
        summary: "পরিচালকের নতুন থ্রিলার ছবিতে প্রথমবার জুটি বাঁধছেন টলিউডের দুই জনপ্রিয় তারকা। সঙ্গীত পরিচালনায় থাকছেন জাতীয় পুরস্কারজয়ী শিল্পী।",
        url: "https://news.google.com/search?q=bengali+entertainment&hl=bn&gl=IN&ceid=IN:bn",
        source: "আনন্দবাজার",
        category: "entertainment",
        image: "assets/entertainment.jpg",
        publishedAt: "2026-12-14T19:55:00+05:30"
      },
      {
        id: "demo-8",
        title: "স্মার্টফোন ও ক্লাউড সেক্টরে বড় বিনিয়োগ, দেশীয় স্টার্টআপগুলির জন্য নতুন তহবিল ঘোষণা",
        summary: "প্রযুক্তি নির্ভর ক্ষুদ্র ও মাঝারি উদ্যোগকে উৎসাহ দিতে নতুন সরকারি ও বেসরকারি যৌথ তহবিল গঠনের সিদ্ধান্ত নেওয়া হয়েছে।",
        url: "https://news.google.com/search?q=bengali+tech+news&hl=bn&gl=IN&ceid=IN:bn",
        source: "এই সময়",
        category: "business-tech",
        image: "assets/business-tech.jpg",
        publishedAt: "2026-12-14T19:00:00+05:30"
      },
      {
        id: "demo-9",
        title: "রেল পরিষেবায় আধুনিকীকরণ: পূর্ব রেলের একাধিক স্টেশনে বসছে স্বয়ংক্রিয় টিকিট ভেন্ডিং যন্ত্র",
        summary: "যাত্রীদের দীর্ঘ লাইন কমাতে ও ডিজিটাল পেমেন্ট ব্যবস্থা সহজ করতে বড় স্টেশনগুলিতে নতুন কাউন্টার ও কিয়স্ক চালু হচ্ছে।",
        url: "https://news.google.com/search?q=bartaman+rail&hl=bn&gl=IN&ceid=IN:bn",
        source: "বর্তমান",
        category: "india",
        image: "assets/india.jpg",
        publishedAt: "2026-12-14T18:20:00+05:30"
      },
      {
        id: "demo-10",
        title: "আইএসএল-এ দারুণ ছন্দে কলকাতার দুই প্রধান, ডার্বির আগে অনুশীলনে বাড়তি নজর কোচেদের",
        summary: "আসন্ন হাই-ভোল্টেজ ম্যাচের আগে রক্ষণ ও আক্রমণভাগ সাজাতে শেষ মুহূর্তের প্রস্তুতিতে ব্যস্ত দুই শিবির।",
        url: "https://news.google.com/search?q=kolkata+football+bengali&hl=bn&gl=IN&ceid=IN:bn",
        source: "সংবাদ প্রতিদিন",
        category: "sports",
        image: "assets/sports.jpg",
        publishedAt: "2026-12-14T17:40:00+05:30"
      }
    ]
  }
};
