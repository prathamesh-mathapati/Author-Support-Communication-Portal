const BOOKLEAF_KNOWLEDGE_BASE = `
Company Overview:
- BookLeaf Publishing is a self-publishing company operating in India and the US.
- Packages: Standard Free (no upfront cost) and Bestseller Breakthrough (premium, paid package).
- In-house printing facility and warehouse are in Delhi. Print partners: Repro India and Epitome Books.

Royalty Policy:
- 80/20 split: 80% net profit to author, 20% to BookLeaf.
- Net profit = MRP minus printing cost, platform commission (Amazon/Flipkart), and shipping charges.
- Calculated quarterly and paid within 45 days of quarter ending.
- Minimum payout threshold: Rs 1,000. Below Rs 1,000 rolls over to next quarter.
- Paid via direct bank transfer to linked account in author dashboard.

ISBN Policy:
- Unique ISBN assigned by BookLeaf under BookLeaf imprint.
- If author wants own imprint, they must obtain independently.
- ISBN errors (duplicate, wrong book linked) are High/Critical priority and escalated to production (48-hour resolution timeline).

Printing & Quality:
- Standard print turnaround: 5-7 business days from order confirmation.
- Defective copies (misprints, binding, color) get a 100% free reprint after photo verification.

Distribution & Availability:
- Channels: Amazon India, Flipkart, Amazon US, Amazon UK, BookLeaf Store.
- Goes live in 7-10 business days after publication.
- "Currently Unavailable" on retail sites is a stock sync issue: BookLeaf team triggers re-sync within 24-48 hours.

Production Stages:
Manuscript Received -> Editing -> Cover Design -> Typesetting -> Proofreading -> ISBN Assignment -> Printing -> Distribution Setup -> Published & Live.

Communication Tone Guidelines:
- Empathetic and professional. Authors are partners, not customers to manage.
- Acknowledge concern first.
- Be specific: include actual numbers, dates, statuses, and SLAs.
- Own mistakes directly (no corporate deflection).
- Clear timeline (e.g. "within 48 hours") and clear next step.
`;

const VALID_CATEGORIES = [
  'Royalty & Payments',
  'ISBN & Metadata Issues',
  'Printing & Quality',
  'Distribution & Availability',
  'Book Status & Production Updates',
  'General Inquiry',
];

const VALID_PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];

