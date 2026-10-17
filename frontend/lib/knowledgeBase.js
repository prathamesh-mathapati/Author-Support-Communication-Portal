export const BOOKLEAF_KNOWLEDGE_BASE = {
  company: {
    name: 'BookLeaf Publishing',
    presence: 'India and US',
    monthlyBooks: '1,200+',
    totalCatalog: '22,000+',
    warehouse: 'In-house printing and warehouse in Delhi',
    printPartners: ['Repro India', 'Epitome Books'],
    packages: ['Standard Free (no upfront cost)', 'Bestseller Breakthrough (premium paid package)'],
  },
  royaltyPolicy: {
    split: '80% of net profit to Author, 20% to BookLeaf',
    splitRatio: '80/20',
    netProfitFormula: 'MRP minus (Printing cost + Platform commission Amazon/Flipkart + Shipping charges)',
    payoutCycle: 'Calculated quarterly and paid within 45 days of the quarter ending',
    minimumThreshold: '₹1,000 (amounts below ₹1,000 roll over to the next quarter)',
    payoutMethod: 'Direct bank transfer to the bank account linked in author dashboard',
  },
  isbnPolicy: {
    assignment: 'Every book receives a unique ISBN assigned by BookLeaf under BookLeaf publisher imprint',
    independentImprint: 'If an author desires their own imprint, they must obtain the ISBN independently',
    errorHandling: 'ISBN errors (duplicate, wrong book linked) are treated as Critical/High priority and escalated to production immediately with a 48-hour resolution timeline',
    resolutionSla: '48 hours',
  },
  printingPolicy: {
    turnaround: '5–7 business days from order confirmation',
    qualityDefects: 'Misprints, binding defects, or color inconsistency qualify for a 100% free reprint after photo verification',
    partnerPrinters: 'In-house Delhi facility handles standard orders; Repro India and Epitome Books handle overflow or specific formats',
  },
  distributionPolicy: {
    channels: ['Amazon India', 'Flipkart', 'Amazon US', 'Amazon UK', 'BookLeaf Store'],
    liveTurnaround: '7–10 business days after publication is complete',
    stockSyncIssue: 'If showing "Currently Unavailable", BookLeaf distribution team triggers an inventory re-sync within 24–48 hours',
    syncTurnaround: '24–48 hours',
  },
  productionStages: [
    'Manuscript Received',
    'Editing (if opted)',
    'Cover Design',
    'Typesetting',
    'Proofreading',
    'ISBN Assignment',
    'Printing',
    'Distribution Setup',
    'Published & Live',
  ],
};

export function getKnowledgeBaseSummary(category) {
  const cat = (category || '').toLowerCase();

  if (cat.includes('royalty') || cat.includes('payment')) {
    return `${BOOKLEAF_KNOWLEDGE_BASE.royaltyPolicy.split}. Net Profit Formula: ${BOOKLEAF_KNOWLEDGE_BASE.royaltyPolicy.netProfitFormula}. Payout Cycle: ${BOOKLEAF_KNOWLEDGE_BASE.royaltyPolicy.payoutCycle}. Minimum payout threshold: ${BOOKLEAF_KNOWLEDGE_BASE.royaltyPolicy.minimumThreshold}.`;
  }

  if (cat.includes('isbn') || cat.includes('metadata')) {
    return `${BOOKLEAF_KNOWLEDGE_BASE.isbnPolicy.assignment}. Policy: ${BOOKLEAF_KNOWLEDGE_BASE.isbnPolicy.errorHandling}.`;
  }

  if (cat.includes('print') || cat.includes('quality')) {
    return `${BOOKLEAF_KNOWLEDGE_BASE.printingPolicy.qualityDefects}. Standard reprint turnaround: ${BOOKLEAF_KNOWLEDGE_BASE.printingPolicy.turnaround}. Facility: ${BOOKLEAF_KNOWLEDGE_BASE.company.warehouse}.`;
  }

  if (cat.includes('distribution') || cat.includes('availab')) {
    return `${BOOKLEAF_KNOWLEDGE_BASE.distributionPolicy.stockSyncIssue}. Channels: ${BOOKLEAF_KNOWLEDGE_BASE.distributionPolicy.channels.join(', ')}.`;
  }

  if (cat.includes('production') || cat.includes('status')) {
    return `Production Stages: ${BOOKLEAF_KNOWLEDGE_BASE.productionStages.join(' → ')}. Authors are updated at each milestone.`;
  }

  return `BookLeaf Publishing (${BOOKLEAF_KNOWLEDGE_BASE.company.presence}): ${BOOKLEAF_KNOWLEDGE_BASE.company.monthlyBooks} monthly titles. Royalty: ${BOOKLEAF_KNOWLEDGE_BASE.royaltyPolicy.splitRatio} net profit.`;
}

