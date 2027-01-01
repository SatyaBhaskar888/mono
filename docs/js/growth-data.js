// MONO — Growth plan content (ported from Bhaskar's Growth Tracker)
// Study plan (12 weeks), fitness plans and default habits. Pure data.
export const SRC={
 py:["Python official tutorial","https://docs.python.org/3/tutorial/"],
 pyd:["Pydantic docs","https://docs.pydantic.dev/"],
 pytest:["pytest getting started","https://docs.pytest.org/en/stable/getting-started.html"],
 lc:["LangChain Python docs","https://python.langchain.com/"],
 lcg:["LangChain Google Gemini integration","https://python.langchain.com/docs/integrations/chat/google_generative_ai/"],
 jose:["Udemy - LangChain with Python Bootcamp (Jose Portilla)","https://www.udemy.com/"],
 pgv:["pgvector (GitHub)","https://github.com/pgvector/pgvector"],
 lgdocs:["LangGraph docs","https://langchain-ai.github.io/langgraph/"],
 dlai:["DeepLearning.AI short courses","https://www.deeplearning.ai/short-courses/"],
 mcp:["Model Context Protocol docs","https://modelcontextprotocol.io/"],
 fastapi:["FastAPI tutorial","https://fastapi.tiangolo.com/tutorial/"],
 docker:["Docker get started","https://docs.docker.com/get-started/"],
 aws:["AWS Free Tier","https://aws.amazon.com/free/"],
 ecs:["Amazon ECS developer guide","https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html"],
 lambda:["AWS Lambda developer guide","https://docs.aws.amazon.com/lambda/latest/dg/welcome.html"],
 lc_code:["LeetCode","https://leetcode.com/"],
 pandas:["pandas getting started","https://pandas.pydata.org/docs/getting_started/index.html"],
 sqla:["SQLAlchemy tutorial","https://docs.sqlalchemy.org/en/20/tutorial/"],
 neo4j:["Neo4j Cypher manual","https://neo4j.com/docs/cypher-manual/current/"],
 owasp:["OWASP Top 10 for LLM Applications","https://owasp.org/www-project-top-10-for-large-language-model-applications/"],
 langsmith:["LangSmith docs","https://docs.smith.langchain.com/"],
 git:["Pro Git book","https://git-scm.com/book/en/v2"]
};
export const WEEKS=[
{t:"Python foundations I (Copilot OFF)",src:["py","git"],acc:"Pricing calculator CLI reads a CSV, validates rows, calculates margin/discount, writes JSON. Written without AI, pushed to GitHub, and you can explain every line.",days:[
["Setup + control flow",["Create GitHub repo 'ai-engineer-journey' and a venv","Python tutorial: control flow (if, for, while, range)","Write 10 small exercises in exercises/day1.py","Commit and push"]],
["Functions",["Learn functions, default args, *args/**kwargs, scope","Write price functions: discount(), margin(), net_price()","Add docstrings to every function","Commit"]],
["Data structures",["Lists, dicts, sets, tuples, comprehensions","Group sample transactions by customer using a dict","Find the top 3 products by revenue","Commit"]],
["Files, CSV and JSON",["pathlib, the csv module, the json module","Read a CSV of 50 quotes and compute margins","Write the results to output.json","Commit"]],
["Errors and logging",["try/except/finally, custom exceptions","logging module: levels and format","Reject invalid rows (negative price, empty SKU) and log them","Commit"]],
["Modules and packages",["Modules, packages, if __name__ == '__main__'","Refactor the code into a package: pricing/","Create requirements.txt and a README","Commit"]],
["Review and mini-project",["Finish the pricing calculator CLI (argparse)","Re-read the week's code without AI and explain it aloud","Write 5 notes on what was hard","Weekly fitness check-in (weight, waist, photo)"]]]},
{t:"Python foundations II",src:["py","pyd","pytest"],acc:"W1 project refactored to OOP + type hints + Pydantic, 10+ pytest tests passing, and a plain-Python script calling the Gemini API using a key from .env.",days:[
["OOP basics",["Classes, __init__, methods, attributes","Model Product and Transaction classes","Add a __repr__ to each","Commit"]],
["Inheritance and dataclasses",["Inheritance vs composition; @dataclass","Build a PricingRule base class and 2 subclasses (Discount, Escalation)","Apply the rules to the transactions","Commit"]],
["Type hints and Pydantic",["Type hints, Optional, list[str]","Pydantic BaseModel and validation errors","Validate the CSV rows with Pydantic","Commit"]],
["Testing",["pytest: asserts, fixtures, parametrize","Write 10 tests for the pricing functions","Make all tests pass","Commit"]],
["APIs and env vars",["The requests library, HTTP status codes","Store the API key in .env with python-dotenv (never commit it)","Call the Gemini API from plain Python","Commit"]],
["Async basics",["async/await, asyncio.gather","Make 3 Gemini calls concurrently and compare timing","Note when async helps","Commit"]],
["Review",["Refactor the W1 CLI to OOP + Pydantic + tests","Solve 3 LeetCode easy problems (arrays/hash maps)","Update the README","Weekly fitness check-in"]]]},
{t:"LangChain fundamentals (with Gemini)",src:["jose","lc","lcg"],acc:"A small 'SOP Q&A v0' answers questions from 3 sample documents using retrieval, and returns structured output (Pydantic).",days:[
["LLM basics + setup",["Learn tokens, context window, temperature","Install langchain and langchain-google-genai","Call ChatGoogleGenerativeAI with .invoke()","Jose course: the matching intro lectures"]],
["Prompts and chains",["ChatPromptTemplate, system/human messages","LCEL: prompt | llm | parser","Build a chain that explains a pricing rule simply","Commit"]],
["Structured output",["Output parsers vs .with_structured_output()","Extract {product, price, discount} from free text into Pydantic","Handle parsing failures","Commit"]],
["Tool calling",["The @tool decorator and bind_tools()","Make a margin-calculator tool that the LLM calls","Inspect tool_calls in the response","Commit"]],
["Loaders and splitting",["Document loaders (PDF/TXT)","RecursiveCharacterTextSplitter: chunk size and overlap","Write 3 synthetic pricing SOP documents","Commit"]],
["Embeddings and vector stores",["What embeddings are and what cosine similarity means","Gemini embeddings + an in-memory vector store","Run a similarity search and inspect the results","Commit"]],
["Review: SOP Q&A v0",["Build the retrieval + answer chain","Try 3 chunk sizes and note the differences","Write a README section","Weekly fitness check-in"]]]},
{t:"RAG properly + PostgreSQL pgvector",src:["pgv","lc","langsmith"],acc:"RAG v1 on pgvector scores at least 16/20 on your own test set, shows source citations, and says 'I don't know' when the answer isn't in the documents.",days:[
["pgvector setup",["Install the pgvector extension in PostgreSQL","Create a table with a vector column","Insert and query embeddings with SQL","Commit"]],
["PGVector in LangChain",["Install the langchain-postgres package","Ingest the SOP documents with metadata (source, section)","Verify the rows in PostgreSQL","Commit"]],
["Retrieval chain with citations",["Retriever: k, MMR","Return answer + source names","Format the citations clearly","Commit"]],
["Evaluation set",["Write 20 questions with expected answers","Script: run all 20 and save the results to CSV","Measure the retrieval hit rate","Commit"]],
["Improve retrieval",["Experiment with chunk size, metadata filters and k","Re-run the eval and compare scores","Record what improved","Commit"]],
["Grounding and refusals",["A prompt that answers only from the given context","Add 5 questions with no answer in the docs","Check that it refuses correctly","Commit"]],
["Review: RAG v1",["README: architecture + eval table","Clean up the code","LeetCode: 2 easy problems","Weekly fitness check-in"]]]},
{t:"Data pipeline + SQL tool (your data edge)",src:["pandas","sqla","owasp"],acc:"One command runs raw CSV → clean → PostgreSQL star schema with quality checks, and a read-only SQL tool answers 10 data questions correctly.",days:[
["Synthetic dataset",["Generate about 5k quote rows with pandas/numpy (customers, products, regions, win/loss, price, cost)","Save to data/raw/","Commit"]],
["Pipeline: clean and load",["Clean with pandas (types, nulls, duplicates)","Load into PostgreSQL with SQLAlchemy","Make the load idempotent (rerun-safe)","Commit"]],
["Data model",["Star schema: fact_quotes, dim_product, dim_customer","SQL views: win rate, average margin by product/region","Test the views","Commit"]],
["Data quality",["Checks: nulls, ranges, referential integrity","Log failures; fail the pipeline on critical issues","pytest tests for the checks","Commit"]],
["SQL tool for the LLM",["LangChain SQLDatabase + a query tool","Create a read-only PostgreSQL user","Ask 10 business questions","Commit"]],
["SQL safety",["Allow-list the tables, LIMIT rows, block DML","Read the OWASP LLM Top 10 (prompt injection)","Try 5 malicious prompts and fix any gaps","Commit"]],
["Review",["Run the pipeline end-to-end with one command","README diagram of the pipeline","LeetCode: 2 problems","Weekly fitness check-in"]]]},
{t:"Agents with LangGraph",src:["dlai","lgdocs"],acc:"Pricing Agent v1 (LangGraph) routes between SQL and RAG tools, needs human approval for any action, stops safely, and gets at least 12/15 test questions right.",days:[
["DLAI: AI Agents in LangGraph (part 1)",["Watch the lessons: build an agent from scratch","Re-type the code yourself and run it","Notes: what state, nodes and edges are"]],
["DLAI: AI Agents in LangGraph (part 2)",["Lessons: LangGraph components + agentic search","Run the notebooks with Gemini","Notes"]],
["DLAI: AI Agents in LangGraph (part 3)",["Lessons: persistence, streaming, human-in-the-loop","Run the notebooks","Notes"]],
["Build Pricing Agent v1",["StateGraph: router → sql_tool / rag_tool → answer","Do calculations in Python tools, not the LLM","Test 5 questions","Commit"]],
["Memory + approval",["Checkpointer (in-memory, then Postgres)","Add a human-approval interrupt before any 'change' action","Test the approve and reject paths","Commit"]],
["Robustness",["Retries, max iterations, timeouts","Graceful error messages","Log every tool call","Commit"]],
["Review",["Run 15 test questions and record the pass rate","Draw the graph (Mermaid) in the README","Weekly fitness check-in"]]]},
{t:"MCP: tool integration",src:["mcp","dlai"],acc:"The pricing tools run as an MCP server, the LangGraph agent uses them through MCP, and the security notes are written.",days:[
["MCP concepts",["Read the MCP intro: host, client, server","Tools vs resources vs prompts","Write a one-page summary in your own words"]],
["DLAI MCP course + first server",["Take a DeepLearning.AI MCP short course (first half)","Build a hello-world MCP server with the Python SDK (FastMCP)","Commit"]],
["Pricing MCP server",["Expose get_win_rate, get_margin and search_sop as MCP tools","Validate the inputs","Commit"]],
["Agent ↔ MCP",["Use langchain-mcp-adapters to load the MCP tools into the agent","Re-run the 15 test questions","Commit"]],
["Testing MCP",["Test the server with MCP Inspector","Handle tool errors and timeouts","Commit"]],
["Security",["Least privilege, auth, and input validation for tools","Never expose write tools without approval","Document the decisions"]],
["Review",["Architecture diagram: agent + MCP + DB","Update the README","Weekly fitness check-in"]]]},
{t:"FastAPI + evaluation",src:["fastapi","langsmith"],acc:"The agent is served at POST /ask with tests, a /health endpoint, and an automated eval report (accuracy, latency, token cost) in the README.",days:[
["FastAPI basics",["Path operations, request/response models","Run with uvicorn, try /docs","Commit"]],
["/ask endpoint",["Wrap the agent in an async endpoint","Return the answer + sources + tool calls","Commit"]],
["Production basics",["Settings from env, structured logging","/health endpoint, proper error codes","Commit"]],
["API tests",["FastAPI TestClient tests","Mock the LLM for fast tests","Commit"]],
["Eval harness",["Script that hits the API with the test set","Metrics: accuracy, p50/p95 latency, tokens","Optional: LangSmith tracing"]],
["LLM-as-judge",["Use a model to grade answers; learn its limits","Compare 2 prompt versions","Record the winner and why"]],
["Review",["Eval report in the README","Cleanup and refactor","Weekly fitness check-in"]]]},
{t:"Docker + AWS setup",src:["docker","aws"],acc:"'docker compose up' starts the API + Postgres/pgvector locally, the image is in Amazon ECR, and AWS billing alerts are on.",days:[
["Docker basics",["Images, containers, layers","Docker get-started guide","Run postgres + pgvector in a container"]],
["Dockerize the API",["Write a Dockerfile and .dockerignore","Pass env vars and secrets safely","Build and run","Commit"]],
["Docker Compose",["Compose: API + DB + volume","Seed the database on start","Commit"]],
["Better images",["Multi-stage builds, slim base, non-root user","Compare image sizes","Commit"]],
["AWS account safety",["Root MFA, IAM user, billing budget + alerts","Install the AWS CLI and configure it","Read what the Free Tier covers"]],
["Amazon ECR",["Create a repository","Push your image","Note the commands in your README"]],
["Review",["Full local run from a fresh clone","Update the README","Weekly fitness check-in"]]]},
{t:"Deploy on AWS (EC2, ECS, Lambda)",src:["aws","ecs","lambda"],acc:"The agent is reachable at a public URL (EC2 or ECS), logs are visible in CloudWatch, secrets aren't in code, and unused resources are deleted.",days:[
["EC2",["Launch a small instance, security group, SSH key","Install Docker and run your container","Hit /health from your laptop"]],
["Database choice",["Option A: Postgres in compose on EC2 (cheapest)","Option B: RDS (note the cost)","Decide and document why"]],
["ECS concepts",["Cluster, task definition, service, Fargate","Read the ECS developer guide basics","Sketch your deployment"]],
["Deploy to ECS",["Create a task definition from the ECR image","Run a service; view the logs in CloudWatch","Commit the infrastructure notes"]],
["Secrets",["Move the API key to Secrets Manager or SSM Parameter Store","Note how HTTPS would be added","Commit"]],
["Lambda (optional)",["Build a small Lambda: e.g., trigger re-ingestion on an S3 upload","Compare Lambda vs ECS in your notes","Delete unused resources"]],
["Review",["Record the public demo URL","Check AWS costs","Weekly fitness check-in"]]]},
{t:"Advanced: memory + knowledge graphs",src:["dlai","neo4j"],acc:"The agent remembers user preferences across sessions, a knowledge-graph prototype is compared with vector RAG, and the eval is re-run with no regression.",days:[
["DLAI: Long-Term Agentic Memory (part 1)",["Semantic, episodic and procedural memory","Run the notebooks","Notes"]],
["Add memory to your agent",["Store user preferences (e.g., default region)","Test across 2 sessions","Commit"]],
["DLAI: Knowledge Graphs for RAG (part 1)",["Graph basics, Cypher queries","Run the notebooks","Notes"]],
["Product-hierarchy graph",["Model product → family → segment in Neo4j","Answer 3 questions with Cypher","Compare with vector RAG"]],
["Guardrails and cost",["Prompt-injection test set, input/output checks","Response caching, a cheaper model for routing","Measure the cost change"]],
["Multi-agent overview",["Supervisor pattern basics","Decide whether you need it (usually not)","Write down your reasoning"]],
["Review",["Re-run the full eval","Update the README with v2 features","Weekly fitness check-in"]]]},
{t:"Job readiness",src:["lc_code"],acc:"Polished GitHub repo, a 3-minute demo video, an updated honest resume, 2 mock interviews done, and 10+ applications sent (including internal LTIMindtree GenAI projects).",days:[
["GitHub polish",["README: problem, architecture, setup, eval results","Pin the repo on your profile","Remove any secrets from git history"]],
["Demo",["Record a 3-minute demo video","Draft a LinkedIn post about the project"]],
["Resume",["Title: AI Engineer with a SQL and data background","Write honest bullets: what YOU built and measured","Get one person to review it"]],
["Concept interview prep",["50 questions on LLMs, RAG, agents, MCP and evals","Answer them aloud, 2 minutes each"]],
["System design",["Design a RAG assistant for 10k users","Cover caching, scaling, evals, security and cost"]],
["Coding rounds",["3 LeetCode easy/medium problems","5 SQL interview problems","Time yourself"]],
["Launch",["Do 1 mock interview","Apply to 10 roles + internal GenAI opportunities","Weekly fitness check-in; celebrate 🎉"]]]}
];
export const EXTRAS=[
["Prompt engineering patterns","Few-shot, chain-of-thought style prompting, prompt versioning."],
["LLM security","OWASP Top 10 for LLM apps, prompt injection, data leakage, tool permissions."],
["Observability","Tracing (LangSmith or OpenTelemetry), cost and latency dashboards."],
["CI/CD","GitHub Actions: run tests + eval on every push."],
["Fine-tuning basics","When to fine-tune vs use RAG; LoRA at a concept level."],
["ML fundamentals (later)","Regression, classification, train/test split, metrics. Builds on your XGBoost exposure."],
["Statistics refresh","Distributions, hypothesis testing, A/B tests (your rating was 1)."],
["DSA steady practice","About 2 LeetCode problems a week: arrays, hash maps, strings, trees."],
["PySpark + Databricks (after 3 months)","6-8 weeks to add the data engineering depth discussed earlier."],
["Communication","Explaining AI trade-offs to clients. Your consulting experience is an advantage here."]
];

