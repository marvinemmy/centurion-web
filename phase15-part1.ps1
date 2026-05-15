# Phase 15 Part 1: Categories + Articles 1-5
$wpBase = "https://marcusvance.com/wp-json"
$creds = "admin@marcusvance.com:61l0 GtUA FTPj skno XtH8 qov3"
$b64 = [Convert]::ToBase64String([System.Text.Encoding]::ASCII.GetBytes($creds))
$tmpFile = [System.IO.Path]::GetTempFileName() + ".json"

function Invoke-WP {
    param($method, $path, $body)
    $curlArgs = @("-s", "-X", $method, "$wpBase$path", "-H", "Authorization: Basic $b64")
    if ($body) {
        [System.IO.File]::WriteAllText($tmpFile, $body, (New-Object System.Text.UTF8Encoding($false)))
        $curlArgs += @("-H", "Content-Type: application/json", "--data-binary", "@$tmpFile")
    }
    return (& curl.exe @curlArgs) | ConvertFrom-Json
}

function Get-OrCreate-Category {
    param($name, $slug)
    $cats = Invoke-WP "GET" "/wp/v2/categories?slug=$slug"
    if ($cats -and $cats.Count -gt 0) { Write-Host "  Exists: [$($cats[0].id)] $name"; return [int]$cats[0].id }
    $cat = Invoke-WP "POST" "/wp/v2/categories" (@{name=$name;slug=$slug} | ConvertTo-Json)
    Write-Host "  Created: [$($cat.id)] $name"; return [int]$cat.id
}

function Publish-Post {
    param($title, $content, $excerpt, [int[]]$cats)
    $payload = [ordered]@{title=$title;content=$content;excerpt=$excerpt;status="publish";categories=$cats}
    $body = $payload | ConvertTo-Json -Depth 5
    $r = Invoke-WP "POST" "/wp/v2/posts" $body
    if ($r.id) { Write-Host "[OK] [$($r.id)] $title`n     $($r.link)" }
    else { Write-Host "[FAIL] $title`n       $($r | ConvertTo-Json -Compress)" }
    Start-Sleep -Milliseconds 600
}

Write-Host "=== Creating Categories ==="
$catBiz  = Get-OrCreate-Category "Business" "business"
$catMkt  = Get-OrCreate-Category "Marketing" "marketing"
$catFin  = Get-OrCreate-Category "Finance" "finance"
$catLead = Get-OrCreate-Category "Leadership" "leadership"
$catEdu  = Get-OrCreate-Category "Online Education" "online-education"
Write-Host "Biz=$catBiz Mkt=$catMkt Fin=$catFin Lead=$catLead Edu=$catEdu"

# Save for Part 2
@{catBiz=$catBiz;catMkt=$catMkt;catFin=$catFin;catLead=$catLead;catEdu=$catEdu} | ConvertTo-Json | Out-File "$env:TEMP\mv_cats.json" -Encoding utf8
Write-Host ""
Write-Host "=== Publishing Articles 1-5 ==="

# ---------- Article 1 ----------
$t1 = "The 7 Business Skills Every Entrepreneur Must Master"
$e1 = "Before you launch your next venture, master these 7 essential business skills. They are the foundation of every successful entrepreneur."
$c1 = @'
<h2>The Foundation Every Business Owner Needs</h2>
<p>Most entrepreneurs fail not because of bad ideas, but because they lack the fundamental skills to execute them. Certain core competencies separate those who build lasting businesses from those who close their doors within two years.</p>

<h2>1. Financial Literacy: Reading the Numbers That Matter</h2>
<p>You do not need to be an accountant, but you must understand your numbers. Cash flow, gross margin, burn rate, LTV, CAC are the vital signs of your business. A business can be profitable on paper and still go bankrupt from poor cash flow management. Know your numbers weekly, not quarterly.</p>

<h2>2. Sales and Negotiation: The Art of Getting to Yes</h2>
<p>Sales is not manipulation. It is communication with a purpose. Every founder must be able to sell to customers, investors, employees, and partners. The best salespeople do not pitch features. They uncover pain, then position their solution as the obvious answer.</p>

<h2>3. Marketing Fundamentals: Getting Your Message to the Right People</h2>
<p>Marketing is not about spending money on ads. It is about having a clear message that resonates with a specific audience. Master positioning, copywriting, and channel selection before you worry about tactics. Strategy without execution is fantasy; execution without strategy is waste.</p>

