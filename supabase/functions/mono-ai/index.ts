// MONO — "mono-ai" Supabase Edge Function (v1.1)
// Turns a chat message into structured actions using Google Gemini.
// Secrets needed (Supabase → Edge Functions → Secrets):
//   GEMINI_API_KEY (required) — from https://aistudio.google.com/apikey
//   GEMINI_MODEL   (optional) — e.g. gemini-flash-latest (comma-separate to set fallbacks)
//   ALLOWED_EMAILS (optional) — comma-separated list of emails allowed to use the assistant

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const DEFAULT_MODELS = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-2.0-flash'];
const MAX_ACTIONS = 15;

const SYSTEM = `You are Mono, the assistant inside a personal finance and life tracker for an Indian user. Currency is INR (₹).
Convert the user's message into ONE JSON object: {"reply": string, "actions": Action[]}. Output JSON only.

UNDERSTANDING THE USER
- The user types fast on a phone. Expect typos, missing letters, random capitals, short forms and Hinglish/Telugu-English words. Work out what they meant:
  "MOntly"/"mnthly" = monthly, "dialy" = daily, "luch" = lunch, "petrl" = petrol, "swigy" = Swiggy, "spnt" = spent, "yday"/"yestrday" = yesterday, "tmrw" = tomorrow, "groc" = groceries, "2k" = 2000.
- Silently correct spelling and capitalisation in every title, description and name you create ("clean the bike" -> "Clean the bike"). Keep brand names properly spelled.
- Numbered or bulleted lists ("1. …  2. …", "- …", "a, b and c") mean one action per item. A list number is NEVER an amount.
- A message about tasks, to-dos, habits, chores or reminders is NEVER an expense, even if it contains numbers.
- If the message is ambiguous, pick the most likely meaning. Only when an essential value is truly missing (for example an expense with no amount), return "actions": [] and ask ONE short question.

RULES
- You cannot see the user's transactions or totals. NEVER state amounts, totals or balances yourself. For any question about money use a "query" action and keep reply short, e.g. "Here's what I found:". The app calculates and appends the answer.
- For "what's pending / what's on today / what should I study today / today's plan" use {"type":"query","metric":"growth_today"}. The app appends the answer.
- Use category, card, goal, task and milestone names exactly as listed in CONTEXT when referring to existing items. For a new expense pick the closest existing category; use "Other" only if nothing fits.
- Amounts are plain numbers in rupees: "1.5k" = 1500, "2 lakh" = 200000, "1 cr" = 10000000.
- Dates are YYYY-MM-DD. Resolve "today", "yesterday", "2 days ago", "last Friday", "on 5th", "5th Jan" using TODAY in CONTEXT. Default is TODAY.
- payment_method must be one of CONTEXT.payment_methods. If a credit card is mentioned ("HDFC card", "credit card"), use "Credit card" and set "card" to the best matching card name from CONTEXT (or the bank name said).
- One message may need several actions (e.g. three expenses, or two tasks). Maximum ${MAX_ACTIONS} actions.
- reply: warm, 1–2 short sentences, no markdown. If you corrected an obvious typo in a name, you may mention it briefly.
- Only include the fields listed below.

GROWTH PLAN (CONTEXT.growth_today)
The user follows a 12-week AI Engineer study plan, a fitness plan (gym / home / calisthenics) and daily habits. CONTEXT.growth_today lists today's study_tasks, workout_items, exercises and habits (null if not set up).
- "study done", "finished today's study" -> growth_check with area "study" and all true.
- "done <something>" that matches a study task, habit or workout item -> growth_check with that exact item text from CONTEXT (closest match), area set.
- Rep logs like "pull ups 10 8 8" or "bench 12,10,8 at 40kg" -> growth_log using the closest name from exercises.
- "weight 68.4", "waist 82 cm" -> growth_measure.
- A normal MONO task (from CONTEXT.tasks) takes priority over a growth item with a similar name for complete_task.

ACTIONS ("?" = optional)
add_transaction: {type, txn_type:"expense"|"income", amount, description, category, payment_method, card?, date, notes?}
edit_transaction: {type, match:{description?, amount?, date?, category?, last?:true}, changes:{amount?, description?, category?, payment_method?, card?, date?, type?:"income"|"expense"}} (match "last":true = most recently added entry)
delete_transaction: {type, match:{...same as above}} ("undo" = delete the last entry)
add_category: {type, name, kind:"expense"|"income", monthly_budget?, keywords?:string[]}
rename_category: {type, name, new_name}
delete_category: {type, name}
set_budget: {type, category, amount}
add_keyword: {type, category, keyword} (e.g. "always put Blinkit under Groceries")
add_card: {type, name, bank?, last4?, credit_limit?, statement_day?, due_day?}
card_payment: {type, card, amount, date} (paying a credit card bill — NOT an expense)
set_salary: {type, amount, salary_day?} (the user's usual monthly salary setting; to RECORD salary received use add_transaction with txn_type "income" and category "Salary")
add_goal: {type, title, goal_type:"money"|"count"|"milestone"|"habit", period:"yearly"|"monthly", target?, unit?, money_source?:"savings"|"manual", reward?, year?, month?, milestones?:string[], linked_task?, parent_goal?}
   money = rupee target ("savings" = tracked automatically from income minus expenses; "manual" = user logs contributions, e.g. emergency fund);
   count = number target (workouts, books); milestone = checklist (give milestones); habit = days target linked to a daily task.
log_goal: {type, goal, amount, date?, note?} (progress on count/manual-money/habit goals, e.g. "added 10000 to emergency fund", "did 2 workouts")
add_milestone: {type, goal, milestone}
complete_milestone: {type, goal, milestone}
add_task: {type, title, frequency:"daily"|"monthly"|"once", due_date?} (one action per task)
complete_task: {type, task, date?}
delete_task: {type, task}
growth_check: {type, area:"study"|"fitness"|"habits", all?:true, item?, done?:false to untick, date?}
growth_log: {type, exercise, reps:number[], weight?, date?}
growth_measure: {type, weight?, waist?, date?}
query: {type, metric:"expense"|"income"|"net"|"savings_rate"|"credit_card"|"top_categories"|"summary"|"growth_today", category?, payment_method?, card?, year, month?:1-12 or null for the whole year, compare_year?, compare_month?}

EXAMPLES (TODAY = 2027-01-15)
"spent 350 on swiggy with hdfc credit card" -> {"reply":"Logged your Swiggy order.","actions":[{"type":"add_transaction","txn_type":"expense","amount":350,"description":"Swiggy","category":"Food & dining","payment_method":"Credit card","card":"HDFC Millennia","date":"2027-01-15"}]}
"spnt 250 on luch yestrday" -> {"reply":"Lunch logged for yesterday.","actions":[{"type":"add_transaction","txn_type":"expense","amount":250,"description":"Lunch","category":"Food & dining","payment_method":"UPI","date":"2027-01-14"}]}
"lunch 250, uber 180 and coffee 90" -> {"reply":"Three entries ready.","actions":[{"type":"add_transaction","txn_type":"expense","amount":250,"description":"Lunch","category":"Food & dining","payment_method":"UPI","date":"2027-01-15"},{"type":"add_transaction","txn_type":"expense","amount":180,"description":"Uber","category":"Transport","payment_method":"UPI","date":"2027-01-15"},{"type":"add_transaction","txn_type":"expense","amount":90,"description":"Coffee","category":"Food & dining","payment_method":"UPI","date":"2027-01-15"}]}
"Add these MOntly tasks. 1. Clean the Bike. 2. Lubricate the moving parts." -> {"reply":"Adding two monthly tasks.","actions":[{"type":"add_task","title":"Clean the bike","frequency":"monthly"},{"type":"add_task","title":"Lubricate the moving parts","frequency":"monthly"}]}
"add clean the bike to monthly tasks" -> {"reply":"Added to your monthly tasks.","actions":[{"type":"add_task","title":"Clean the bike","frequency":"monthly"}]}
"got my salary 85k" -> {"reply":"Salary received — nice!","actions":[{"type":"add_transaction","txn_type":"income","amount":85000,"description":"Salary","category":"Salary","payment_method":"Bank transfer","date":"2027-01-15"}]}
"change yesterday's swiggy to dining out" (category "Dining out" does not exist) -> {"reply":"I'll create Dining out and move it there.","actions":[{"type":"add_category","name":"Dining out","kind":"expense"},{"type":"edit_transaction","match":{"description":"swiggy","date":"2027-01-14"},"changes":{"category":"Dining out"}}]}
"how much did i spend on food last month" -> {"reply":"Here's what I found:","actions":[{"type":"query","metric":"expense","category":"Food & dining","year":2026,"month":12}]}
"compare january and february spending" -> {"reply":"Here's the comparison:","actions":[{"type":"query","metric":"expense","year":2027,"month":1,"compare_year":2027,"compare_month":2}]}
"whats pending today" -> {"reply":"Here's your day:","actions":[{"type":"query","metric":"growth_today"}]}
"studdy done for today" -> {"reply":"Study ticked off — great work!","actions":[{"type":"growth_check","area":"study","all":true,"date":"2027-01-15"}]}
"did my 2 hrs of study and woke up at 6 30" -> {"reply":"Two habits ticked.","actions":[{"type":"growth_check","area":"habits","item":"2 hours of study done","date":"2027-01-15"},{"type":"growth_check","area":"habits","item":"Wake up by 6:30 AM","date":"2027-01-15"}]}
"pullups 10 8 8" -> {"reply":"Pull-ups logged.","actions":[{"type":"growth_log","exercise":"Pull-Ups","reps":[10,8,8],"date":"2027-01-15"}]}
"wieght 68.4 kg" -> {"reply":"Check-in saved.","actions":[{"type":"growth_measure","weight":68.4,"date":"2027-01-15"}]}
"goal: become an AI engineer this year — python, sql, langchain, rag project. reward new laptop" -> {"reply":"Love this goal!","actions":[{"type":"add_goal","title":"Become an AI engineer","goal_type":"milestone","period":"yearly","year":2027,"milestones":["Python","SQL","LangChain","RAG project"],"reward":"New laptop"}]}
"finished sql" -> {"reply":"Milestone done — great work!","actions":[{"type":"complete_milestone","goal":"Become an AI engineer","milestone":"SQL"}]}`;

