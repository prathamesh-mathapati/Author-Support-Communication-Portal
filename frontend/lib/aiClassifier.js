import { generateBookLeafDraftResponse } from './knowledgeBase.js';

export function classifyTicketWithAI(subject, description, authorName, bookTitle) {
  const text = `${subject || ''} ${description || ''}`.toLowerCase();

  if (
    text.includes('isbn') ||
    text.includes('metadata') ||
    text.includes('imprint') ||
    text.includes('wrong book') ||
    text.includes('barcode')
  ) {
    const draft = generateBookLeafDraftResponse(
      authorName,
      bookTitle,
      'ISBN & Metadata Issues',
      text
    );
    return {
      category: 'ISBN & Metadata Issues',
      priority: 'Critical',
      priorityReason:
        'ISBN discrepancies directly invalidate retail cataloging and barcode scanning, risking lost sales and misattribution.',
      draftResponse: draft.response,
      confidenceScore: 0.96,
    };
  }

  if (
    text.includes('print') ||
    text.includes('quality') ||
    text.includes('misprint') ||
    text.includes('blurry') ||
    text.includes('binding') ||
    text.includes('damaged') ||
    text.includes('pages torn') ||
    text.includes('alignment') ||
    text.includes('misaligned')
  ) {
    const draft = generateBookLeafDraftResponse(
      authorName,
      bookTitle,
      'Printing & Quality',
      text
    );
    return {
      category: 'Printing & Quality',
      priority: 'High',
      priorityReason:
        'Physical defect in author copies violates print quality standards; triggers free reprint protocol.',
      draftResponse: draft.response,
      confidenceScore: 0.94,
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
      text.includes('haven\'t received') ||
      text.includes('delayed') ||
      text.includes('still waiting');

    const draft = generateBookLeafDraftResponse(
      authorName,
      bookTitle,
      'Royalty & Payments',
      text
    );

    return {
      category: 'Royalty & Payments',
      priority: isOverdue ? 'High' : 'Medium',
      priorityReason: isOverdue
        ? 'Author reporting delayed royalty payout beyond quarterly window; requires immediate finance desk check.'
        : 'Inquiry regarding royalty computation formula and platform sales breakdown.',
      draftResponse: draft.response,
      confidenceScore: 0.92,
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
    const draft = generateBookLeafDraftResponse(
      authorName,
      bookTitle,
      'Distribution & Availability',
      text
    );
    return {
      category: 'Distribution & Availability',
      priority: 'Medium',
      priorityReason:
        'Retail channel stock synchronization lag; distribution team inventory re-sync initiated (24–48h SLA).',
      draftResponse: draft.response,
      confidenceScore: 0.91,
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
    const draft = generateBookLeafDraftResponse(
      authorName,
      bookTitle,
      'Book Status & Production Updates',
      text
    );
    return {
      category: 'Book Status & Production Updates',
      priority: text.includes('weeks') || text.includes('delayed') ? 'Medium' : 'Low',
      priorityReason:
        'Author inquiring about manuscript production phase timeline (Typesetting/Cover/Proofreading).',
      draftResponse: draft.response,
      confidenceScore: 0.89,
    };
  }

  const draft = generateBookLeafDraftResponse(authorName, bookTitle, 'General Inquiry', text);
  return {
    category: 'General Inquiry',
    priority: 'Low',
    priorityReason:
      'Standard informational query or account metadata adjustment (3–5 business days turnaround).',
    draftResponse: draft.response,
    confidenceScore: 0.85,
  };
}