<h2>4. Leadership and Team Building: You Cannot Scale Alone</h2>
<p>At some point, your growth depends entirely on your ability to attract, develop, and retain talented people. Leadership is not about having authority. It is about creating clarity: clear vision, clear expectations, clear feedback.</p>

<h2>5. Strategic Thinking: Playing Chess While Others Play Checkers</h2>
<p>Tactics win battles. Strategy wins wars. The best entrepreneurs constantly ask why and so what about every decision. Think in systems, and always be two or three moves ahead.</p>

<h2>6. Adaptability: How to Pivot Without Panicking</h2>
<p>Markets change. Technologies disrupt. Customer preferences shift. Stay close to your customers, run small experiments, and never fall in love with your first version of anything.</p>

<h2>7. Digital Literacy: Leveraging Technology for Competitive Advantage</h2>
<p>You must understand the digital tools and platforms that drive modern business: how to evaluate software, automate repetitive tasks, use data analytics, and stay current with AI. The businesses winning right now are leveraging technology to do more with less.</p>

<h2>Build These Skills, Build Your Business</h2>
<p>Every single one of these competencies can be learned with the right training and practice. At Marcus Vance, we have built a curriculum around exactly these skills, taught by practitioners who have applied them in the real world. <a href="https://marcusvance.com/formations">Explore our course catalog</a> and start building your foundation today.</p>
'@
Publish-Post $t1 $c1 $e1 @($catBiz)

# ---------- Article 2 ----------
$t2 = "How to Build a 6-Figure Online Business: The Complete Roadmap"
$e2 = "Building a profitable online business is not luck. It is a system. Here is the complete roadmap used by successful digital entrepreneurs to reach consistent 6-figure revenue."
$c2 = @'
<h2>The Online Business Revolution Is Still in Its Early Stages</h2>
<p>Despite what you may have heard, the window to build a profitable online business has not closed. The infrastructure, tools, and audiences available today make it easier than at any point in history. What has changed is the bar: success now requires strategy, not just participation.</p>

<h2>Step 1: Choose a Proven Business Model</h2>
<p>The biggest mistake new online entrepreneurs make is trying to invent a business model instead of selecting from proven ones:</p>
<ul>
<li><strong>Service business (consulting/freelancing):</strong> Fastest path to first income. High margin, low overhead. The downside: your income is capped by your time.</li>
<li><strong>Online courses and digital products:</strong> Build once, sell many times. Excellent margins, passive income potential. Requires audience or marketing investment upfront.</li>
<li><strong>Coaching and mentoring:</strong> High ticket, high touch. Works well if you have demonstrable results. $500 to $5,000 per client is common.</li>
</ul>

<h2>Step 2: Nail Your Niche and Positioning</h2>
<p>Generalists compete on price. Specialists command premiums. Your positioning answers three questions: Who do you serve? What specific problem do you solve? Why should they choose you over every alternative? When you can answer all three clearly, your marketing almost writes itself.</p>

<h2>Step 3: Build a Minimum Viable Audience</h2>
<p>You do not need 100,000 followers to make your first $100,000. You need 100 people who trust you. Focus on depth before breadth. Build through consistent content on one platform, direct outreach to ideal prospects, and leveraging other people's audiences through partnerships.</p>

<h2>Step 4: Validate Before You Build</h2>
<p>The most expensive mistake in online business is spending months building something nobody wants. Before investing significant time in creating a product, validate demand. Get people to pay you, even a deposit, before the product exists. Real validation is someone handing you money. Everything else is a hypothesis.</p>

<h2>Step 5: Master One Marketing Channel</h2>
<p>Pick one channel, go deep, and stay until you have mastered it. Email marketing remains the highest-converting channel for most online businesses. Your email list is an asset you own. Build it from day one, nurture it consistently, and monetize it strategically.</p>

<h2>Step 6: Build Systems and Automate</h2>
<p>Scaling from $50K to $100K requires replacing you doing everything with systems. Map your customer journey from first touch to payment to delivery. Identify every step that could be automated or delegated. Invest in that infrastructure before you feel like you need it.</p>

<h2>The Path Is Clear. Are You Ready to Walk It?</h2>
<p>Building a 6-figure online business is about executing the right strategy with consistent effort. Most people overestimate what they can do in 3 months and underestimate what they can do in 3 years. <a href="https://marcusvance.com/formations">Explore our business and entrepreneurship courses</a> to accelerate your path.</p>
'@
Publish-Post $t2 $c2 $e2 @($catBiz)