// ---------------- DATA: FITNESS ----------------
export const FIT={
 Push:{A:["Push-ups 4 × 22-25 (stop 2-3 reps before failure)","Diamond push-ups 3 × 12","Pike push-ups 3 × 10","Dips (bars or chairs) 3 × 10"],
       B:["Decline push-ups 4 × 15","Archer push-ups 3 × 6 per side","Elevated pike push-ups 3 × 10","Dips 4 × 12"],
       C:["Archer push-ups 4 × 8 per side","Pseudo-planche push-ups 4 × 10","Wall handstand hold 3 × 30 s","Dips 4 × 15"]},
 Pull:{A:["Pull-ups 5 × max (or 5 × 3 slow negatives)","Inverted rows (table or low bar) 3 × 12","Chin-ups 3 × max","Scapular pulls 3 × 10"],
       B:["Pull-ups 5 × 6-8","Chin-ups 3 × 8","Feet-elevated rows 3 × 12","Dead hang 3 × 40 s"],
       C:["Pull-ups 5 × 8-10 (add a backpack if easy)","Archer rows 3 × 8 per side","Chin-ups 4 × 10","Dead hang 3 × 60 s"]},
 Legs:{A:["Bodyweight squats 4 × 25","Reverse lunges 3 × 12 per leg","Glute bridges 3 × 20","Calf raises 3 × 25"],
       B:["Bulgarian split squats 4 × 10 per leg","Jump squats 3 × 15","Single-leg glute bridges 3 × 15","Wall sit 3 × 45 s"],
       C:["Pistol squat to box 4 × 6 per leg","Bulgarian split squats 4 × 12","Jump lunges 3 × 20","Nordic curl negatives 3 × 5"]},
 Core:{A:["Plank 3 × 45 s","Dead bug 3 × 12","Hollow body hold 3 × 20 s","Lying leg raises 3 × 12","Side plank 2 × 30 s per side"],
       B:["Hollow body hold 3 × 30 s","Hanging knee raises 3 × 12","Bicycle crunches 3 × 20","Side plank hip dips 3 × 12 per side","Plank 3 × 60 s"],
       C:["Hanging leg raises 4 × 10","L-sit (floor or parallettes) 4 × 15 s","Hollow rocks 3 × 20","Dragon flag negatives 3 × 5 (or ab wheel 3 × 10)","Stomach vacuum 3 × 20 s"]},
 Finisher:{A:["Brisk 20-min walk after the workout"],B:["Burpees: 6 rounds of 30 s on / 30 s off"],C:["Burpees + mountain climbers: 8 rounds of 30 s on / 30 s off"]}
};
// Monday=0
export const WEEKPLAN=[
 {n:"Push + Core",parts:["Push","Core"]},
 {n:"Pull + Core",parts:["Pull","Core"]},
 {n:"Legs + Core",parts:["Legs","Core"]},
 {n:"Active recovery",rec:["Brisk walk 45 min","Mobility/stretching 15 min (hips, hamstrings, shoulders)"]},
 {n:"Push + Core + Finisher",parts:["Push","Core","Finisher"]},
 {n:"Pull + Legs + Finisher",parts:["Pull","Legs","Finisher"]},
 {n:"Rest",rec:["Easy 30-min walk","Full-body stretch 10 min","Plan meals for the week"]}
];
export const FIT_DAILY=["Warm-up 5-8 min (joint circles, jumping jacks, scapular push-ups)","Protein 120-140 g","Calories around 2,000-2,100 kcal (estimate; adjust using weekly trend)","Steps 8,000-10,000","Water 3 L"];