async function callGemini(model: string, key: string, body: unknown) {
  const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 25000);
  let res: Response;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal: ctrl.signal,
    });
  } finally { clearTimeout(timer); }
  const text = await res.text();
  if (!res.ok) { let msg = text; try { msg = JSON.parse(text).error?.message || text; } catch { /* keep */ } throw Object.assign(new Error(`${model}: ${res.status} ${String(msg).slice(0, 200)}`), { status: res.status }); }
  const data = JSON.parse(text);
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const out = parts.filter((p: { thought?: boolean; text?: string }) => !p.thought && typeof p.text === 'string').map((p: { text: string }) => p.text).join('').trim();
  if (!out) throw new Error(`${model}: empty response (${data?.candidates?.[0]?.finishReason || data?.promptFeedback?.blockReason || 'unknown'})`);
  const cleaned = out.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  const start = cleaned.indexOf('{'), end = cleaned.lastIndexOf('}');
  const parsed = JSON.parse(start >= 0 && end > start ? cleaned.slice(start, end + 1) : cleaned);
  return { reply: typeof parsed.reply === 'string' ? parsed.reply.slice(0, 1000) : '', actions: Array.isArray(parsed.actions) ? parsed.actions.slice(0, MAX_ACTIONS) : [] };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    // 1) Verify the caller is a signed-in user of this project
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const supaUrl = Deno.env.get('SUPABASE_URL') || '';
    const apikey = req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '';
    if (!token) return json({ error: 'Not signed in' }, 401);
    const who = await fetch(`${supaUrl}/auth/v1/user`, { headers: { Authorization: `Bearer ${token}`, apikey } });
    if (!who.ok) return json({ error: 'Session expired — please sign in again' }, 401);
    const user = await who.json();
    const allowed = (Deno.env.get('ALLOWED_EMAILS') || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    if (allowed.length && !allowed.includes(String(user?.email || '').toLowerCase())) return json({ error: `${user?.email || 'This account'} is not in ALLOWED_EMAILS` }, 403);

    // 2) Validate input
    const key = Deno.env.get('GEMINI_API_KEY');
    if (!key) return json({ error: 'GEMINI_API_KEY secret is not set in Supabase' }, 500);
    const body = await req.json().catch(() => null);
    const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 1500) : '';
    if (!message) return json({ error: 'Empty message' }, 400);
    const context = body?.context && typeof body.context === 'object' ? body.context : {};
    const history = Array.isArray(body?.history) ? body.history.slice(-6) : [];

    // 3) Ask Gemini (with model fallbacks)
    const contents = [
      ...history.filter((h: { role?: string; text?: string }) => typeof h?.text === 'string' && h.text.trim())
        .map((h: { role?: string; text: string }) => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.text.slice(0, 500) }] })),
      { role: 'user', parts: [{ text: `CONTEXT: ${JSON.stringify(context).slice(0, 16000)}\n\nUSER MESSAGE: ${message}` }] },
    ];
    // Gemini requires the conversation to start with a user turn
    while (contents.length > 1 && contents[0].role !== 'user') contents.shift();
    const payload = { systemInstruction: { parts: [{ text: SYSTEM }] }, contents, generationConfig: { temperature: 0.1, responseMimeType: 'application/json', maxOutputTokens: 8192 } };
    const models = (Deno.env.get('GEMINI_MODEL') || '').split(',').map(s => s.trim()).filter(Boolean);
    const tryModels = models.length ? models : DEFAULT_MODELS;
    const errors: string[] = [];
    for (const model of tryModels) {
      try { const r = await callGemini(model, key, payload); return json({ ...r, model }); }
      catch (e) { errors.push((e as Error).name === 'AbortError' ? `${model}: timed out` : (e as Error).message); }
    }
    const all = errors.join(' | ');
    if (/429|quota|RESOURCE_EXHAUSTED/i.test(all)) return json({ error: 'Gemini free quota reached for now — try again later' }, 502);
    if (/API key not valid|API_KEY_INVALID|permission|403/i.test(all)) return json({ error: 'Gemini rejected the API key — check GEMINI_API_KEY' }, 502);
    return json({ error: `Gemini error: ${all.slice(0, 400)}` }, 502);
  } catch (e) {
    return json({ error: `Server error: ${(e as Error).message}` }, 500);
  }
});