# ---------- Article 3 ----------
$t3 = "Marketing Psychology: Why People Buy and How to Use It Ethically"
$e3 = "Understanding the psychology behind purchasing decisions is the most valuable marketing skill you can develop. Here is what the research actually says about why people buy."
$c3 = @'
<h2>The Decision Is Made Before the Logic Kicks In</h2>
<p>By the time a prospect consciously evaluates your offer, they have already made an emotional decision. The rational justification comes after. Understanding this will fundamentally change how you approach marketing.</p>

<h2>People Buy Outcomes, Not Features</h2>
<p>Nobody buys a drill because they want a drill. They buy it because they want a hole. Nobody buys an online course because they want videos to watch. They buy it because they want the transformation. Your marketing fails when it leads with features instead of outcomes. "12 hours of video content" is a feature. "Land your first $10,000 client in 60 days" is an outcome. Always lead with the transformation.</p>

<h2>The Pain Principle: Losses Loom Larger Than Gains</h2>
<p>Behavioral economics has proven consistently that people are more motivated to avoid losses than to acquire equivalent gains. When writing copy, frame the cost of inaction. What does it cost your prospect to stay exactly where they are? What opportunity is passing them by? Done ethically, meaning it is true, this reframe dramatically increases conversion rates.</p>

<h2>Social Proof: We Look to Others in Uncertainty</h2>
<p>When we are unsure what to do, we look at what other people are doing. This is why testimonials, case studies, and reviews work so powerfully. Use social proof strategically: show results from customers who resemble your target prospect, be specific rather than vague, and let customers tell the story in their own words.</p>

<h2>Authority and Credibility: Expertise Still Matters</h2>
<p>People defer to experts. Credentials, track records, media appearances, and case studies significantly increase conversion. You establish authority through demonstrated competence. Publish valuable content consistently, cite your results, be specific and honest about what you know.</p>

<h2>Scarcity and Urgency: The Power of Now</h2>
<p>When something is limited or time-sensitive, we want it more. Only use urgency and scarcity when they are real. A deadline that is not real is a lie, and audiences have become increasingly skilled at detecting it. Real scarcity, an actual cohort with limited enrollment or a genuine price increase date, is both ethical and effective.</p>

<h2>Reciprocity: Give Before You Ask</h2>
<p>When someone does something valuable for us, we feel a social obligation to reciprocate. Provide genuinely useful value for free, and your audience will be far more receptive when you make an offer. Give your best thinking away for free. The people who convert are the ones who experience your value firsthand and want more.</p>

<h2>Putting Psychology to Work</h2>
<p>Great marketing helps the right people recognize that a solution exists for their problem, understand why your solution is the right fit, and take action when they are ready. Our <a href="https://marcusvance.com/formations">marketing courses</a> cover everything from fundamental strategy to advanced conversion optimization.</p>
'@
Publish-Post $t3 $c3 $e3 @($catMkt)

# ---------- Article 4 ----------
$t4 = "Real Estate Investing for Beginners: Your First Steps to Building Wealth Through Property"
$e4 = "Real estate has created more millionaires than almost any other investment vehicle. Here is what beginners actually need to know before buying their first property."
$c4 = @'
<h2>Why Real Estate Remains One of the Best Wealth-Building Vehicles</h2>
<p>Despite higher interest rates and market cycles, real estate continues to deliver long-term wealth for those who approach it strategically. Property provides cash flow, appreciation, tax advantages, and leverage: four wealth-building mechanisms that most other investments do not offer simultaneously.</p>

<h2>Understand the Different Investment Strategies</h2>
<ul>
<li><strong>Buy and hold (rental properties):</strong> Purchase a property, rent it out, and build equity over time. Returns come from both monthly cash flow and appreciation.</li>
<li><strong>Fix and flip:</strong> Buy undervalued properties, renovate them, and sell for a profit. Higher risk, higher potential short-term returns, but requires renovation expertise.</li>
<li><strong>House hacking:</strong> Live in one unit of a multi-family property while renting out the others. Your tenants essentially pay your mortgage.</li>
<li><strong>REITs:</strong> Invest in real estate through the stock market without owning physical property. Lower barrier to entry, but less control.</li>
</ul>

<h2>The Numbers That Determine a Good Deal</h2>
<ul>
<li><strong>Cap rate:</strong> Net operating income divided by purchase price. Know what cap rates are typical in your target market.</li>
<li><strong>Cash-on-cash return:</strong> Annual pre-tax cash flow divided by total cash invested. This tells you how hard your money is working, accounting for your financing structure.</li>
<li><strong>The 1% rule:</strong> Can monthly rent equal at least 1% of purchase price? Use it as a directional guide, not an absolute filter.</li>
</ul>

