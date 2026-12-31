/* ============================================================================
   data.js — THE ONLY FILE YOU (OR A FUTURE AI) NEED TO EDIT FOR CONTENT.
   ----------------------------------------------------------------------------
   Every piece of text, every link, every image path on the site lives here.
   The site is six pages — index.html (Overview), research.html (the full
   report library), deals.html (Deal Decoded), tools.html (the tools grid),
   lab.html (the Workbench calculators) and about.html (Profile, a digital CV) — all reading from this one
   file, styled by css/site.css and rendered by js/site.js. None of those
   ever need to change for routine content updates.

   RULES OF THUMB
   - To ADD an entry (a model, an internship, a credential…): copy an existing
     object in the relevant list, paste it below, and edit the values.
   - To REMOVE an entry: delete its whole { ... } block, including the comma.
   - Image paths are relative to the site root, e.g. "assets/images/photo.jpg".
   - File links (models, resume) point to files in "assets/files/".
   - Keep the quotes. If your text itself contains a double quote, use \" .
   - Each entry in `models:` carries a `market` field ("India" / "US" / "Macro")
     used by the library's market filter and the desk strip, and a `featured`
     flag — set true on the handful you want shown in the compact preview on
     the Overview page (index.html); the full list always lives on
     research.html regardless.
   - `tools:` lists the interactive web apps shown on tools.html — status:
     "live" (needs a url) or "building" (leave url ""); `features` is a short
     bullet list shown in the "how it works" detail view.
   - `workbench:` lists the in-site calculators on lab.html (card text only;
     the maths lives in js/lab.js).
   - `pipeline:` lists upcoming coverage shown as ghost cards under the
     research library on research.html.
   ========================================================================== */