// ---------------- DATA: GYM + HOME WORKOUT LOG ----------------
// Each exercise: [gym name, sets, reps, home alternative, weight field?]
export const WL={
 pull:{n:"Pull Day (Back & Biceps)",warm:["Warm-up: Light stretching + 1 light set of pull-downs","Warm-up: Band pull-aparts × 20 + dead hang 30 s"],ex:[
  ["Warm-up: Single-Arm Cable Pull",3,"10-15","Warm-up: Single-arm band row (band anchored at chest height)"],
  ["Pull-Ups",3,"10-12","Pull-Ups (add a loaded backpack once 12 reps is easy)"],
  ["Lat Pulldowns",3,"10-12","Kneeling band lat pulldown (band anchored high), 2-s squeeze at the bottom"],
  ["Seated Machine Row",3,"10-15","Feet-elevated inverted rows (sturdy table or low bar), 2-s hold at the top"],
  ["Smith Machine Deadlift (target 50-100 kg)",3,"10-12","Single-leg Romanian deadlift with loaded backpack (per leg), 3-s lowering",true],
  ["Cable Rope Pullover",3,"15","Band straight-arm pulldown (band anchored high)"],
  ["EZ Bar Curls - Close & Wide Grip",3,"10-12","Band or backpack curls - close & wide grip, 3-s lowering"],
  ["Hammer Curls",3,"10-12","Band or backpack hammer curls (neutral grip)"]]},
 push:{n:"Push Day (Chest, Shoulders, Triceps, Traps)",warm:["Warm-up: Basic stretching","Warm-up: Basic stretching + 2 × 10 scapular push-ups"],ex:[
  ["Push-Ups",4,"25","Push-Ups"],
  ["Bench Press / Pec Deck Fly",3,"8-12","Weighted (backpack) deficit push-ups between two chairs, 3-s lowering"],
  ["Incline Dumbbell Press",3,"10-15","Decline push-ups, feet on a bed or chair (upper chest)"],
  ["Cable Fly - Low to High",3,"12-15","Band fly low to high (band anchored low)"],
  ["Dumbbell Shoulder Press",3,"8-12","Feet-elevated pike push-ups"],
  ["Seated Dumbbell Front Raises",3,"10-12","Band front raises (stand on the band)"],
  ["Tricep Pushdowns",3,"10-12","Band tricep pushdowns (band anchored high)"],
  ["Overhead Dumbbell Extension",3,"12-15","Band overhead tricep extension"],
  ["Dumbbell Shrugs",3,"15-20","Backpack or band shrugs, 2-s hold at the top"]]},
 legs:{n:"Legs, Abs & Forearms",warm:["Warm-up: Cycling 5 min + leg stretches (2-3 variations × 10)","Warm-up: Jog in place / jumping jacks 5 min + leg stretches (2-3 variations × 10)"],ex:[
  ["Smith Machine Squats",4,"12-15","Bulgarian split squats with loaded backpack (per leg)",true],
  ["Leg Extensions",4,"15-20","Sissy squats (hold a door frame) or band leg extensions"],
  ["Hamstring Curls / Seated Leg Curls",3,"10-12","Sliding leg curls (towel on a smooth floor) or Nordic curl negatives"],
  ["Calf Raises",3,"12-15","Single-leg calf raises on a step (per leg), 2-s pause at the bottom"],
  ["Cable Crunches",4,"15-25","Kneeling band crunches (band anchored high)"],
  ["Weighted Decline Bench Crunches",4,"10-15","Weighted (backpack) crunches with feet on a bed, or V-ups"],
  ["Hanging Leg Raises",3,"10-15","Hanging leg raises (pull-up bar)"],
  ["Dumbbell Twists",3,"20","Russian twists holding the backpack"],
  ["Reverse Cable Rod Curl",3,"25","Band reverse curls (overhand grip)"]]}
};
export const WL_WEEK=["pull","push","legs","pull","push","legs",null]; // Mon..Sun

// ---------------- DATA: HABITS ----------------
export const HABITS=["Wake up by 6:30 AM","Sleep 7-8 hours (in bed by 11 PM)","2 hours of study done","Coded without Copilot first","No social media until study is done","No sugary drinks or junk food","10 min sunlight / outdoors","10 min reading (non-technical)","Journal: 3 lines (what I learned, what went well, what to fix)","Screens off 30 min before bed"];