<h2>Common Beginner Mistakes to Avoid</h2>
<ul>
<li><strong>Underestimating expenses:</strong> Plan for vacancy (8 to 10%), maintenance (1 to 1.5% of property value annually), property management (8 to 12% of rent), insurance, and taxes.</li>
<li><strong>Buying in the wrong location:</strong> Location determines tenant quality, appreciation potential, and liquidity. Cheap properties in declining markets often remain cheap for a reason.</li>
<li><strong>Neglecting due diligence:</strong> Always get a professional inspection before closing. Know the roof age, HVAC condition, and plumbing state before you are locked in.</li>
<li><strong>Over-leveraging:</strong> Maintain at least 6 months of operating expenses as reserves at all times.</li>
</ul>

<h2>Your 90-Day Action Plan</h2>
<ol>
<li>Choose one market and one strategy. Master that combination before branching out.</li>
<li>Analyze 50 to 100 deals in your target market to develop intuition for what a good deal looks like.</li>
<li>Build your team: an investor-friendly real estate agent, a mortgage broker familiar with investment loans, a property manager, and a reliable contractor.</li>
<li>Get your financing pre-qualified. Know your purchasing power before you make offers.</li>
</ol>
<p>Real estate is a skill-based discipline. <a href="https://marcusvance.com/formations">Our real estate and finance courses</a> give you structured learning with real-world case studies to accelerate your path to your first investment.</p>
'@
Publish-Post $t4 $c4 $e4 @($catFin)

# ---------- Article 5 ----------
$t5 = "Financial Intelligence: The Money Mindset That Separates the Wealthy from Everyone Else"
$e5 = "Financial intelligence is not about income. It is about how you think about money. Here are the core principles that separate those who build wealth from those who stay stuck."
$c5 = @'
<h2>Why Income Is Not the Answer</h2>
<p>Most people believe that if they just earned more money, their financial problems would be solved. Studies of lottery winners and professional athletes consistently prove otherwise: roughly 70% of lottery winners are broke within 5 years. The problem is not income. It is the thinking patterns and frameworks that determine what happens to money once it arrives.</p>

<h2>The Cashflow Quadrant: Understanding How Money Actually Works</h2>
<p>Most people earn money in one of four ways: as an Employee (trading time for wages), Self-employed (trading time for fees), Business owner (systems produce income), or Investor (capital produces income). The wealthy concentrate income in the B and I quadrants. E and S income stops when you stop working. B and I income continues whether or not you show up.</p>

<h2>Assets vs. Liabilities: The Critical Distinction</h2>
<p>An asset puts money in your pocket. A liability takes money out. Most people spend their lives accumulating liabilities while calling them assets. Your personal residence, in most cases, is not an asset. A rental property that generates positive cash flow is an asset. Financial intelligence means buying assets first. The assets then fund your lifestyle.</p>

<h2>The Tax Code Was Written for Business Owners</h2>
<p>Employees pay income tax on every dollar before they see it. Business owners deduct legitimate business expenses before calculating taxable income. This single difference accounts for a significant portion of the wealth gap between employees and business owners. Learning the legal ways to reduce your tax burden is one of the highest-return activities available to you.</p>

<h2>Good Debt vs. Bad Debt</h2>
<p>Bad debt funds consumption: credit cards, car loans, personal loans. Good debt funds income-producing assets. A mortgage on a rental property that cash flows positively after debt service is good debt. Your tenant is paying down your loan. The wealthy use leverage strategically; the financially unintelligent use it accidentally.</p>

<h2>Building Your Financial Intelligence Framework</h2>
<ol>
<li>Track your net worth quarterly. What you measure, you manage.</li>
<li>Build a 6-month emergency fund before investing. Investing without a safety net forces panic selling at the worst times.</li>
<li>Eliminate bad debt aggressively. Start with the highest interest rate and work down.</li>
<li>Invest consistently, regardless of market conditions. Dollar-cost averaging removes emotion from investment decisions.</li>
<li>Never stop learning. Every dollar invested in financial education returns multiples over a lifetime.</li>
</ol>
<p>Financial intelligence is a competitive advantage that compounds over decades. <a href="https://marcusvance.com/formations">Our finance and investing courses</a> provide the structured framework to build yours systematically.</p>
'@
Publish-Post $t5 $c5 $e5 @($catFin)

Write-Host "`n=== Part 1 Complete: Articles 1-5 ==="
Remove-Item $tmpFile -Force -ErrorAction SilentlyContinue