function classifyWithLocalKnowledgeBase(subject, description, authorName, bookTitle) {
  const text = `${subject || ''} ${description || ''}`.toLowerCase();
  const author = authorName || 'Author';
  const book = bookTitle || 'your title';

  if (
    text.includes('isbn') ||
    text.includes('metadata') ||
    text.includes('imprint') ||
    text.includes('wrong book') ||
    text.includes('barcode')
  ) {
    return {
      category: 'ISBN & Metadata Issues',
      priority: 'Critical',
      priorityReason: 'ISBN discrepancies directly impact cataloging and retail sales; requires immediate production escalation.',
      draftResponse: `Dear ${author},

Thank you for reaching out, and I sincerely apologize for the distress caused by the ISBN mismatch regarding "${book}".

Every book published through BookLeaf receives a unique ISBN registered under our publisher imprint. Having the exact identifier in place is critical for retailer cataloging and royalty attribution across our distribution partners.

I have escalated this issue directly to our Senior Production & Cataloging Team for immediate verification against our central imprint registry and the Amazon retail feed.

Our team is actively investigating this and will provide you with a resolution update within 48 hours. You will not need to raise another ticket—we will keep you posted right here.

Warm regards,
BookLeaf Author Support Operations Team`,
      source: 'local_kb',
    };
  }

  if (
    text.includes('print') ||
    text.includes('quality') ||
    text.includes('misprint') ||
    text.includes('blurry') ||
    text.includes('binding') ||
    text.includes('defect') ||
    text.includes('damaged') ||
    text.includes('pages torn') ||
    text.includes('misaligned')
  ) {
    return {
      category: 'Printing & Quality',
      priority: 'High',
      priorityReason: 'Physical print defects reported on author copies; triggers free replacement reprint protocol.',
      draftResponse: `Dear ${author},

Please accept our sincere apologies for the print quality issue you observed in your author copies for "${book}". At BookLeaf, we take great pride in our printing standards across our Delhi facility and print partners (Repro India and Epitome Books).

Under BookLeaf policy, any misprints or binding defects qualify for a 100% free reprint after photo verification. To help us arrange this promptly:
1. Please share 2–3 clear photographs showing the defect (such as misaligned pages or binding issues).
2. Confirm the number of copies affected and your current delivery address.

Once verified, our team will dispatch your replacement copies within our standard turnaround of 5–7 business days. We appreciate your patience while we make this right.

Warm regards,
BookLeaf Author Support Operations Team`,
      source: 'local_kb',
    };
  }

  if (
    text.includes('royalty') ||
    text.includes('payment') ||
    text.includes('payout') ||
    text.includes('bank') ||
    text.includes('money') ||
    text.includes('earnings') ||
    text.includes('sold') ||
    text.includes('threshold') ||
    text.includes('80/20')
  ) {
    const isOverdue =
      text.includes('months') ||
      text.includes('haven’t received') ||
      text.includes("haven't received") ||
      text.includes('delayed') ||
      text.includes('still waiting');

    return {
      category: 'Royalty & Payments',
      priority: isOverdue ? 'High' : 'Medium',
      priorityReason: isOverdue
        ? 'Author reporting delayed royalty payout beyond quarterly cycle; requires immediate finance desk check.'
        : 'Inquiry regarding royalty computation formula and platform sales breakdown.',
      draftResponse: `Dear ${author},

Thank you for reaching out regarding your royalties for "${book}". I completely understand how important it is to have full visibility into your book sales and earnings.

To clarify BookLeaf's royalty policy:
- We follow an author-first 80/20 royalty split: 80% of net profit goes to you. Net profit is calculated as MRP minus printing cost, platform commission (Amazon/Flipkart), and shipping charges.
- Royalties are calculated quarterly and disbursed within 45 days of the quarter ending.
- The minimum payout threshold is Rs 1,000 (accumulated royalties below this roll over to the subsequent quarter).
- Payments are processed via direct bank transfer to the account linked in your dashboard.

I am checking with our Accounts Desk to confirm your bank account verification status and review your latest platform sales figures. We will provide a complete line-by-line status update within 48 hours.

Warm regards,
BookLeaf Author Support Operations Team`,
      source: 'local_kb',
    };
  }

  if (
    text.includes('amazon') ||
    text.includes('flipkart') ||
    text.includes('unavailable') ||
    text.includes('out of stock') ||
    text.includes('listing') ||
    text.includes('buy link') ||
    text.includes('distribution')
  ) {
    return {
      category: 'Distribution & Availability',
      priority: 'Medium',
      priorityReason: 'Retail channel inventory synchronization delay; triggers automated stock re-sync with distribution team.',
      draftResponse: `Dear ${author},

Thank you for bringing this to our attention. Seeing "${book}" marked as "Currently Unavailable" on retail platforms can be concerning, but this is typically a stock synchronization lag between our warehouse catalog and distributor feeds.

Our distribution team is initiating an inventory re-sync with Amazon India and our retail partners immediately. Retail listings usually reflect active inventory within 24–48 hours of a sync request.

We will verify the live status on our end and update this ticket once the buy button is restored.

Warm regards,
BookLeaf Author Support Operations Team`,
      source: 'local_kb',
    };
  }

  if (
    text.includes('production') ||
    text.includes('typesetting') ||
    text.includes('cover') ||
    text.includes('proofreading') ||
    text.includes('editing') ||
    text.includes('manuscript') ||
    text.includes('stage') ||
    text.includes('status') ||
    text.includes('when will it be published')
  ) {
    return {
      category: 'Book Status & Production Updates',
      priority: text.includes('weeks') || text.includes('delayed') ? 'Medium' : 'Low',
      priorityReason: 'Author checking manuscript milestone progression in publishing pipeline.',
      draftResponse: `Dear ${author},

Thank you for checking in on the progress of "${book}".

Every manuscript at BookLeaf passes through our structured publishing workflow:
Manuscript Received -> Editing (if opted) -> Cover Design -> Typesetting -> Proofreading -> ISBN Assignment -> Printing -> Distribution Setup -> Published & Live.

I am following up directly with your assigned production editor to check the current stage and confirm whether any proof approvals or revisions are pending. We will provide you with an updated delivery milestone within 48 hours.

Warm regards,
BookLeaf Author Support Operations Team`,
      source: 'local_kb',
    };
  }

  return {
    category: 'General Inquiry',
    priority: 'Low',
    priorityReason: 'Standard account or informational inquiry handled within regular 48-hour SLA.',
    draftResponse: `Dear ${author},

Thank you for contacting BookLeaf Author Support regarding "${book}".

We have received your query and assigned it to our Author Care Team. We review all general inquiries within our standard 48-hour response window and will reply right here in this thread.

Warm regards,
BookLeaf Author Support Operations Team`,
    source: 'local_kb',
  };
}

