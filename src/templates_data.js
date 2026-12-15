/**
 * Trade-calibrated revival cadences (20+ situational scripts across US/CA & UK),
 * 8 Live Objection Battle-Cards (24 counter-replies), Bump 5-Star Review scripts,
 * and OTO 1 Automation / AI Voice Receptionist blueprints ($0 hosting cost V1).
 */

export const TRADE_NOUNS = {
  painting:{us:"painting estimate",uk:"painting quote",job:"painting project"},
  hvac: { us: "AC / heating estimate", uk: "boiler / heating quote", job: "system service" },
  roofing: { us: "roofing estimate", uk: "roofing quotation", job: "roof work" },
  plumbing: { us: "plumbing estimate", uk: "plumbing quote", job: "pipework / repair" },
  electrical: { us: "electrical estimate", uk: "electrical quote", job: "panel / wiring work" },
  landscaping: { us: "yard / hardscape estimate", uk: "garden / landscaping quote", job: "garden project" },
  dental: { us: "treatment plan", uk: "treatment plan", job: "appointment" },
  auto: { us: "repair / detailing estimate", uk: "bodywork / detailing quote", job: "vehicle slot" },
  general: { us: "project estimate", uk: "project quotation", job: "project" }
};

export function buildScriptsPayload() {
  return {
    dialects: {
      US_CA: {
        label: "US & Canada (Direct Owner-to-Client)",
        cadences: [
          {
            id: "missed_call_60s",
            group: "Missed Calls & New Leads",
            title: "1. Under-60s Missed-Call Text-Back",
            channel: "SMS",
            text: "Hey {{CLIENT}}, sorry I just missed your call—I'm on a job site with {{SHOP}}. Text me what you need help with here and I'll reply between stops, or let me know a good time to call you back."
          },
          {
            id: "angi_shared_beat",
            group: "Missed Calls & New Leads",
            title: "2. Angi / Thumbtack Shared-Lead Differentiator",
            channel: "SMS",
            text: "Hi {{CLIENT}}, {{OWNER}} with {{SHOP}} here. I know those quote sites send your info to 4-5 companies at once, so I won't blow up your phone. Happy to give you an honest straight price—want me to swing by {{DAY_HINT}} or text a quick ballpark?"
          },
          {
            id: "voicemail_combo",
            group: "Missed Calls & New Leads",
            title: "3. Double-Tap Voicemail + SMS Combo",
            channel: "SMS",
            text: "Hi {{CLIENT}}, just left you a quick voicemail from {{SHOP}}. Texting tends to be easier—if you still need a hand with your {{JOB_TERM}}, just reply here anytime today."
          },
          {
            id: "same_day_quote_sent",
            group: "Fresh Quote Sequence (Day 0-7)",
            title: "4. Day-0 Estimate Delivery Confirmation",
            channel: "SMS",
            text: "Hi {{CLIENT}}, {{OWNER}} from {{SHOP}}. Just emailed over your {{QUOTE_TERM}} so you have everything in writing. Let me know if it landed in your inbox okay!"
          },
          {
            id: "fresh_48h",
            group: "Fresh Quote Sequence (Day 0-7)",
            title: "5. Day-2 (48h) Warm Estimate Check-In",
            channel: "SMS",
            text: "Hi {{CLIENT}}, {{OWNER}} at {{SHOP}} here. Any questions on the scope or options in the {{QUOTE_TERM}} before we lock next week's crew schedule?"
          },
          {
            id: "day5_split_option",
            group: "Fresh Quote Sequence (Day 0-7)",
            title: "6. Day-5 Good/Better Scope Flexibility Check",
            channel: "SMS",
            text: "Hey {{CLIENT}}, quick note from {{SHOP}}—if the full {{QUOTE_TERM}} felt like more than you wanted to tackle right now, we can always phase the work or trim non-essential items. Want me to send a streamlined option?"
          },
          {
            id: "day7_schedule_anchor",
            group: "Fresh Quote Sequence (Day 0-7)",
            title: "7. Day-7 Route-Efficiency Anchor (Zero Pressure)",
            channel: "SMS",
            text: "Hi {{CLIENT}}, our crew will actually be two streets over from you {{DAY_HINT}}. Since we're already in the neighborhood, let me know if you'd like to grab that open slot for your {{JOB_TERM}}."
          },
          {
            id: "ghosted_9word",
            group: "Ghosted & Dormant Revivals (14-90+ Days)",
            title: "8. Day 14-60 'Ghosted' 9-Word Pattern Interrupt",
            channel: "SMS",
            text: "Hi {{CLIENT}} — are you still looking to get that {{JOB_TERM}} handled? ({{OWNER}} @ {{SHOP}})"
          },
          {
            id: "day21_permission_close",
            group: "Ghosted & Dormant Revivals (14-90+ Days)",
            title: "9. Day-21 Polite File-Close Question",
            channel: "SMS",
            text: "Hey {{CLIENT}}, {{OWNER}} at {{SHOP}}. Should I keep your {{QUOTE_TERM}} open on our board for this month, or close the file out for now? Either way is totally fine."
          },
          {
            id: "day45_parts_notice",
            group: "Ghosted & Dormant Revivals (14-90+ Days)",
            title: "10. Day-45 Honest Material/Schedule Update",
            channel: "SMS",
            text: "Hi {{CLIENT}}, just updating older files at {{SHOP}} before supplier pricing adjusts next month. If you still wanted us to honor the numbers on your {{QUOTE_TERM}}, let me know by Friday."
          },
          {
            id: "day90_email_reopen",
            group: "Ghosted & Dormant Revivals (14-90+ Days)",
            title: "11. 60-90 Day Dormant Pipeline Email",
            channel: "Email",
            text: "Subject: Quick question about your {{QUOTE_TERM}}\n\nHi {{CLIENT}},\n\nCleaning up our open estimate folder at {{SHOP}} today and saw the {{QUOTE_TERM}} we put together for you.\n\nNo pressure at all—just wanted to ask if you already got it taken care of, or if it's still on your list for this season? A quick one-word reply helps me update our board.\n\nBest,\n{{OWNER}}\n{{SHOP}}"
          },
          {
            id: "seasonal_tuneup",
            group: "Past Clients & Schedule-Gap Fillers",
            title: "12. Seasonal Weather / Maintenance Reactivation",
            channel: "SMS",
            text: "Hi {{CLIENT}}, {{OWNER}} from {{SHOP}}. With the weather shifting, we're getting ahead of emergency calls for past clients this week. Want us on the calendar for a quick {{JOB_TERM}} check before the rush hits?"
          },
          {
            id: "cancellation_gap_fill",
            group: "Past Clients & Schedule-Gap Fillers",
            title: "13. Same-Week Cancellation Gap Filler",
            channel: "SMS",
            text: "Hi {{CLIENT}}, {{OWNER}} at {{SHOP}}. Had a client reschedule {{DAY_HINT}}, which opened a rare half-day window on our truck. Want me to hold it for your {{JOB_TERM}}?"
          },
          {
            id: "deposit_nudge",
            group: "Past Clients & Schedule-Gap Fillers",
            title: "14. Approved Quote Missing Deposit / Signature",
            channel: "SMS",
            text: "Hey {{CLIENT}}, excited to get your {{JOB_TERM}} started! Just a quick heads-up that our system needs the approval/deposit step clicked before locking your crew date—want me to resend the link?"
          },
          {
            id: "noshow_recovery",
            group: "Past Clients & Schedule-Gap Fillers",
            title: "15. Missed Appointment / No-Show Recovery",
            channel: "SMS",
            text: "Hi {{CLIENT}}, {{OWNER}} from {{SHOP}}. Looks like our wires crossed on today's time slot—hope everything is okay on your end! Want to pick a better window later this week?"
          },
          {
            id: "past_client_year_check",
            group: "Past Clients & Schedule-Gap Fillers",
            title: "16. 12-Month Past-Customer Loyalty Check-In",
            channel: "SMS",
            text: "Hey {{CLIENT}}, it's {{OWNER}} over at {{SHOP}}. Coming up on a year since we helped with your {{JOB_TERM}}—just checking everything is still running great and seeing if you need anything looked at."
          },
          {
            id: "commercial_pm_outreach",
            group: "Past Clients & Schedule-Gap Fillers",
            title: "17. Property Manager / Repeat B2B Bid Check",
            channel: "Email",
            text: "Subject: Open {{QUOTE_TERM}} / crew availability\n\nHi {{CLIENT}},\n\nChecking in on the {{QUOTE_TERM}} we submitted for your property. Our {{DAY_HINT}} schedule has space if you need this knocked out ahead of inspections or tenant turnover.\n\nReply anytime and I'll lock the crew.\n\nBest,\n{{OWNER}}\n{{SHOP}}"
          },
          {
            id: "post_storm_check",
            group: "Past Clients & Schedule-Gap Fillers",
            title: "18. Post-Storm / Extreme Weather Safety Check",
            channel: "SMS",
            text: "Hi {{CLIENT}}, {{OWNER}} at {{SHOP}}. After this week's weather, we're doing priority checks for past estimates and clients nearby. Want us to swing by and verify everything held up?"
          },
          {
            id: "second_opinion_offer",
            group: "Past Clients & Schedule-Gap Fillers",
            title: "19. 'Got Another Quote?' Diagnostic Second Opinion",
            channel: "SMS",
            text: "Hi {{CLIENT}}, {{OWNER}} with {{SHOP}}. If you ended up getting a couple different opinions and the numbers don't match up, feel free to reply here—happy to explain what's actually needed vs. fluff."
          },
          {
            id: "friendly_referral_past",
            group: "Past Clients & Schedule-Gap Fillers",
            title: "20. Warm Referral Ask (No Weird Bribes)",
            channel: "SMS",
            text: "Hey {{CLIENT}}, {{OWNER}} from {{SHOP}}. We have a lighter week coming up—if any neighbors or family mentioned needing {{JOB_TERM}}, feel free to share my cell and we'll take great care of them."
          }
        ]
      },
      UK: {
        label: "United Kingdom (Polite, Zero-Hype Pragmatic)",
        cadences: [
          {
            id: "missed_call_60s",
            group: "Missed Calls & New Enquiries",
            title: "1. Immediate Missed-Call Courtesy Text",
            channel: "SMS",
            text: "Apologies for missing your call just now—we're currently with a customer at {{SHOP}}. Pop a quick message here with what you need and I'll ring you back as soon as I'm free."
          },
          {
            id: "angi_shared_beat",
            group: "Missed Calls & New Enquiries",
            title: "2. Checkatrade / Bark Multi-Quote Standout",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} at {{SHOP}}. I know comparison sites pass enquiries to several firms at once so I won't pester you—just let me know if you'd like a straight breakdown for your {{JOB_TERM}} this week."
          },
          {
            id: "voicemail_combo",
            group: "Missed Calls & New Enquiries",
            title: "3. Voicemail + WhatsApp/SMS Follow-Up",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, left a brief voicemail from {{SHOP}}. Feel free to message here instead if that's easier—happy to help with your {{JOB_TERM}}."
          },
          {
            id: "same_day_quote_sent",
            group: "Fresh Quote Sequence (Day 0-7)",
            title: "4. Day-0 Quotation Confirmation",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} from {{SHOP}}. Just emailed your {{QUOTE_TERM}} over—could you let me know it landed safely in your inbox (and not spam)?"
          },
          {
            id: "fresh_48h",
            group: "Fresh Quote Sequence (Day 0-7)",
            title: "5. 48-Hour Estimate Clarification Check",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} here from {{SHOP}}. Just checking if you'd like any line item on our {{QUOTE_TERM}} clarified before our diary fills for next week?"
          },
          {
            id: "day5_split_option",
            group: "Fresh Quote Sequence (Day 0-7)",
            title: "6. Day-5 Phased Scope Option",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, quick thought from {{SHOP}}—if you'd prefer to split the {{JOB_TERM}} into phases rather than doing it all in one go, I can easily adjust the quote for you."
          },
          {
            id: "day7_schedule_anchor",
            group: "Fresh Quote Sequence (Day 0-7)",
            title: "7. Day-7 Local Van-Route Window",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, our van is already working in your postcode {{DAY_HINT}}. Let me know if you'd like us to pencil your {{JOB_TERM}} in while we're nearby."
          },
          {
            id: "ghosted_9word",
            group: "Ghosted & Dormant Revivals (14-90+ Days)",
            title: "8. Day 14-60 Polite 'Close-the-File' Check",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}} — are you still looking to go ahead with the {{JOB_TERM}}? ({{OWNER}}, {{SHOP}})"
          },
          {
            id: "day21_permission_close",
            group: "Ghosted & Dormant Revivals (14-90+ Days)",
            title: "9. Day-21 Diary Tidy-Up Message",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} at {{SHOP}}. Just tidying up our active diary—shall I keep your {{QUOTE_TERM}} open or close the enquiry off for now? Either way is completely fine."
          },
          {
            id: "day45_parts_notice",
            group: "Ghosted & Dormant Revivals (14-90+ Days)",
            title: "10. Day-45 Merchant Material Price Notice",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, quick heads-up from {{SHOP}} before our trade suppliers update rates next month. If you'd like us to honour the current {{QUOTE_TERM}}, just drop a quick reply this week."
          },
          {
            id: "day90_email_reopen",
            group: "Ghosted & Dormant Revivals (14-90+ Days)",
            title: "11. 60-90 Day Archive Check-In Email",
            channel: "Email",
            text: "Subject: Your {{QUOTE_TERM}} with {{SHOP}}\n\nHi {{CLIENT}},\n\nJust tidying up our open enquiries for the month and spotted the {{QUOTE_TERM}} we sent over.\n\nCould you let me know if you've already sorted this elsewhere, or if it's still on your list? A one-line reply helps keep our diary accurate.\n\nKind regards,\n{{OWNER}}\n{{SHOP}}"
          },
          {
            id: "seasonal_tuneup",
            group: "Past Clients & Diary Fillers",
            title: "12. Seasonal Prep / Annual Check Reminder",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} from {{SHOP}}. Ahead of the seasonal rush, we're booking routine {{JOB_TERM}} slots for past customers—fancy grabbing a space before the calendar packs out?"
          },
          {
            id: "cancellation_gap_fill",
            group: "Past Clients & Diary Fillers",
            title: "13. Short-Notice Cancellation Slot",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} at {{SHOP}}. We've just had a cancellation open up {{DAY_HINT}}—happy to hold it for your {{JOB_TERM}} if you're free?"
          },
          {
            id: "deposit_nudge",
            group: "Past Clients & Diary Fillers",
            title: "14. Booking Confirmation / Deposit Reminder",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, looking forward to sorting your {{JOB_TERM}}. Just a gentle nudge to confirm the deposit link so we can lock materials and your start date."
          },
          {
            id: "noshow_recovery",
            group: "Past Clients & Diary Fillers",
            title: "15. Missed Visit Reschedule",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} from {{SHOP}}. Looks like we missed each other on today's slot—hope all is well! Happy to rearrange for later this week if that suits better."
          },
          {
            id: "past_client_year_check",
            group: "Past Clients & Diary Fillers",
            title: "16. 12-Month Customer Courtesy Check",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} at {{SHOP}} here. Coming up on a year since we did your {{JOB_TERM}}—just checking everything is still spot-on?"
          },
          {
            id: "commercial_pm_outreach",
            group: "Past Clients & Diary Fillers",
            title: "17. Letting Agent / Landlord Quote Check",
            channel: "Email",
            text: "Subject: Outstanding {{QUOTE_TERM}} — {{SHOP}}\n\nHi {{CLIENT}},\n\nChecking in regarding the {{QUOTE_TERM}} for your property. We have availability {{DAY_HINT}} if you'd like this completed ahead of tenant check-in.\n\nKind regards,\n{{OWNER}}\n{{SHOP}}"
          },
          {
            id: "post_storm_check",
            group: "Past Clients & Diary Fillers",
            title: "18. Post-Weather Safety Inspection Offer",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} at {{SHOP}}. After the heavy weather this week, we're in your area checking on clients—let me know if you want us to take a quick look."
          },
          {
            id: "second_opinion_offer",
            group: "Past Clients & Diary Fillers",
            title: "19. Quote Comparison Clarity Offer",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} at {{SHOP}}. If you received conflicting quotes and aren't sure why the specs differ, feel free to ask—happy to clarify without any obligation."
          },
          {
            id: "friendly_referral_past",
            group: "Past Clients & Diary Fillers",
            title: "20. Polite Neighbour Recommendation Ask",
            channel: "SMS / WhatsApp",
            text: "Hi {{CLIENT}}, {{OWNER}} from {{SHOP}}. If any neighbours happen to mention needing {{JOB_TERM}}, feel free to pass on my mobile—we always look after local recommendations."
          }
        ]
      }
    },
    objections: [
      {
        id: "too_expensive",
        label: "\"Your price is higher than I expected\"",
        replies: [
          "Totally fair to ask, {{CLIENT}}. Most of the difference isn't profit—it's that we include [materials/warranty/clean-up] upfront with zero surprise add-ons. Would it help if I broke down a trimmed Option B?",
          "I hear you, {{CLIENT}}. Cheap quotes usually leave out critical prep that costs double to fix in 6 months. Want to jump on a 2-minute call so I can show you which two line items we could adjust safely?",
          "Appreciate the honesty, {{CLIENT}}. If budget is tight right now, we can split the {{JOB_TERM}} into Phase 1 (urgent fix) now and Phase 2 later—would that work better?"
        ]
      },
      {
        id: "cheaper_quote",
        label: "\"We got another quote that's 25% cheaper\"",
        replies: [
          "Glad you're comparing, {{CLIENT}}—you should! Just double-check they quoted the exact same spec, license/insurance, and warranty in writing. Happy to look over the scope differences with you if helpful.",
          "Makes sense to check. Usually a 25% gap means either missing permits/materials or a subcontractor shortcut. If they match our exact written spec and warranty, go for it—otherwise we're happy to earn it.",
          "No problem at all, {{CLIENT}}. Just make sure you know what isn't included at that lower price before they start. My line is open if anything changes."
        ]
      },
      {
        id: "talk_to_spouse",
        label: "\"I need to talk to my spouse / partner first\"",
        replies: [
          "100% understand, {{CLIENT}}. Usually partners ask two things: exact total cost and how messy/disruptive the job is. Want me to text a 3-bullet summary you can forward straight to them?",
          "Of course! Take your time—our {{QUOTE_TERM}} stays valid through Friday, and I won't bug you before then. Just text me if they have any specific questions.",
          "Totally fair. Would a quick 5-minute call with both of you tomorrow evening help clear up any timeline or warranty questions?"
        ]
      },
      {
        id: "wait_next_month",
        label: "\"We're going to wait until next month / spring\"",
        replies: [
          "No problem, {{CLIENT}}. Just a quick heads-up: our spring/peak calendar books out 2-3 weeks early. Want me to put a soft reminder on {{DAY_HINT}} next month before rates adjust?",
          "Got it! Keeping your {{QUOTE_TERM}} saved on file. Just keep an eye on [wear/leak/issue] in the meantime so a small repair doesn't turn into an emergency call.",
          "Sounds like a plan, {{CLIENT}}. I'll drop you one brief note next month when we're back in your area—zero pressure until then."
        ]
      },
      {
        id: "already_hired",
        label: "\"We already hired someone else\"",
        replies: [
          "Appreciate you letting me know, {{CLIENT}}—saves me bugging you! Hope the {{JOB_TERM}} turns out great, and keep {{SHOP}} saved if you ever need a backup or second opinion.",
          "Thanks for the quick reply, {{CLIENT}}! Glad you got it handled. If anything ever pops up down the road, we're just around the corner.",
          "Got it, marking your file closed. Wishing you a smooth job—reach out anytime if you need help with future projects."
        ]
      },
      {
        id: "discount_request",
        label: "\"Can you knock 15% off if we pay cash / today?\"",
        replies: [
          "I keep my pricing honest from day one so I don't inflate quotes just to fake a discount later, {{CLIENT}}. What I CAN do is include [priority scheduling / upgraded part] at no extra charge if we lock {{DAY_HINT}}.",
          "Can't drop 15% without cutting corners I wouldn't want in my own home, {{CLIENT}}. If we trim [optional item], we bring the total down cleanly without sacrificing quality—want me to send that number?",
          "Appreciate you asking directly! Our margins are tight with quality crews/materials, though we can waive the [trip/diagnostic fee] when you book onto our {{DAY_HINT}} neighborhood route."
        ]
      },
      {
        id: "ballpark_only",
        label: "\"Just text me a rough ballpark price\"",
        replies: [
          "Happy to give you an honest range, {{CLIENT}}: similar jobs typically run between $[LOW] and $[HIGH] depending on access and condition. A quick 10-minute look locks an exact fixed price—want me by {{DAY_HINT}}?",
          "Totally get wanting numbers before booking time. Most {{JOB_TERM}} work falls around $[MID], though exact parts vary. Can you snap 2 quick photos right here so I can tighten that range for you?",
          "Fair question! Rough ballparks without seeing it can turn into ugly surprises later. Text me 2 photos or a 10-second video and I'll give you a much tighter estimate today."
        ]
      },
      {
        id: "busy_later",
        label: "\"Swamped right now, reach out later\"",
        replies: [
          "Completely understand—won't interrupt your day. Would Friday afternoon or Monday morning be better for a 2-sentence check-in?",
          "No worries at all, {{CLIENT}}. Saving this for next week so it's off your plate today. Reply anytime if you need us sooner.",
          "Got it! Have a great rest of your week—I'll check back in next Tuesday."
        ]
      }
    ],
    bumpPack: {
      title: "5-Star Google Review & Neighbor-Referral Velocity Pack",
      scripts: [
        {
          label: "1. Same-Day Invoice-Paid 5-Star Ask",
          text: "Hi {{CLIENT}}, thanks again for having {{SHOP}} out today! Quick favor—as a local business, Google reviews are how neighbors find us. Could you tap this 20-second link and share how we did? {{REVIEW_LINK}}"
        },
        {
          label: "2. 48-Hour Gentle Review Nudge (Zero Guilt)",
          text: "Hey {{CLIENT}}, {{OWNER}} at {{SHOP}}. Hope everything is working great after our visit! If you get 20 seconds over coffee today, a quick Google review really helps our crew out: {{REVIEW_LINK}}"
        },
        {
          label: "3. Post-5-Star Neighbor Referral Bridge",
          text: "Thank you so much for the awesome review, {{CLIENT}}! By the way, if any neighbor mentions needing {{JOB_TERM}}, feel free to pass along my cell—we always take priority care of referrals from great clients."
        }
      ]
    },
    oto1Automation: {
      makeWebhookBlueprint: {
        name: "WUSAQuote_MissedCall_To_SMS_v1",
        trigger: "Missed Call Webhook (Twilio / Telnyx / OpenPhone / GHL)",
        guardrails: [
          "Check DNC/Opt-Out list before outbound action",
          "Quiet Hours: Only trigger SMS 08:00-19:30 local recipient time",
          "Rate Cap: Max 1 auto-SMS per caller per 72 hours"
        ],
        steps: [
          "1. Receive CallStatus === 'no-answer' || 'busy'",
          "2. Wait 45 seconds (humanized delay so it feels natural)",
          "3. Deduplicate caller number in CRM/Google Sheet; skip if contacted today",
          "4. Send Missed-Call Courtesy SMS with {{SHOP}} identifier + 'Reply STOP to opt out'"
        ]
      },
      setupSteps: [
        "Step 1: Import the JSON flow above into Make.com (Free/Core tier), Zapier, or GoHighLevel Workflow Builder.",
        "Step 2: Connect your business VoIP/CRM missed-call trigger (Twilio, Telnyx, OpenPhone, or RingCentral).",
        "Step 3: Enable the 45-second delay and 72-hour deduplication filter so callers never get double-texted.",
        "Step 4: Complete Carrier A2P 10DLC Brand + Campaign verification before turning on unattended automated SMS."
      ],
      aiVoicePrompt:
        "You are the friendly after-hours coordinator for {{SHOP}}, a trusted {{TRADE}} company. Speak concisely in natural {{REGION}} phrasing. Confirm whether the caller has an urgent emergency or a standard estimate request, collect their full name, ZIP/postcode, and callback number, and reassure them that {{OWNER}} personally reviews every message first thing at 8:00 AM.",
      a2pChecklist: [
        "Register your Legal Business Name + EIN/BN in Carrier A2P 10DLC Brand Registry before automated SMS.",
        "Website Privacy Policy clause to copy-paste: 'No mobile information will be shared with third parties/affiliates for marketing/promotional purposes.'",
        "Include 'Reply STOP to opt out' on the first automated text; never use public URL shorteners (bit.ly / tinyurl).",
        "UK PECR Rule: Only automate SMS to numbers captured during an active enquiry or existing customer relationship."
      ]
    }
  };
}