const siteData = {

  /* --------------------------------------------------------------------
     META — browser tab title + description used when the link is shared.
     -------------------------------------------------------------------- */
  meta: {
    siteTitle: "Debjit Mukherjee — Equity Research & Financial Modelling Portfolio",
    description: "Independent equity research and DCF valuation models by Debjit Mukherjee — B.Com (Honours & Research) student at Amity University Kolkata and CFA Program Level I candidate. Coverage across technology, consumer, payments, banking and IT services."
  },

  /* --------------------------------------------------------------------
     HERO — the masthead at the top of the page.
     -------------------------------------------------------------------- */
  hero: {
    name: "Debjit Mukherjee",
    tagline: "Building institutional-grade equity research and valuation models, independently.",
    /* The Overview's opening lines: headline is shown one line per entry
       (the last line is set in white, the others in grey). */
    headline: ["I rate large caps", "in public, and", "keep the score."],
    /* The two lines under the name on the Overview: who you are, and what you want.
       Add the intake you are applying for (e.g. "summer 2027") when you know it. */
    status: "B.Com (Honours & Research), Amity University Kolkata, Class of 2029 · CFA Level I candidate · Student Equity Research Analyst, Vireo Capital Research",
    statusShort: "B.Com, Amity Kolkata '29 · Vireo Capital Research · CFA Level I candidate",   // phones only
    seeking: "Looking for equity research and investment banking internships · Kolkata, India",
    bio: "B.Com (Honours & Research), Amity University Kolkata · CFA Program Level I candidate. I research, model and publish full equity reports on Indian and US large caps, each with its Excel model.",
    email: "debjit.mukherjee.office@gmail.com",
    linkedinUrl: "https://www.linkedin.com/in/debjit-mukherjee101/",
    resumeUrl: "assets/files/Debjit_Mukherjee_Resume.pdf",
    /* Portrait photo shown framed above your name. Set to "" to hide. */
    portraitImage: "",
    /* Backdrop photo behind the masthead (heavily darkened by the site
       so text stays readable). Set to "" for a plain background. */
    /* A short human line shown near the footer. Set to "" to hide. */
    personalLine: "Languages: English, Hindi, Bengali · Interests: financial modelling, industry research, football, Tae Kwon Do",
    /* Stats shown under the bio — the numbers count up when the page loads.
       value must be a plain number; suffix is text glued after it ("+", "%", ""). */
    stats: [
      { value: 24, suffix: "",  label: "Companies covered" },
      { value: 13, suffix: "",  label: "US calls on the public record" },
      { value: 11, suffix: "",  label: "Indian notes (private until a year old)" },
      { value: 3,  suffix: "",  label: "Internships" }
    ]
  },

  /* --------------------------------------------------------------------
     TICKER — the scrolling tape under the masthead (the site's signature),
     shown on all three pages. Each item: label, value, direction ("up" |
     "down" | "flat"), sectionId to jump to, and page — the file that
     section actually lives on ("index.html" | "research.html" |
     "tools.html" | "about.html" for the personal sections). Clicking scrolls same-page if you're already on that
     page, otherwise navigates there first. Valid sectionIds: education,
     leadership, experience, models, credentials, skills, contact.
     -------------------------------------------------------------------- */
  ticker: [
    { label: "COVERAGE",   value: "24 COMPANIES",            direction: "up",   sectionId: "models",      page: "research.html" },
    { label: "NVDA",       value: "BUY · FV $197",           direction: "up",   sectionId: "models",      page: "research.html" },
    { label: "COST",       value: "REDUCE · FV $1,009",      direction: "down", sectionId: "models",      page: "research.html" },
    { label: "CAT",        value: "REDUCE · FV $479",        direction: "down", sectionId: "models",      page: "research.html" },
    { label: "AMZN",       value: "HOLD · FV $279",          direction: "flat", sectionId: "models",      page: "research.html" },
    { label: "XOM",        value: "REDUCE · FV $151",        direction: "down", sectionId: "models",      page: "research.html" },
    { label: "ITC",        value: "VALUATION NOTE · NOV 2026",          direction: "flat", sectionId: "models",      page: "research.html" },
    { label: "LLY",        value: "REDUCE · FV $854",        direction: "down", sectionId: "models",      page: "research.html" },
    { label: "LT",         value: "VALUATION NOTE · SEP 2026",      direction: "flat", sectionId: "models",      page: "research.html" },
    { label: "SUNPHARMA",  value: "VALUATION NOTE · SEP 2026",      direction: "flat", sectionId: "models",      page: "research.html" },
    { label: "MARUTI",     value: "VALUATION NOTE · AUG 2026",     direction: "flat", sectionId: "models",      page: "research.html" },
    { label: "JPM",        value: "ACCUMULATE · FV $329",    direction: "up",   sectionId: "models",      page: "research.html" },
    { label: "BAJFINANCE", value: "VALUATION NOTE · AUG 2026",      direction: "flat", sectionId: "models",      page: "research.html" },
    { label: "MSFT",       value: "BUY · FV $539",           direction: "up",   sectionId: "models",      page: "research.html" },
    { label: "RELIANCE",   value: "VALUATION NOTE · AUG 2026",        direction: "flat", sectionId: "models",      page: "research.html" },
    { label: "GOOGL",      value: "BUY · FV $333",           direction: "up",   sectionId: "models",      page: "research.html" },
    { label: "TCS",        value: "VALUATION NOTE · JUN 2026",         direction: "flat",   sectionId: "models",      page: "research.html" },
    { label: "V",          value: "REDUCE · FV $434",        direction: "down", sectionId: "models",      page: "research.html" },
    { label: "CFA L1",     value: "CANDIDATE · 2027",        direction: "up",   sectionId: "credentials", page: "about.html" },
    { label: "FINANCE SOCIETY", value: "FOUNDER",        direction: "up",   sectionId: "leadership",  page: "about.html" },
    { label: "B.COM (H&R)", value: "AMITY KOLKATA",          direction: "flat", sectionId: "education",   page: "about.html" },
    { label: "INTERNSHIPS", value: "3 COMPLETED",            direction: "up",   sectionId: "experience",  page: "about.html" },
    { label: "STATUS",     value: "OPEN TO OPPORTUNITIES",   direction: "up",   sectionId: "contact",     page: "index.html" }
  ],

  /* --------------------------------------------------------------------
     EDUCATION — one object per institution/programme.
     -------------------------------------------------------------------- */
  education: [
    {
      institution: "Amity University, Kolkata",
      degree: "Bachelor of Commerce (Honours & Research)",
      years: "2025 – 2029 (expected)",
      focus: "Finance · Accounting · Investment Analysis · Business Research",
      detail: "Second-year undergraduate on the Honours & Research track, combining core commerce coursework with an independent research agenda in equity valuation and sector analysis.",
      bullets: [
        "Focus areas: corporate finance, accounting, investment analysis and business research",
        "Award winner at MAGNAFEST 3.0, organised by Adamas University (April 2026)",
        "Founder of the university's Finance Society"
      ]
    },
    {
      institution: "CFA Institute",
      degree: "CFA Program — Level I Candidate",
      years: "Target exam: 2027",
      focus: "Ethics · FRA · Equity · Fixed Income · Quantitative Methods",
      detail: "Registered Level I candidate, studying alongside the degree. The curriculum's financial reporting & analysis and equity valuation material feeds directly into my independent research work.",
      bullets: [
        "Level I candidate with a 2027 target window",
        "Strongest areas: financial reporting & analysis, equity valuation"
      ]
    },
    {
      institution: "St. James' School, Kolkata",
      degree: "Senior Secondary (Class XII)",
      years: "Completed 2025",
      focus: "Commerce",
      detail: "Senior secondary (Commerce) at St. James' School, Kolkata.",
      bullets: []
    }
  ],

  /* --------------------------------------------------------------------
     LEADERSHIP & ACTIVITIES — set featured: true on exactly one item to
     pin it at the top at full width. photos: list of { src, caption }.
     -------------------------------------------------------------------- */
  leadership: [
    {
      role: "Founder",
      organization: "Finance Society, Amity University Kolkata",
      years: "2026 — present",
      summary: "Founded and lead the university's Finance Society — charter, research agenda and member onboarding built from the ground up. Official launch coming soon.",
      bullets: [
        "Drafted the society's charter and research agenda, and secured institutional backing",
        "Designed the member onboarding pipeline and first-semester programme: model-building workshops, research publications, and speaker sessions",
        "Building a core team ahead of the official campus launch"
      ],
      photos: [],
      featured: true
    },
    {
      role: "Award Winner — Business Fest",
      organization: "MAGNAFEST 3.0, Adamas University",
      years: "April 2026",
      summary: "Team award at Adamas University's annual business fest, competing in business and finance events.",
      bullets: [
        "Awarded at MAGNAFEST 3.0, organised by Adamas University (April 2026)",
        "Competed with a four-member team across business strategy and finance events"
      ],
      photos: [
        { src: "assets/images/magnafest-1.jpg", caption: "Receiving the MAGNAFEST 3.0 award — Adamas University, April 2026" },
        { src: "assets/images/magnafest-2.jpg", caption: "With the winning team, MAGNAFEST 3.0" },
        { src: "assets/images/magnafest-3.jpg", caption: "Trophy lineup at MAGNAFEST 3.0" }
      ],
      featured: false
    }
  ],

  /* --------------------------------------------------------------------
     EXPERIENCE / INTERNSHIPS — one object per role, newest first.
     -------------------------------------------------------------------- */
  experience: [
    {
      company: "Vireo Capital Research",
      role: "Student Equity Research Analyst",
      dates: "Jul 2026 – present",
      location: "Remote",
      summary: "Vireo is a student-run equity research collective. I author reports and valuation models on U.S.-listed companies, which go through its editorial review before publication.",
      bullets: [
        "Author full equity research notes and DCF/comps valuation models on U.S.-listed companies, rebuilt to Vireo's house template and methodology",
        "Reconcile each valuation against an independent model — intrinsic value and blended target within ±2%, rating identical — before editorial submission",
        "Apply Vireo's house approach: a 60/20/20 blend of intrinsic value (DCF, DDM or sum-of-the-parts, by business type), EV/EBITDA and P/E, with any gap between methods explained in the thesis",
        "Initiated coverage of Coca-Cola (KO) in July 2026 at BUY with a $94 target under Vireo's income-name weights (60% dividend model). My own July note on the same model said HOLD at $86 because it gave the dividend model 40%; both rest on 5% perpetual dividend growth, and the report shows where the rating turns"
      ],
      link: "https://www.vireocapitalresearch.com/research",
      linkLabel: "Read published research at Vireo Capital Research ↗",
      photos: []
    },
    {
      company: "Prasuta Capital (Prasuta Ventures Pvt. Ltd.)",
      role: "Finance Consultant Intern",
      dates: "Summer 2026",
      location: "Kolkata",
      summary: "Research and consulting internship across the firm's public- and private-market verticals.",
      bullets: [
        "Authored a 20-page research report on Prasuta Ventures' business verticals and public- and private-market operations, including its partnership with Motilal Oswal Financial Services",
        "Built financial statement, balance-sheet and cash-flow analyses of the Indian IT sector, presented through an interactive Excel dashboard with dynamic charts and peer comparables",
        "Completed training on financial products (PMS, investment tools) and research frameworks; supported client-outreach and consulting workflows across retail and HNI segments"
      ],
      photos: []
    },
    {
      company: "Alpine Distilleries Pvt. Ltd.",
      role: "Finance & Accounts Intern",
      dates: "Jan – Feb 2026",
      location: "Kolkata",
      summary: "Hands-on accounting internship in the finance & accounts department.",
      bullets: [
        "Maintained ledgers and recorded vouchers in TallyPrime, supporting month-end accuracy and reporting",
        "Used Excel (lookups, pivot tables) to organise, reconcile and analyse operational and accounting data"
      ],
      photos: []
    },
    {
      company: "Younity",
      role: "Business Development Intern",
      dates: "Nov 2025",
      location: "Remote",
      summary: "Client outreach and business development; recognised as a star performer.",
      bullets: [
        "Supported client-outreach and business-development initiatives",
        "Commended by the Founder & CEO for work ethic and initiative (star performer certificate)"
      ],
      photos: []
    }
  ],

  /* --------------------------------------------------------------------
     MODELS & EQUITY RESEARCH — the centerpiece gallery.
     sector: used for the filter buttons (new sectors appear automatically).
     market: "India" | "US" | "Macro" — used by the library's market filter
       and the desk strip's coverage count.
     featured: true shows this entry in the compact preview on the Overview
       page (index.html) — keep it to a handful across sectors/markets.
     rating / targetPrice / impliedValue: shown in the mono data readout —
       leave any of them "" to hide that line. For market "India" the site
       shows neither the rating nor the target: those notes appear as
       dated valuation exercises (SEBI treats ratings and price targets on
       listed securities as research-analyst activity). Indian entries carry
       access: "private" and revealAfter: the full versions live outside this
       repository in PRIVATE/india-notes.json, and scripts/reveal_matured.py
       publishes each one, marked as a matured call, once its date has passed.
     fileUrl / fileLabel:   primary link (research report PDF).
     fileUrl2 / fileLabel2: optional second link (Excel model download).
     -------------------------------------------------------------------- */
  models: [
    {
      title: "Amazon.com (AMZN) — Equity Research Note",
      sector: "Consumer Discretionary",
      market: "US",
      featured: false,
      date: "Dec 2026",
      thesis: "AWS is growing 39%, and the price has caught up. Moved from BUY to HOLD, close to a REDUCE.",
      rating: "HOLD",
      targetPrice: "$279 (+1.9%)",
      impliedValue: "",
      detail: "September-quarter sales rose 12% to $201.9bn, AWS grew 39% at a 38.7% margin, and operating income rose 61%. The cost is cash: Amazon spent $42bn more than it generated in twelve months, and plans to spend “meaningfully more” in 2027 than this year's $220bn. Sum of the parts gives $292, P/E $297 (24x 2027 core EPS) and a ten-year cash-flow forecast $220; weighted 45/35/20, $279, a +1.9% return at the $274.30 close on 24 December. AWS growth decides it. The model uses 45% for 2027, the average of the two broker forecasts I found; at 40% fair value is $274, a REDUCE by a hair. The margins, the multiples and everything after 2027 are estimates with no outside source: a 40% AWS margin in 2027 instead of 37% gives $290, and 35% makes it a REDUCE. About $39 of the value is Amazon's stake in Anthropic after tax, at its share price on 24 December. Bear case $183, bull case $343. My July call was BUY at $247; on that note's method the answer would still be a BUY, at $369, because it valued AWS at 15 times sales.",
      fileUrl: "assets/files/amazon-research-note-dec-2026.pdf",
      fileLabel: "Read the research note (PDF)",
      fileUrl2: "assets/files/amazon-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Alphabet Inc. (GOOGL) — Equity Research Note",
      sector: "Technology",
      market: "US",
      featured: true,
      date: "Dec 2026",
      thesis: "Down 20% since August, which is further than my estimate of its value fell. Moved from HOLD to BUY.",
      rating: "BUY",
      targetPrice: "$333 (+15.0%)",
      impliedValue: "",
      detail: "In the September quarter revenue rose 25% to $127.6bn and Google Cloud more than doubled to $30.7bn, but revenue and earnings missed forecasts, Search growth slowed to 12% and free cash flow was −$9.1bn. Sum of the parts gives $359, P/E $352 (24x 2027 core earnings) and cash flow $242; weighted 45/35/20, $333, down from $384, a +15.3% total return with the 0.3% dividend at the $289.42 close on 23 December, against a 10.6% cost of equity. It stops being a BUY above about $302. Two things carry the rating. Stakes, mostly 13.4% of Anthropic, listed since November, are worth about $26 a share after tax; at zero, fair value is $307 and the rating HOLD. And the cash-flow method alone says $242, a REDUCE, because the spending has not yet paid for itself. Growth and margins after 2027 are estimates with no outside source. August's cash-flow figure of $330 had no working behind it, so I built the model. Bear case $234, bull case $388. My August call was HOLD at $363.",
      fileUrl: "assets/files/alphabet-research-note-dec-2026.pdf",
      fileLabel: "Read the research note (PDF)",
      fileUrl2: "assets/files/alphabet-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Microsoft Corporation (MSFT) — Equity Research Report",
      sector: "Technology",
      market: "US",
      featured: true,
      date: "Dec 2026",
      thesis: "Down 17% from November's record while Azure grew 48%. Moved from HOLD to BUY, but the spending is the risk.",
      rating: "BUY",
      targetPrice: "$539 (+17.2%)",
      impliedValue: "",
      detail: "The September quarter brought sales of $92.3bn, up 19%, Azure growth of 48% and EPS of $4.89 without OpenAI items. The shares fell anyway, on worries about spending, Copilot demand and two Azure outages. Sum of the parts gives $582, P/E $552 (26x fiscal 2027) and a ten-year cash-flow forecast $471; weighted 40/30/30, $539, an +18.1% total return with the 0.9% dividend at the $460.21 close on 23 December, against a 10.0% cost of equity. About $32 of the value is Microsoft's 24% of OpenAI, at the price of its November round less tax, which my August note left out. At zero for that stake I get $508, still a BUY but only just. The strongest case against me is cash: the cash-flow method alone says $471, a HOLD, and $365bn of leases have not started yet. It stops being a BUY above about $494. Bear case $413, bull case $613. My August call was HOLD at $488.63.",
      fileUrl: "assets/files/microsoft-research-report-dec-2026.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/microsoft-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "JPMorgan Chase & Co. (JPM) — Equity Research Report",
      sector: "Financials",
      market: "US",
      featured: true,
      date: "Dec 2026",
      thesis: "The price fell 15% and my value hardly moved. Moved from REDUCE to ACCUMULATE, on one input you should know about.",
      rating: "ACCUMULATE",
      targetPrice: "$329 (+6.6%)",
      impliedValue: "",
      detail: "September-quarter profit rose 6% to $15.3bn, or $5.75 a share without losses on securities, and loan losses fell. Costs grew faster than revenue, and management expects $116–117bn of them in 2027. Excess return on tangible book gives $333, a 2.69x multiple of the same book $313 and P/E $346 (13.5x 2027 EPS of $25.60); weighted 50/30/20, $329, a +8.7% total return with the 2.1% dividend at the $308.99 close on 23 December. The rating rests on the equity risk premium. In August I used 5.5%; I now use Damodaran's 4.62%, as in my other US models. On 5.5% fair value is $290, still a REDUCE, and at Kroll's 5.0% it is $311, a HOLD. I let the return on tangible equity settle at 18.5%; at management's 17% target I get $301. It is a HOLD above about $313 and a BUY at $305 or below. Bear case $233, bull case $439. My August call was REDUCE at $362.84.",
      fileUrl: "assets/files/jpmorgan-research-report-dec-2026.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/jpmorgan-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Tesla, Inc. (TSLA) — Equity Research Note",
      sector: "Automobiles",
      market: "US",
      featured: false,
      date: "Dec 2026",
      thesis: "My fair value has barely moved since July. The price has risen 26%. Moved from HOLD to REDUCE.",
      rating: "REDUCE",
      targetPrice: "$296 (−25.0%)",
      impliedValue: "",
      detail: "Third-quarter revenue was flat at $28.0bn and operating income fell 56%, but free cash flow was positive at $1.5bn and Cybercabs are running in Austin. Cars, energy, services and cash are worth about $75 a share. The other $319 of the $394.02 close on 23 December rests on robotaxis, self-driving software and Optimus. To earn that price, those businesses would need about $171bn of profit a year by 2035. I value them in three scenarios: bear $123 (37%), base $303 (43%) and bull $598 (20%), which weight to $296, a −25.0% return. It would take a 41% chance of the bull case to justify the price. The range is the real message, and the strongest case against me is timing: my July call, HOLD at $313, missed the 26% rise. At $296 or below it becomes a HOLD again. The July model's 2020–2024 history had errors, now corrected from the annual reports; they never fed the fair value.\n\nUpdate, 31 December 2026: on 7 December Tesla said in an 8-K that its talks with SpaceX about a possible combination had ended without agreement on terms, including valuation, and that its special committee had been dissolved. My valuation never included a deal, so fair value stays $296 and the rating REDUCE. At the $387.54 close on 30 December the expected return is −23.6%.",
      fileUrl: "assets/files/tesla-research-note-dec-2026.pdf",
      fileLabel: "Read the research note (PDF)",
      fileUrl2: "assets/files/tesla-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Apple Inc. (AAPL) — Investment Report & DCF",
      sector: "Technology",
      market: "US",
      featured: false,
      date: "Dec 2026",
      thesis: "A record year, and the price already pays for more. Moved from HOLD to REDUCE.",
      rating: "REDUCE",
      targetPrice: "$316 (−7.8%)",
      impliedValue: "",
      detail: "Fiscal 2026 sales grew 15% to $479bn and EPS 20% to $8.98. Next year is slower: memory chips cost far more, Apple guides to a gross margin of 45–46% this quarter against 47.9%, and I expect fiscal 2027 EPS of $9.31. A P/E of 38x gives $354, EV/EBITDA of 28x $342, sum of the parts $271 and cash flow $174; weighted 40/30/20/10, $316, a −7.5% total return with the 0.3% dividend at the $342.43 close on 23 December. The 38x is already well above Apple's five-year average of 29x; at that average I get $283. The weak point is the blend: on the two market multiples alone fair value is $349, a HOLD. It becomes a HOLD at about $316 or below. Bear case $232, bull case $368. My July call was HOLD at $333.26. That note gave fiscal 2025 free cash flow as $135bn; the filing says $99bn, corrected here.",
      fileUrl: "assets/files/apple-investment-report-dec-2026.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/apple-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Visa Inc. (V) — Equity Research Report",
      sector: "Financials",
      market: "US",
      featured: true,
      date: "Dec 2026",
      thesis: "An excellent business at a price that already says so. Moved from HOLD to REDUCE, by less than a point.",
      rating: "REDUCE",
      targetPrice: "$434 (−1.4%)",
      impliedValue: "",
      detail: "Fiscal 2026 revenue rose 15% to $45.9bn and adjusted EPS 16% to $13.27. P/E at 29x fiscal 2027 EPS of $15.07 gives $437, EV/EBITDA at 23x $438 and cash flow $426; weighted 50/25/25, $434, a −0.7% total return with the 0.7% dividend at the $440.76 close on 23 December. That is a close call, and the multiple decides it: at 30x, what Mastercard gets, fair value is $442 and the rating HOLD; at Visa's own five-year average of about 27x it is $419. It becomes a HOLD at about $438 or below. The case against me is quality: my July call, HOLD at $356, missed a 24% rise. Bear case $337, bull case $491. Part of the rise in my fair value from $355 corrects July inputs that were too low: EBITDA of $28.0bn against an actual $32.2bn, and a cash-flow figure with no working behind it.",
      fileUrl: "assets/files/visa-research-report-dec-2026.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/visa-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Coca-Cola (KO) — Equity Research Note",
      sector: "Consumer Staples",
      market: "US",
      featured: false,
      date: "Dec 2026",
      thesis: "The business is doing well, and the price needs dividends to grow 5.1% a year for ever. Moved from HOLD to REDUCE, by a hair.",
      rating: "REDUCE",
      targetPrice: "$91 (−2.6%)",
      impliedValue: "",
      detail: "The September quarter was strong: volume up 5%, organic revenue up 7% and EPS up 11% to $0.91. Dividends growing 5% a year give $89, P/E at 27x 2027 EPS $95, EV/EBITDA at 24x $93 and cash flow $87; weighted 40/25/20/15, $91, a −0.3% total return with the 2.3% dividend at the $93.59 close on 23 December. This is as close to the line as a rating can be: at $93.32 or below it is a HOLD, and so it is at July's 7.25% cost of equity ($96). One risk is much larger than that gap. Coca-Cola is appealing a US tax ruling that it estimates at about $14bn; losing takes my value to about $83, and winning adds about $1.50. July's note should have mentioned it. Bear case $73, bull case $102. My July call was HOLD at $87; the shares have gained 8% since.",
      fileUrl: "assets/files/coca-cola-research-note-dec-2026.pdf",
      fileLabel: "Read the research note (PDF)",
      fileUrl2: "assets/files/coca-cola-business-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "ExxonMobil (XOM) — Equity Research Report",
      sector: "Energy",
      market: "US",
      featured: true,
      date: "Dec 2026",
      thesis: "Down 15% since its best quarter of the year, and buyers still need about $76 real Brent from 2028. I use $70. Still a REDUCE.",
      rating: "REDUCE",
      targetPrice: "$151 (−5.1%)",
      impliedValue: "",
      detail: "In December Exxon set 2027 guidance and repeated its 2030 targets without raising them, so my forecasts barely change. The discount rate does: it rises to 9.65%, and fair value moves from $154 to $151. On my mid-cycle deck ($84 Brent in 2027, then $70 real) the DCF gives $172, EV/EBITDA on 2028E $127 and P/E $133; weighted 50/25/25, $151, a −2.5% total return with the 2.7% dividend at the $159.18 close on 23 December. One input moves the answer: beta. Fair value is $151 on a market beta of 1.0 and $180, a BUY, on my bottom-up 0.60, so the range is $151–180. I lean REDUCE on the market beta, and the note prints both. It becomes a HOLD below about $155. Bear case $131, if Hormuz reopens; bull case $179. My November call was REDUCE at $164.47.",
      fileUrl: "assets/files/exxonmobil-research-report-dec-2026.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/exxonmobil-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "NVIDIA Corporation (NVDA) — Equity Research Report",
      sector: "Technology",
      market: "US",
      featured: true,
      date: "Dec 2026",
      thesis: "My forecasts have not changed since August. The stock fell 41%, so the same numbers now say BUY.",
      rating: "BUY",
      targetPrice: "$197 (+46.0%)",
      impliedValue: "",
      detail: "Q3 FY2027 revenue was $115.8bn, up 103% and 7% above NVIDIA's own guide, and FY2027 is tracking at $423.7bn against the $403.6bn in my model. The stock still fell 41% from my August call: the CEO resigned and was reinstated 11 days later, the delayed 10-Q disclosed SEC, Justice and Commerce investigations and material weaknesses in internal control, and doubts about AI financing hit the sector. I changed nothing in the forecasts or the target multiples, only the price, the 4.99% ten-year, net cash and the share count. Cash flow gives $150.74, P/E $227.53 (22x FY2028) and EV/EBITDA $228.32 (18x); weighted 40/35/25, $197.01, a +46.8% total return with the $1.00 dividend at the $134.93 close on 22 December. The cash-flow leg alone now clears the 11.74% cost of equity. The price needs FY2028 revenue to fall 3.5%; I model +42%. The weak point is the multiples: at the market's 9.4x and 13.9x, fair value is $138, a HOLD. Every $10bn of fines is $0.42 a share; leadership is the risk I can't size. It stays a BUY below about $177. Bear case $115, bull case $207. My August call, REDUCE at $227.98, returned −40.6% against −5.3% for the S&P 500.\n\nUpdate, 31 December 2026: the rating stays BUY and fair value stays $197.01. On 21 December Congress passed the Export Controls Modernization Act of 2026, which has not yet become law. Two parts matter for NVIDIA: a licence, with denial presumed, for the most advanced chips sold to companies headquartered in or owned from China wherever they operate, and Commerce rules within 60 days requiring a licence for cloud access to those chips by the same companies. I have not yet built it into the forecasts. At the $136.67 close on 30 December the expected total return is +44.9%, and fair value could fall by about a quarter, to $152, before the call stops being a BUY at that price.",
      fileUrl: "assets/files/nvidia-research-report-dec-2026.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/nvidia-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Costco Wholesale (COST) — Equity Research Report",
      sector: "Consumer Staples",
      market: "US",
      featured: true,
      date: "Dec 2026",
      thesis: "One of its best quarters, and the price already assumes the Street's earnings. Downgraded from HOLD to REDUCE.",
      rating: "REDUCE",
      targetPrice: "$1,009 (−3.7%)",
      impliedValue: "",
      detail: "Costco's Q1 FY2027 was one of its best: comparable sales up 7.7%, net sales $74.4bn (+12.7%), renewals at a record 92.4%. But 19bp of gross margin came from tariff refunds, and the $30 special dividend ($13.3bn, paid 4 December) took most of the cash that earned interest, so I cut FY2027 interest income by $445m. That gives 8% sales growth and 5% EPS growth: FY2027 EPS $21.64, against $22.92 consensus. Against Walmart, keeping Costco's full premium, P/E gives $989.02 and EV/EBITDA $1,047.70; two-thirds/one-third, $1,008.58, a −3.2% total return with the dividend at the $1,047.70 close on 22 December. Cash flow ($481) gets no weight; at 40% fair value would be $798. The disagreement is earnings, not quality: the price needs FY2027 EPS of $22.73, and at consensus my fair value equals the price, a HOLD. The strongest case against me: if the multiple simply holds for a year, my own EPS growth returns about 9%. My answer is a 1.97% earnings yield against a 4.99% Treasury. Every scenario, bull ($1,021) included, is a REDUCE; bear $806. Below about $1,014 the call becomes a HOLD. My October call, HOLD at $989.11, returned +9.1% with the special dividend while the S&P 500 fell 4.5%: wrong.",
      fileUrl: "assets/files/costco-research-report-dec-2026.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/costco-financial-model-dec-2026.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Caterpillar (CAT) — Equity Research Report",
      sector: "Industrials",
      market: "US",
      featured: true,
      date: "Dec 2026",
      thesis: "Down 45% from its June high, and on cash flow alone the price still needs margins of 30.2% by 2035. Its best year since 2021 was 20.7%.",
      rating: "REDUCE",
      targetPrice: "$479 (−17.5%)",
      impliedValue: "",
      detail: "Caterpillar's third quarter was strong: adjusted EPS of $7.20, up 45%, on sales of $20.7bn, and a backlog that nearly doubled to $78.1bn. I take its power target in full (more than three times 2024 sales by 2030, less $0.7bn in 2027 for the paused Monarch campus) and rate the shares as a cyclical. Cash flow gives $418, the sum of the parts $539 and P/E $542 (16.3x 2028E EPS of $36.11); weighted 50/25/25, $479, a −16.4% total return with the 1.1% dividend at the $581.44 close on 21 December. The gap to brokers is mostly the multiple they pay, not the earnings. The weak point is cash flow, which supplies 80% of the gap: without it I get $541, still a REDUCE, and a slightly richer multiple on top makes it a HOLD. Below about $488 a share the call becomes a HOLD. Bear case $317, bull case $573.\n\nCorrected on 27 December 2026: fair value was first published as $494. A reader asked about the working-capital input, which had no source; Caterpillar's filings support 36% of extra sales, not 15%. The rating did not change, and the model now lists every input that is still an assumption.",
      fileUrl: "assets/files/caterpillar-research-report.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/caterpillar-financial-model.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "ITC Ltd (ITC) — Equity Research Report",
      sector: "Consumer Staples",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-11-05",
      featured: true,
      date: "Nov 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 5 Nov 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Eli Lilly and Company (LLY) — Equity Research Report",
      sector: "Healthcare",
      market: "US",
      featured: true,
      date: "Nov 2026",
      thesis: "My earnings match consensus; the disagreement is the multiple. The price needs Lilly still on ~30x at the end of 2028.",
      rating: "REDUCE",
      targetPrice: "$854 (−39.7%)",
      impliedValue: "",
      detail: "Q3 2026 revenue rose 39% to $24.4bn, Lilly raised its 2026 guide by $5.5bn, and tirzepatide (Mounjaro and Zepbound) is now two-thirds of sales. This is not an earnings disagreement: my FY2027E EPS of $47.02 is within 1% of consensus. It is a multiple one. At the $1,417.54 close on 30 October the stock trades on 30.1x that figure, against a peer median of 16.4x; a line through the peers gives 21.8x for the ~10% growth I forecast at end-2028, and the price needs 29.7x then. FCFF DCF $777 (WACC 8.68%, 3% terminal growth, business development charged at 5% of revenue), P/E exit $895 and EV/EBITDA exit $987, weighted 50/30/20 to $854, a −39.2% total return. The DCF reaches the price only at a 6.22% WACC, or with about 18 extra points of revenue growth a year to 2030. Every scenario is below the price, the bull case ($1,108) included; bear $583.\n\nUpdate, 31 December 2026: the rating stays REDUCE and fair value stays $854. On 7 December Lilly raised its quarterly dividend 15% to $1.99 from the first quarter of 2027, which is the 15% my model already assumed ($7.96 for 2027), and authorised a new $30bn buyback that starts once the roughly $6bn left on the old one is used. Neither changes my forecasts. At the $1,339.25 close on 30 December the expected total return is −35.6%, with $7.96 of dividends over the next twelve months. It becomes a HOLD at about $862 or below.",
      fileUrl: "assets/files/eli-lilly-research-report.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/eli-lilly-financial-model.xlsx",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Larsen & Toubro (LT) — Equity Research Report",
      sector: "Industrials",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-09-16",
      featured: true,
      date: "Sep 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 16 Sep 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Sun Pharmaceutical Industries (SUNPHARMA) — Equity Research Report",
      sector: "Healthcare",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-12-24",
      featured: true,
      date: "Dec 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 24 Dec 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Maruti Suzuki India (MARUTI) — Equity Research Report",
      sector: "Automobiles",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-08-18",
      featured: true,
      date: "Aug 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 18 Aug 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Bajaj Finance (BAJFINANCE) — Equity Research Report",
      sector: "Financials",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-08-07",
      featured: true,
      date: "Aug 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 7 Aug 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Reliance Industries (RELIANCE) — Equity Research Report",
      sector: "Conglomerate",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-12-24",
      featured: true,
      date: "Dec 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 24 Dec 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Hindustan Unilever (HINDUNILVR) — Investment Report",
      sector: "Consumer Staples",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-07-14",
      featured: false,
      date: "Jul 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 14 Jul 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Tata Consultancy Services (TCS) — Equity Research Report",
      sector: "Technology",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-12-24",
      featured: true,
      date: "Dec 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 24 Dec 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "Infosys (INFY) — Equity Research Report",
      sector: "Technology",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-12-24",
      featured: false,
      date: "Dec 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 24 Dec 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "HDFC Bank (HDFCBANK) — Equity Research Report",
      sector: "Financials",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-12-24",
      featured: false,
      date: "Dec 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 24 Dec 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "ICICI Bank (ICICIBANK) — Equity Research Report",
      sector: "Financials",
      market: "India",
      access: "private",              /* full note in PRIVATE/india-notes.json */
      revealAfter: "2027-07-06",
      featured: false,
      date: "Jul 2026",
      thesis: "Full valuation note — rating and price target shared privately until the 12-month embargo lifts.",
      rating: "",
      targetPrice: "",
      impliedValue: "",
      detail: "The full note, with its valuation, price target and the Excel model behind it, is shared privately with recruiters and employers on request. It will be published here with its outcome once its 12-month horizon ends on 6 Jul 2027.",
      fileUrl: "",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "",
      fileLabel2: "Download the model (Excel)",
      thumbnail: ""
    },
    {
      title: "A 5% World — Quarterly Macro, Q4 2026",
      sector: "Macro",
      market: "Macro",
      featured: true,
      date: "Oct 2026",
      thesis: "The US 10-year above 5% is a real-rate shock, not an inflation scare — and it lands hardest on high-multiple compounders, not the index.",
      rating: "",
      targetPrice: "",
      impliedValue: "10-yr 5.12% · TIPS 2.77% · implied ERP 4.20%",
      detail: "Since January the US 10-year is up 94bp, and 84bp of that is real yield: breakevens moved only 10bp. An oil shock (Brent $114 in September, $126–130 in early October) turned the Fed from cutting to hiking, to 3.75–4.00% on 16 September. The S&P 500 at 19.0x forward still clears the bond by 0.14pp, but only if earnings grow 32.8% this year and 16.0% next; on trailing earnings the yield gap is −1.27pp, below every year-end since 2000. Names on 30–45x earnings carry the duration risk: a 25bp rise is worth about −11% at 44x. India imports the shock through a rupee near 95 and ~₹3 lakh crore of foreign selling. Every covered name is mapped to whether the macro supports or pressures its rating; three are flagged (Amazon, JPMorgan and Sun Pharma), none changed.",
      fileUrl: "assets/files/quarterly-macro-q4-2026.pdf",
      fileLabel: "Read the report (PDF)",
      fileUrl2: "assets/files/quarterly-macro-q4-2026-data.xlsx",
      fileLabel2: "Download the data (Excel)",
      thumbnail: ""
    },
    {
      title: "India Import Dependency — Sectoral Overview (FY 2024–25)",
      sector: "Macro",
      market: "Macro",
      featured: true,
      date: "2026",
      thesis: "The structural danger isn't the aggregate bill — it's the concentration of critical inputs in single suppliers.",
      rating: "",
      targetPrice: "",
      impliedValue: "$678.7bn import bill · $241.3bn deficit",
      detail: "Macro study of India's merchandise import dependency across ten sectors — from ~60% edible-oil import dependence to the 2025 fertilizer disruption — with strategic recommendations, built alongside a full Excel analysis workbook.",
      fileUrl: "assets/files/india-import-dependency.pdf",
      fileLabel: "Read the overview (PDF)",
      fileUrl2: "assets/files/india-import-dependency-analysis.xlsx",
      fileLabel2: "Download the analysis (Excel)",
      thumbnail: ""
    }
  ],

  /* --------------------------------------------------------------------
     DEALS — the "Deal Decoded" M&A series, rendered on deals.html.
     - published: ISO date (or UTC date-time) of the LinkedIn post; null keeps
       the deal off the site (draft). A future value is hidden until that moment,
       so a deal can be added when its post is scheduled.
     - status: "Closed" | "Pending" | "Terminated".
     - live: only for pending deals; the daily tracker (data/deal-tracker.json,
       refreshed by .github/workflows/deal-tracker.yml) adds price and spread.
     - keyNumbers: every figure comes from the deal's own model (DEALS/ folder
       on the desk), with the as-of date in asOf.
     -------------------------------------------------------------------- */
  deals: [
    {
      id: "axis-citi-india",
      series: 5,
      published: "2027-01-02T14:00:00Z",
      title: "Axis Bank / Citi India consumer",
      acquirer: "Axis Bank",
      target: "Citi India consumer business",
      market: "India",
      sector: "Banking",
      status: "Closed",
      announced: "2022-03-30",
      closeLabel: "Closed 1 Mar 2023 · integrated Jul 2024",
      size: "₹11,603 cr · all cash",
      hook: "Axis paid 3.5x the capital Citi's India consumer business needs. When Citi sold the same kind of business in Australia and South-East Asia, buyers paid about 1.25x.",
      verdict: "A full price that Axis can earn back, but only through the cost savings. The business alone is worth about ₹10,657 cr; Citi took about half of the synergy value, Axis keeps an NPV of ~₹884 cr and needs ~71% of the expected savings to break even.",
      keyNumbers: [
        { label: "Price / capital required", value: "3.5x" },
        { label: "P/E on recurring PAT", value: "14.1x" },
        { label: "vs Citi's other exits", value: "2.8x" },
        { label: "Synergy value paid to Citi", value: "52%" },
        { label: "NPV to Axis", value: "₹884 cr" },
        { label: "Axis vs Nifty Bank (price)", value: "+12 pts" }
      ],
      asOf: "2026-12-21",
      fileUrl: "assets/files/deal-axis-citi-india.pdf",
      fileLabel: "Read the note + model (PDF) ↗",
      fileUrl2: "assets/files/deal-axis-citi-india-model.xlsx",
      fileLabel2: "Download model (.xlsx)"
    },
    {
      id: "broadcom-vmware",
      series: 4,
      published: "2026-12-29T14:00:00Z",
      title: "Broadcom / VMware",
      acquirer: "Broadcom",
      target: "VMware",
      market: "US",
      sector: "Software",
      status: "Closed",
      announced: "2022-05-26",
      closeLabel: "Closed 22 Nov 2023",
      size: "US$69bn EV · cash + stock · $142.50 or 0.2520 AVGO a share",
      hook: "Broadcom said VMware would deliver about $8.5bn of EBITDA within three years. By my estimate it earned about $19.6bn of operating income in FY2026.",
      verdict: "Rich on the day, cheap in hindsight. The $19.4bn premium was 47% of the promised synergy value and Broadcom's holders kept ~41%; the uplift delivered is ~3.8x the promise, about a 20% after-tax return on the $84.4bn net price (estimates).",
      keyNumbers: [
        { label: "Premium to unaffected", value: "+46%" },
        { label: "EV / NTM EBITDA", value: "15.2x" },
        { label: "Synergy value kept by AVGO", value: "41%" },
        { label: "Uplift delivered vs promised", value: "3.8x" },
        { label: "After-tax return, FY2026 (est.)", value: "20%" },
        { label: "AVGO vs chip index (price)", value: "+403 pts" }
      ],
      asOf: "2026-12-28",
      fileUrl: "assets/files/deal-broadcom-vmware.pdf",
      fileLabel: "Read the note + model (PDF) ↗",
      fileUrl2: "assets/files/deal-broadcom-vmware-model.xlsx",
      fileLabel2: "Download model (.xlsx)"
    },
    {
      id: "union-pacific-norfolk-southern",
      series: 3,
      published: "2026-12-26T14:00:00Z",
      title: "Union Pacific / Norfolk Southern",
      acquirer: "Union Pacific",
      target: "Norfolk Southern (NYSE: NSC)",
      market: "US",
      sector: "Railroads",
      status: "Pending",
      announced: "2025-07-29",
      closeLabel: "STB decision expected H2 2027",
      size: "US$85bn EV · cash + stock · 1 UNP share + $88.82",
      hook: "Norfolk Southern's holders gain about $14.6bn from this deal. Union Pacific's holders gain about $3.0bn.",
      verdict: "A full price for an asset that can't be built, only bought. UNP keeps about 17% of the synergy value and needs ~79% of the $2.0bn net synergies to break even; NSC holders keep most of the value and UNP holders carry the regulatory risk.",
      keyNumbers: [
        { label: "Premium to unaffected", value: "+23%" },
        { label: "EV / LTM EBITDA", value: "15.0x" },
        { label: "Synergy value kept by UNP", value: "17%" },
        { label: "NPV to UNP", value: "+$3.0bn" },
        { label: "Break-even delivery", value: "79%" },
        { label: "Arb spread, annualised", value: "19%" }
      ],
      asOf: "2026-12-24",
      live: { ticker: "NSC" },
      fileUrl: "assets/files/deal-union-pacific-norfolk-southern.pdf",
      fileLabel: "Read the note + model (PDF) ↗",
      fileUrl2: "assets/files/deal-union-pacific-norfolk-southern-model.xlsx",
      fileLabel2: "Download model (.xlsx)"
    },
    {
      id: "sun-pharma-organon",
      series: 2,
      published: "2026-10-29",
      title: "Sun Pharma / Organon",
      acquirer: "Sun Pharma",
      target: "Organon (NYSE: OGN)",
      market: "India → US",
      sector: "Pharma",
      status: "Closed",
      announced: "2026-04-27",
      closeLabel: "Closed 11 Dec 2026",
      size: "US$11.75bn EV · all cash · $14.00 a share",
      hook: "Organon's own banker valued it at $6.80–13.90 a share. Sun is paying $14.00.",
      verdict: "A cheap multiple and a full price. Organon's shareholders won the auction; on management's plan Sun keeps about a fifth of its guided synergies and needs ~82% of the $350m to break even.",
      keyNumbers: [
        { label: "Premium to unaffected", value: "+103%" },
        { label: "EV / LTM EBITDA", value: "6.3x" },
        { label: "Synergy value kept by Sun", value: "20%" },
        { label: "NPV to Sun", value: "+$361m" },
        { label: "Break-even delivery", value: "82%" },
        { label: "EPS accretion FY28, reported", value: "+12%" }
      ],
      asOf: "2026-10-28",
      fileUrl: "assets/files/deal-sun-pharma-organon.pdf",
      fileLabel: "Read the note + model (PDF) ↗",
      fileUrl2: "assets/files/deal-sun-pharma-organon-model.xlsx",
      fileLabel2: "Download model (.xlsx)"
    },
    {
      id: "hdfc-ltd-hdfc-bank",
      series: 1,
      published: "2026-10-24",
      title: "HDFC Ltd into HDFC Bank",
      acquirer: "HDFC Bank",
      target: "HDFC Ltd",
      market: "India",
      sector: "Banking",
      status: "Closed",
      announced: "2022-04-04",
      closeLabel: "Closed 1 Jul 2023",
      size: "~US$40bn · all stock · 42 for 25",
      hook: "A 3.25% premium. Since the announcement HDFC Bank has returned +1.6%; Nifty Bank +49%.",
      verdict: "A fair price for a deal the regulator made expensive in its first years. Since then, neither set of shareholders has been paid for it.",
      keyNumbers: [
        { label: "Premium paid", value: "+3.25%" },
        { label: "Value to HDFC Ltd holders", value: "₹14,472 cr" },
        { label: "CRR/SLR bill, PV", value: "₹6,415 cr" },
        { label: "HDFC Bank TSR", value: "+1.6%" },
        { label: "Nifty Bank", value: "+49.4%" },
        { label: "ROE, pro forma → now", value: "14.9% → 13.5%" }
      ],
      asOf: "2026-10-19",
      fileUrl: "assets/files/deal-hdfc-ltd-hdfc-bank.pdf",
      fileLabel: "Read the note + model (PDF) ↗",
      fileUrl2: "assets/files/deal-hdfc-ltd-hdfc-bank-model.xlsx",
      fileLabel2: "Download model (.xlsx)"
    }
  ],

  /* --------------------------------------------------------------------
     TOOLS & LIVE TERMINALS — interactive apps. status: "live" | "building".
     Live tools need url; building slots may leave url "".
     -------------------------------------------------------------------- */
  tools: [
    {
      name: "Meridian",
      status: "live",
      url: "https://debjitmukherjee.com/meridian/",
      type: "VALUATION + MACRO",
      summary: "A sentiment-adjusted valuation tool — blends fundamental fair value with a market-sentiment overlay across four markets, plus a macro-backdrop dashboard (inflation, growth, policy rates, FX).",
      features: [
        "Blends fundamental fair value with a live market-sentiment overlay",
        "Covers four markets side by side",
        "Standalone macro-backdrop dashboard — inflation, growth, policy rates, FX"
      ]
    },
    {
      name: "MarketPulse",
      status: "live",
      url: "https://debjitmukherjee.com/marketpulse/",
      type: "MONITOR + SIM + RISK",
      summary: "A global index monitor with a Monte Carlo simulator, portfolio backtester, and risk suite (correlation matrix, rolling volatility, historical VaR) — all computed in the browser.",
      features: [
        "Global index monitor across major markets",
        "Monte Carlo simulator for portfolio-path stress-testing",
        "Backtester plus a risk suite — correlation matrix, rolling volatility, historical VaR"
      ]
    },
    {
      name: "Ledger",
      status: "live",
      url: "https://debjitmukherjee.com/ledger/",
      type: "TRACK RECORD",
      summary: "A public, self-updating track record of every research call published — return since call, alpha vs benchmark, hit rate, upcoming earnings. Losers shown as prominently as winners; Indian calls appear once they are a year old.",
      features: [
        "Self-updating track record of every call published",
        "Return since call and alpha vs. benchmark, side by side",
        "Hit rate and upcoming earnings tracked live",
        "Losers shown as prominently as winners — no survivorship bias"
      ]
    },
    {
      name: "Abacus",
      status: "live",
      url: "https://debjitmukherjee.com/abacus/",
      type: "TOOLKIT",
      summary: "The analyst's toolkit — six calculators (DCF with sensitivity heatmap, comps, Black-Scholes options, bond math, WACC/CAPM, SIP/compounding) computed live client-side.",
      features: [
        "Six calculators: DCF with a sensitivity heatmap, comps, Black-Scholes options, bond math, WACC/CAPM, SIP/compounding",
        "Every calculation runs client-side — nothing leaves the browser"
      ]
    },
    {
      name: "Tenline",
      status: "live",
      url: "https://debjitmukherjee.com/tenline/",
      type: "FUNDAMENTALS",
      summary: "Ten years of any S&P 500 company's fundamentals — revenue, margins, FCF, ROIC, share count — charted straight from SEC filings. Ten years, ten lines, no narrative.",
      features: [
        "Ten years of fundamentals for any S&P 500 company",
        "Revenue, margins, FCF, ROIC and share count, charted straight from SEC filings",
        "No narrative overlay — just the ten lines"
      ]
    },
    {
      name: "Coverage Board",
      status: "live",
      url: "https://debjitmukherjee.com/fundamentals",
      type: "COVERAGE FUNDAMENTALS",
      summary: "The 13 US companies I rate, side by side from their latest two 10-Ks: growth, margins, EPS, free cash flow, capex, return on equity and share count. Data: Thurro; every figure links to its filing.",
      features: [
        "All 13 rated US companies in one sortable table",
        "Capex, free cash flow and margins from each company's last two 10-Ks",
        "Data: Thurro, with every input linked to the filing it came from"
      ]
    },
    {
      name: "Tenor",
      status: "live",
      url: "https://debjitmukherjee.com/tenor/",
      type: "RATES + CREDIT",
      summary: "The rates desk on one page: the US Treasury curve and its inversions since 2000, implied forwards, real yields and breakevens, the policy rate and credit spreads, refreshed every weekday from public data.",
      features: [
        "Today's Treasury curve against a week, a month, a year and five years ago, with a replay of any day since 2000",
        "Every 10Y−2Y and 10Y−3M inversion since 2000, with start, end, length and depth",
        "Real yields, breakevens and high-yield and investment-grade credit spreads with percentiles"
      ]
    },
    {
      name: "Covenant",
      status: "live",
      url: "https://debjitmukherjee.com/covenant/",
      type: "CREDIT STRESS",
      summary: "Build a company's debt stack, then break it: covenant tests, liquidity and the maturity wall under EBITDA and rate shocks, and a recovery waterfall that finds the fulcrum security. Runs entirely in the browser.",
      features: [
        "Editable debt stack with leverage through each tranche and maintenance covenants",
        "Five-year stress projection and a breach grid across EBITDA and rate shocks",
        "Distressed value, absolute-priority waterfall and recovery by tranche"
      ]
    },
    {
      name: "Redline",
      status: "live",
      url: "https://debjitmukherjee.com/redline/",
      type: "FILING ANALYSIS",
      summary: "Read a 10-K section or earnings-call transcript like an analyst: tone, readability and forward-looking language, plus a sentence-level redline of what changed year on year. The text never leaves your browser.",
      features: [
        "Finance-specific tone and readability scores, and the most negative passages",
        "Year-on-year redline of risk factors: added, removed and rewritten sentences",
        "Every formula sourced to the academic literature it comes from"
      ]
    }
  ],

  /* --------------------------------------------------------------------
     RESEARCH ACCESS — the request page for the private Indian notes
     (access.html, rendered by js/access.js).
     - formAction / fields: the Google Form "Research access requests
       (website)" in your Google account that receives each request, and its
       field ids. Google emails you on every request; share the Drive folder
       "India Research Pack (private)" with the email given. Change these
       only if you make a new form.
     - facts: statements shown to every requester. The holdings fact is
       dated: if you buy shares in a covered company, update it (and the
       note) before sharing that note, and change the date. A fact with
       needsConfirming: true stays hidden until you check it is true and set
       confirmed: true.
     - terms: what the requester agrees to. If you change them, change
       termsVersion too, so each request records the version agreed to.
     -------------------------------------------------------------------- */
  access: {
    formAction: "https://docs.google.com/forms/d/e/1FAIpQLSf90-LrEAQgzzmOn6ugR0adsnt__piiA44GgiLkL5j9A7z2YA/formResponse",
    fields: {
      name: "entry.203199067", email: "entry.1788100854", firm: "entry.577196572", role: "entry.2114480373",
      linkedin: "entry.1042752667", notes: "entry.918227060", message: "entry.2080916818",
      terms: "entry.2085524100", source: "entry.1914732434"
    },
    termsVersion: "1.0 (13 Nov 2026)",
    responseTime: "I read every request myself and reply within two working days. If I share the notes, you will get a Google Drive invitation at the email you give.",
    facts: [
      { text: "I am Debjit Mukherjee, a second-year undergraduate on the B.Com (Honours & Research) programme at Amity University Kolkata, expected to graduate in 2029." },
      { text: "I am not registered with the Securities and Exchange Board of India (SEBI) as a research analyst or an investment adviser, and I am not registered with any other financial regulator." },
      { text: "The notes are student work. I prepared them myself from public information: company filings, results announcements, exchange data and published market prices. I did not use any non-public information." },
      { text: "Each rating and price target is the output of my own valuation model on the date of the note. It is not updated after publication unless the note says so, and it may now be out of date." },
      { text: "None of this is investment advice, a recommendation to buy, sell or hold any security, or an offer of any kind." },
      { text: "Every target is set on a 12-month horizon. None of the Indian calls is a year old yet, so their returns so far are early readings, not evidence of accuracy." },
      { text: "Each note is published in full on my website, with its outcome, once its 12-month horizon ends. Until then it is shared only privately, one person at a time." },
      { text: "As of 13 Nov 2026, I hold no shares in any company covered in these notes. My only investments are units in HDFC Mutual Fund schemes. HDFC Mutual Fund is run by HDFC Asset Management Company, a separate company from HDFC Bank, and I do not choose which stocks those schemes hold, so they may include companies covered here.", needsConfirming: true, confirmed: true },
      { text: "I have never been paid by any company covered in these notes, and I do not work for or advise any of them.", needsConfirming: true, confirmed: true }
    ],
    terms: [
      { title: "Purpose", text: "You are asking for these materials only to assess me for a job, an internship, or an academic or professional purpose of the same kind." },
      { title: "Keep them private", text: "You will not publish, post, forward or share the materials, or quote them in public, beyond the people at your firm involved in assessing me." },
      { title: "No investment use", text: "You will not use the materials, or let anyone use them, as a basis for buying, selling or holding any security, or for advising anyone else to." },
      { title: "No reliance", text: "The materials are provided as they are. They may contain errors, I give no warranty about them, and I accept no responsibility for any use of them." },
      { title: "Accurate details", text: "The details you give below are true, and you are asking in a professional capacity." },
      { title: "Access can be withdrawn", text: "I decide whether to share the materials, and I may withdraw access at any time. If I ask, you will delete any copies you have made." }
    ],
    privacy: "What I collect: the details in this form. Why: only to confirm who you are, reply to you and share the notes you ask for. Where it is kept: in a Google Form and its responses, in my own Google account. Who sees it: only me; I do not sell or share it. How long: until I have dealt with your request, and no more than 12 months after that. This site also uses Google Analytics for anonymous page-view counts (advertising features and Google signals are off); sending this form tells Analytics only how many notes you asked for, never your details. You can ask me to delete it at any time by emailing debjit.mukherjee.office@gmail.com."
  },

  /* --------------------------------------------------------------------
     WORKBENCH — the in-site calculators on lab.html (built in js/lab.js).
     Only the card text lives here: name, type and summary. id must match
     the calculator's id in lab.js (rdcf, lbo, merger, arb, ff, hurdle).
     -------------------------------------------------------------------- */
  workbench: [
    { id: "rdcf",   name: "Priced In",      type: "REVERSE DCF",
      summary: "Runs a DCF backwards: given today's price, it solves for the revenue growth the market is already paying for." },
    { id: "lbo",    name: "Paper LBO",      type: "LEVERAGED BUYOUT",
      summary: "Entry multiple, leverage, a cash sweep and an exit: IRR, money multiple, a debt schedule and where the return came from." },
    { id: "merger", name: "Merger Math",    type: "ACCRETION / DILUTION",
      summary: "Pro-forma EPS for a cash-and-stock deal, and the synergies it needs to break even." },
    { id: "arb",    name: "Spread",         type: "MERGER ARBITRAGE",
      summary: "Turns a deal spread into an annualised return and the market's implied odds of closing. Pre-filled from the live tracker." },
    { id: "ff",     name: "Football Field", type: "VALUATION SUMMARY",
      summary: "Build the pitch-book chart: every method as a range, the price through it, the weighted blend. Downloads as an image." },
    { id: "hurdle", name: "The Hurdle",     type: "RATING ENGINE",
      summary: "The rule behind every rating here: expected total return against the bond yield, and the prices at which the rating flips." }
  ],

  /* --------------------------------------------------------------------
     PIPELINE — upcoming coverage, shown as ghost cards under the library.
     tag: short mono label e.g. "IN BUILD" | "QUEUED" | "SCHEDULED".
     -------------------------------------------------------------------- */
  pipeline: [
    { label: "US · S&P 500 · Queued", title: "Next US name",
      summary: "Sector chosen for variety against existing coverage.", tag: "QUEUED" },
    { label: "India · Nifty 50 · Queued", title: "Next India name",
      summary: "Sector chosen for variety against existing coverage.", tag: "QUEUED" },
    { label: "Thematic · Macro · Q1 2027", title: "Quarterly macro report",
      summary: "The next seasonal deep-dive (India), tied back to the coverage universe.", tag: "SCHEDULED" }
  ],

  /* --------------------------------------------------------------------
     CREDENTIALS & CERTIFICATIONS — badge/progress list.
     progress: 0–100 (drawn as a small bar) or null to hide the bar.
     -------------------------------------------------------------------- */
  credentials: [
    {
      name: "CFA Program — Level I",
      issuer: "CFA Institute",
      status: "Candidate — target 2027",
      progress: null,
      detail: "Registered Level I candidate studying alongside the degree, with a 2027 exam target."
    },
    {
      name: "Discounted Cash Flow (DCF) Modelling",
      issuer: "Coursera",
      status: "Completed Jan 2026",
      progress: 100,
      detail: "Course covering full DCF construction: free cash flow forecasting, WACC derivation, terminal value and sensitivity analysis."
    },
    {
      name: "Finance Certificate",
      issuer: "SmartEd Innovations (STEM.org accredited; Skill India & NSDC recognised)",
      status: "Completed May 2026",
      progress: 100,
      detail: "Accredited finance program recognised under Skill India and NSDC."
    },
    {
      name: "National Financial Literacy Quiz 2026 — College Round",
      issuer: "NISM (an SEBI initiative)",
      status: "Participant 2026",
      progress: 100,
      detail: "College-round participant in NISM's National Financial Literacy Quiz, an initiative of SEBI."
    },
    {
      name: "Virtual Job Simulations — 9 completed",
      issuer: "Forage",
      status: "2025 – 2026",
      progress: 100,
      detail: "Completed nine bank and asset-manager simulations: J.P. Morgan (Investment Banking), Citi (Investment Banking), Bank of America (Investment Banking), Goldman Sachs (Risk), Vista Equity Partners (Private Equity), Fidelity International (Investment Management), PGIM (Fixed Income), Lloyd's, and Operations."
    }
  ],

  /* --------------------------------------------------------------------
     SKILLS — two flat lists of short strings.
     -------------------------------------------------------------------- */
  skills: {
    technical: [
      "Financial Modelling",
      "DCF Valuation",
      "Excess-Return (Bank) Valuation",
      "Equity Research & Report Writing",
      "Financial Statement & Ratio Analysis",
      "Forecasting & Sensitivity Analysis",
      "Peer Comparables",
      "Microsoft Excel (advanced)",
      "TallyPrime"
    ],
    soft: [
      "Analytical Thinking",
      "Problem Solving",
      "Written & Verbal Communication",
      "Team Leadership",
      "Event & Budget Management"
    ]
  }
};