async function classifyAndDraftTicket({ subject, description, authorName, bookTitle }) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey || apiKey.trim() === '' || apiKey.includes('your_openai_api_key')) {
    console.log('[AI Service] OPENAI_API_KEY not configured. Using local BookLeaf Knowledge Engine.');
    return classifyWithLocalKnowledgeBase(subject, description, authorName, bookTitle);
  }

  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

  const systemPrompt = `You are the lead AI Support Assistant for BookLeaf Publishing (a self-publishing company in India and the US).
Your job is to analyze incoming author support tickets and perform 3 operations:
1. CLASSIFY the query into EXACTLY ONE of these categories:
   - "Royalty & Payments"
   - "ISBN & Metadata Issues"
   - "Printing & Quality"
   - "Distribution & Availability"
   - "Book Status & Production Updates"
   - "General Inquiry"
2. ASSIGN A PRIORITY score: "Critical", "High", "Medium", or "Low" based on author urgency, financial impact, and publication delays.
3. GENERATE A DRAFT RESPONSE matching BookLeaf's empathetic, professional tone and strictly grounded in the BookLeaf Knowledge Base below.

=== BOOKLEAF KNOWLEDGE BASE ===
${BOOKLEAF_KNOWLEDGE_BASE}

=== OUTPUT FORMAT ===
Respond ONLY with a valid JSON object (no markdown code blocks, no other text):
{
  "category": "One of the 6 exact category names",
  "priority": "Critical" | "High" | "Medium" | "Low",
  "priorityReason": "Concise 1-sentence explanation of why this priority was assigned",
  "draftResponse": "Empathetic, professional response addressed to the author citing BookLeaf policies, timelines, and next steps"
}`;

  const userPrompt = `Author Name: ${authorName || 'Author'}
Book Title: ${bookTitle || 'General / Account Level'}
Subject: ${subject}
Query Description: ${description}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errText = await response.text();
      console.warn(`[AI Service] OpenAI API error (${response.status}): ${errText}. Falling back to local KB.`);
      return classifyWithLocalKnowledgeBase(subject, description, authorName, bookTitle);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content;
    const parsed = JSON.parse(rawContent);

    const category = VALID_CATEGORIES.includes(parsed.category) ? parsed.category : 'General Inquiry';
    const priority = VALID_PRIORITIES.includes(parsed.priority) ? parsed.priority : 'Medium';

    console.log(`[AI Service] OpenAI ${model} successfully processed ticket: [${category}] [${priority}]`);

    return {
      category,
      priority,
      priorityReason: parsed.priorityReason || 'Assigned based on query content analysis.',
      draftResponse: parsed.draftResponse,
      source: 'openai',
      model,
    };
  } catch (error) {
    console.warn(`[AI Service] OpenAI call failed (${error.message}). Falling back to local KB.`);
    return classifyWithLocalKnowledgeBase(subject, description, authorName, bookTitle);
  }
}

module.exports = {
  classifyAndDraftTicket,
  classifyWithLocalKnowledgeBase,
  VALID_CATEGORIES,
  VALID_PRIORITIES,
};