export function generateBookLeafDraftResponse(authorName, bookTitle, category, queryText) {
  const queryLower = (queryText || '').toLowerCase();
  const kb = BOOKLEAF_KNOWLEDGE_BASE;

  if (category === 'ISBN & Metadata Issues' || queryLower.includes('isbn') || queryLower.includes('wrong book')) {
    return {
      priority: 'Critical',
      reason: `ISBN discrepancies directly impact cataloging and retail sales. Escalate under BookLeaf ${kb.isbnPolicy.resolutionSla} SLA.`,
      response: `Dear ${authorName},

Thank you for reaching out, and I sincerely apologize for the distress caused by the ISBN mismatch regarding "${bookTitle || 'your title'}".

${kb.isbnPolicy.assignment}. Having the exact identifier in place is critical for retailer cataloging and royalty attribution across our distribution partners.

I have escalated this issue directly to our Senior Production & Cataloging Team for immediate verification against our central imprint registry and the Amazon feed. 

Our team is actively investigating this and will provide you with a resolution update within ${kb.isbnPolicy.resolutionSla}. You will not need to raise another ticket—we will keep you posted right here.

Warm regards,  
BookLeaf Author Support Operations Team`,
    };
  }

  if (
    category === 'Printing & Quality' ||
    queryLower.includes('print') ||
    queryLower.includes('blurry') ||
    queryLower.includes('binding') ||
    queryLower.includes('defect')
  ) {
    return {
      priority: 'High',
      reason: `Physical defect reported. BookLeaf policy: ${kb.printingPolicy.qualityDefects}.`,
      response: `Dear ${authorName},

Please accept our sincere apologies for the quality issue you observed in your author copies for "${bookTitle || 'your book'}". At BookLeaf, we take great pride in our ${kb.company.warehouse} and print partner standards (${kb.company.printPartners.join(', ')}).

${kb.printingPolicy.qualityDefects}. To help us arrange this promptly:
1. Please reply with or upload 2–3 clear photographs showing the defect (such as misaligned pages or color inconsistency).
2. Confirm the number of copies affected and your current delivery address.

Once verified, our team will dispatch your replacement copies within our standard turnaround of ${kb.printingPolicy.turnaround}. We appreciate your patience while we make this right.

Warm regards,  
BookLeaf Author Support Operations Team`,
    };
  }

  if (
    category === 'Royalty & Payments' ||
    queryLower.includes('royalty') ||
    queryLower.includes('payment') ||
    queryLower.includes('payout') ||
    queryLower.includes('money')
  ) {
    if (queryLower.includes('too low') || queryLower.includes('calculation') || queryLower.includes('breakdown')) {
      return {
        priority: 'High',
        reason: `Author seeking financial transparency regarding the ${kb.royaltyPolicy.splitRatio} royalty formula.`,
        response: `Dear ${authorName},

Thank you for contacting us. We completely understand your need for total transparency regarding your earnings for "${bookTitle || 'your title'}".

To clarify how BookLeaf calculates your earnings:
• We follow an author-first royalty model: ${kb.royaltyPolicy.split}.
• Net profit per book = ${kb.royaltyPolicy.netProfitFormula}.

Because sales across channels incur varying third-party channel fees and printing charges, we are preparing a line-by-line sales and royalty statement for your account. You can also view sales numbers per channel directly in the 'My Books' tab of your dashboard.

Our finance desk will share the comprehensive ledger report within 48 hours. Please let us know if your linked bank account is active.

Warm regards,  
BookLeaf Author Support Operations Team`,
      };
    }

    return {
      priority: 'High',
      reason: `Delayed royalty inquiry. Policy: ${kb.royaltyPolicy.payoutCycle}; threshold: ${kb.royaltyPolicy.minimumThreshold}.`,
      response: `Dear ${authorName},

I completely understand your frustration regarding your royalty payout for "${bookTitle || 'your book'}", and I appreciate you bringing this to our attention.

At BookLeaf:
• ${kb.royaltyPolicy.payoutCycle}.
• Minimum payout threshold: ${kb.royaltyPolicy.minimumThreshold}.
• ${kb.royaltyPolicy.payoutMethod}.

I am personally checking with our Accounts Desk to confirm whether your bank details are verified and if any pending disbursement has been scheduled. If an overdue payment is confirmed on our end, we will expedite the clearance within 48 hours.

Warm regards,  
BookLeaf Author Support Operations Team`,
    };
  }

  if (
    category === 'Distribution & Availability' ||
    queryLower.includes('unavailable') ||
    queryLower.includes('amazon') ||
    queryLower.includes('out of stock') ||
    queryLower.includes('flipkart')
  ) {
    return {
      priority: 'Medium',
      reason: `Channel inventory sync lag. Policy: ${kb.distributionPolicy.stockSyncIssue}.`,
      response: `Dear ${authorName},

Thank you for bringing this to our notice. Seeing "${bookTitle || 'your book'}" marked as "Currently Unavailable" can be concerning, but please rest assured that this is typically a stock synchronization delay between our central warehouse inventory and retail platforms like Amazon/Flipkart.

${kb.distributionPolicy.stockSyncIssue}. Retail listings across ${kb.distributionPolicy.channels.slice(0, 3).join(', ')} typically refresh and display active inventory within ${kb.distributionPolicy.syncTurnaround}.

Warm regards,  
BookLeaf Author Support Operations Team`,
    };
  }

  if (
    category === 'Book Status & Production Updates' ||
    queryLower.includes('status') ||
    queryLower.includes('typesetting') ||
    queryLower.includes('proof') ||
    queryLower.includes('cover')
  ) {
    return {
      priority: 'Medium',
      reason: `Author checking manuscript milestone against standard pipeline: ${kb.productionStages.slice(2, 6).join(' -> ')}.`,
      response: `Dear ${authorName},

Thank you for checking in on the progress of "${bookTitle || 'your book'}". 

Every manuscript at BookLeaf passes through our rigorous quality pipeline:
${kb.productionStages.map((stage, idx) => `${idx + 1}. ${stage}`).join('\n')}

I am checking in with your assigned production editor today to confirm the current milestone and verify if any pending proof approvals or author review notes are needed. We will provide an updated completion timeline within 48 hours.

Warm regards,  
BookLeaf Author Support Operations Team`,
    };
  }

  return {
    priority: 'Low',
    reason: `General inquiry handled under standard BookLeaf operations SLA.`,
    response: `Dear ${authorName},

Thank you for getting in touch with BookLeaf Author Support regarding "${bookTitle || 'your account'}".

We have received your query and assigned it to our Author Care Team. We review all general inquiries within our standard 48-hour response window and will reply right here in this thread.

Warm regards,  
BookLeaf Author Support Operations Team`,
  };
}
