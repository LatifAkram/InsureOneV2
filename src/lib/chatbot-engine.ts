export function generateResponse(query: string): string {
  const q = query.toLowerCase()

  if (q.includes('policy') && (q.includes('status') || q.includes('check') || q.includes('details'))) {
    return `<strong>Your Active Policies:</strong><br><br>
      1. <strong>Auto Insurance</strong> (POL-2024-1847)<br>
      &nbsp;&nbsp;&nbsp;Status: ✅ Active | Premium: $12,400/yr<br>
      &nbsp;&nbsp;&nbsp;Valid: Jan 15, 2025 – Jan 14, 2026<br><br>
      2. <strong>Health Insurance</strong> (POL-2024-1623)<br>
      &nbsp;&nbsp;&nbsp;Status: ✅ Active | Premium: $7,200/yr<br>
      &nbsp;&nbsp;&nbsp;Valid: Mar 1, 2025 – Feb 28, 2026<br><br>
      3. <strong>Home Insurance</strong> (POL-2024-0998)<br>
      &nbsp;&nbsp;&nbsp;Status: ✅ Active | Premium: $4,800/yr<br><br>
      Would you like more details on any specific policy?`
  }

  if (q.includes('claim') && (q.includes('status') || q.includes('check') || q.includes('track'))) {
    return `🛡️ <strong>Your Claims Status:</strong><br><br>
      <strong>CLM-2025-2847</strong> — Windshield crack damage<br>
      Policy: Auto (POL-2024-1847)<br>
      Filed: Mar 6, 2025 | Amount: $8,500<br>
      Status: 🔵 <strong>Under Review</strong><br>
      Expected resolution: 3-5 business days<br><br>
      Your claim is currently being reviewed by our adjuster. I'll notify you when there's an update! 👍`
  }

  if ((q.includes('file') && q.includes('claim')) || q.includes('fnol') || q.includes('new claim')) {
    return `I can help you file a new claim! Here's what I'll need:<br><br>
      1. <strong>Policy</strong> — Which policy is this for?<br>
      2. <strong>Date of incident</strong><br>
      3. <strong>Description</strong> of what happened<br>
      4. <strong>Estimated amount</strong><br><br>
      You can also use the <strong>File New Claim</strong> button in the Claims tab for a guided form. Would you like me to open it for you?`
  }

  if (q.includes('payment') || q.includes('billing') || q.includes('due') || q.includes('pay') || q.includes('invoice')) {
    return `<strong>Your Billing Summary:</strong><br><br>
      <strong>Next Payment:</strong> $2,400<br>
      <strong>Due Date:</strong> Apr 1, 2025<br>
      <strong>Policy:</strong> Auto Insurance (POL-2024-1847)<br>
      <strong>Payment Method:</strong> Chase •••• 4829<br><br>
      <strong>Recent Payments:</strong><br>
      • Mar 1 — $1,200 (Auto) ✅ Paid<br>
      • Mar 1 — $600 (Health) ✅ Paid<br>
      • Feb 1 — $1,200 (Auto) ✅ Paid<br><br>
      Would you like to make a payment or change your payment method?`
  }

  if (q.includes('quote') || q.includes('price') || q.includes('cost') || q.includes('premium')) {
    let type = 'insurance'
    if (q.includes('car') || q.includes('auto')) type = 'Car Insurance'
    else if (q.includes('health')) type = 'Health Insurance'
    else if (q.includes('home')) type = 'Home Insurance'
    else if (q.includes('travel')) type = 'Travel Insurance'
    else if (q.includes('bike')) type = 'Bike Insurance'
    else if (q.includes('life')) type = 'Life Insurance'

    return `<strong>Quick Quote for ${type}:</strong><br><br>
      I can generate a personalized quote for you! Here's a sample:<br><br>
      🟣 <strong>Basic Plan:</strong> Starting from $2,094/year<br>
      🔵 <strong>Standard Plan:</strong> Starting from $4,200/year<br>
      🟢 <strong>Premium Plan:</strong> Starting from $7,800/year<br><br>
      For an exact quote, I'll need some details like your vehicle/health info. You can also visit the <strong>Quotes tab</strong> for the full quote wizard. Shall I navigate you there?`
  }

  if (q.includes('renew') || q.includes('renewal')) {
    return `🔄 <strong>Renewal Status:</strong><br><br>
      Your Auto Policy (POL-2024-1847) is due for renewal on <strong>Jan 14, 2026</strong>.<br><br>
      All other policies are active and not due for renewal yet.<br><br>
      Would you like me to set up a renewal reminder? I can also check if you're eligible for any loyalty discounts! 🎉`
  }

  if (q.includes('help') || q.includes('support') || q.includes('contact') || q.includes('agent') || q.includes('human')) {
    return `📞 <strong>Support Options:</strong><br><br>
      • 📱 <strong>Call:</strong> 1800-209-5225 (Toll-free)<br>
      • 📧 <strong>Email:</strong> support@insureone.com<br>
      • 💬 <strong>Chat:</strong> You're chatting with me right now!<br>
      • 🏢 <strong>Office:</strong> 10am - 6pm, Mon-Sat<br><br>
      I can help with most queries directly. If you need a human agent, just say "connect to agent" and I'll transfer you. 🤝`
  }

  if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('good')) {
    return `Hello! 👋 Welcome to Insure One AI support!<br><br>I'm here to help you with:<br>
      • 📋 Policy information<br>
      • 🛡️ Claims & FNOL<br>
      • 💳 Billing & payments<br>
      • 📝 Quotes & renewals<br><br>
      What would you like help with today?`
  }

  if (q.includes('thank') || q.includes('thanks')) {
    return `You're welcome! 😊 Is there anything else I can help you with? I'm always here if you need me!`
  }

  return `I understand you're asking about: "<em>${query}</em>"<br><br>
    I can help you with the following:<br><br>
    • <strong>Policy queries</strong> — "Check my policy status"<br>
    • <strong>Claims</strong> — "What's my claim status?" or "File a claim"<br>
    • <strong>Billing</strong> — "When is my next payment?"<br>
    • <strong>Quotes</strong> — "Get me a car insurance quote"<br>
    • <strong>Support</strong> — "Connect to an agent"<br><br>
    Could you rephrase your question or try one of the quick actions below? 👇`
}
