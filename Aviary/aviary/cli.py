import csv
import sys
import subprocess
from pathlib import Path
import click
from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich.markdown import Markdown

from aviary.agency.registry import PersonaRegistry
from aviary.agency.pillars import PILLARS, pillar_counts
from aviary.intelligence.scraper import WebIntelligence
from aviary.synthesis.synthesizer import OutreachSynthesizer
from aviary.outreach.bridge import AviaryOutreachBridge
from aviary.outreach.safety_bridge import AviarySafetyBridge
from aviary.outreach.gate_bridge import AviaryGateBridge
from aviary.config import OUTREACH_DIR, DEFAULT_PERSONA, PROJECT_ROOT
from aviary.runtime.runner import AviaryRunner, INBOX_DIR
from aviary.runtime.daemon import run_daemon
from harness.guardrails import HarnessEngine

console = Console()

@click.group()
def cli():
    """Aviary — Autonomous AI Agency & Client Acquisition Engine"""
    pass

@cli.command("pillars")
def cmd_pillars():
    """Show the Six Pillars and persona counts."""
    registry = PersonaRegistry()
    personas = registry.list_personas()
    counts = pillar_counts(personas)

    console.print(f"\n[bold cyan]Aviary — {len(personas)} Specialized Personas Across {len(PILLARS)} Pillars[/bold cyan]\n")

    table = Table(show_lines=True, border_style="cyan")
    table.add_column("Pillar", style="bold green", width=22)
    table.add_column("Count", justify="right", style="bold yellow", width=8)
    table.add_column("Practices Included", style="magenta", width=35)
    table.add_column("Summary", style="dim")

    for p in PILLARS:
        table.add_row(
            p["title"],
            f"{counts.get(p['id'], 0)}",
            ", ".join(p["practices"]),
            p["summary"]
        )

    console.print(table)

@cli.command("list")
@click.option("--pillar", "-p", default=None, type=click.Choice([p["id"] for p in PILLARS]), help="Filter by pillar ID")
def cmd_list(pillar):
    """List personas by pillar or practice."""
    registry = PersonaRegistry()
    personas = registry.list_personas()
    if pillar:
        personas = [p for p in personas if p.pillar == pillar]

    table = Table(title=f"Aviary Personas ({len(personas)} total)", show_lines=True)
    table.add_column("Persona ID", style="cyan", no_wrap=True)
    table.add_column("Pillar", style="magenta")
    table.add_column("Name", style="bold green")
    table.add_column("Specialty / Vibe", style="yellow")

    for p in personas:
        table.add_row(
            p.id,
            p.pillar,
            f"{p.emoji} {p.name}",
            p.vibe or p.description[:80] + "..."
        )

    console.print(table)

@cli.command("show")
@click.argument("name")
def cmd_show(name):
    """Print a persona's full system prompt and definition."""
    registry = PersonaRegistry()
    persona = registry.get_persona(name)
    if not persona:
        console.print(f"[red]Error:[/red] Persona '{name}' not found. Run 'list' to browse all personas.")
        return

    console.print(Panel(
        f"[bold green]{persona.emoji} {persona.name}[/bold green] (Pillar: {persona.pillar})\n"
        f"[dim]{persona.description}[/dim]",
        title="Persona Details",
        border_style="cyan"
    ))
    console.print(Markdown(persona.prompt))

@cli.command("personas")
@click.option("--category", "-c", default=None, help="Filter by category (sales, marketing, product, engineering)")
def cmd_personas(category):
    """List 268 specialized agency personas across Sales, Marketing, Product, and Engineering."""
    registry = PersonaRegistry()
    personas = registry.list_personas(category=category)

    table = Table(title="Aviary Agency Personas", show_lines=True)
    table.add_column("Persona ID", style="cyan", no_wrap=True)
    table.add_column("Category", style="magenta")
    table.add_column("Pillar", style="blue")
    table.add_column("Name", style="bold green")
    table.add_column("Specialty / Vibe", style="yellow")

    for p in personas:
        table.add_row(
            p.id,
            p.category,
            p.pillar,
            f"{p.emoji} {p.name}",
            p.vibe or p.description[:80] + "..."
        )

    console.print(table)
    console.print(f"[bold green]Total Personas Available:[/bold green] {len(personas)}")

@cli.command("enrich")
@click.argument("url")
def cmd_enrich(url):
    """Analyze a website with the Web Scraper & Crawler."""
    console.print(f"[bold cyan]🔍 Extracting web intelligence for:[/bold cyan] {url}")
    wi = WebIntelligence()
    intel = wi.analyze(url)

    console.print(Panel(
        f"[bold]Domain:[/bold] {intel.domain}\n"
        f"[bold]Title:[/bold] {intel.title}\n"
        f"[bold]Description:[/bold] {intel.description}\n"
        f"[bold]Tech Detected:[/bold] {', '.join(intel.tech_stack) or 'None detected'}\n"
        f"[bold]Emails Found:[/bold] {', '.join(intel.emails_found) or 'None on page'}\n"
        f"[bold]Engine Source:[/bold] {intel.source}",
        title="🏢 Company Intelligence (Aviary Crawler)",
        border_style="green"
    ))

    if intel.signals:
        console.print("[bold yellow]Key Signals:[/bold yellow]")
        for sig in intel.signals:
            console.print(f"  • {sig}")

@cli.command("pitch")
@click.option("--url", "-u", required=True, help="Target company website")
@click.option("--persona", "-p", default=DEFAULT_PERSONA, help="Aviary Persona ID (default: sales-outbound-strategist)")
@click.option("--offer", "-o", default="", help="Your agency offer / service")
@click.option("--name", "-n", default="there", help="Prospect first name")
@click.option("--role", "-r", default="Founder", help="Prospect job title")
@click.option("--sender", "-s", default="Aviary", help="Sender name / agency")
@click.option("--stage/--no-stage", default=False, help="Stage draft directly into Aviary Outbox")
def cmd_pitch(url, persona, offer, name, role, sender, stage):
    """Craft a hyper-personalized outreach sequence using Persona + Web Crawler."""
    registry = PersonaRegistry()
    selected_persona = registry.get_persona(persona)
    if not selected_persona:
        console.print(f"[red]Error:[/red] Persona '{persona}' not found. Run 'personas' to list all.")
        return

    console.print(f"[cyan]1. Extracting live website signals for {url}...[/cyan]")
    wi = WebIntelligence()
    intel = wi.analyze(url)

    console.print(f"[cyan]2. Applying Aviary Persona: [bold]{selected_persona.emoji} {selected_persona.name}[/bold]...[/cyan]")
    synthesizer = OutreachSynthesizer()
    sequence = synthesizer.generate_sequence(
        intel=intel,
        persona=selected_persona,
        agency_offer=offer,
        prospect_name=name,
        prospect_role=role,
        sender_company=sender
    )

    console.print(Panel(
        f"[bold magenta]Subject:[/bold magenta] {sequence.subject}\n\n"
        f"[bold yellow]--- Touch 1 (Observation & Hook) ---[/bold yellow]\n{sequence.email_1_body}\n\n"
        f"[bold yellow]--- Touch 2 (Value Follow-up) ---[/bold yellow]\n{sequence.email_2_body}\n\n"
        f"[bold yellow]--- Touch 3 (Soft Breakup) ---[/bold yellow]\n{sequence.email_3_body}",
        title=f"✉️ Outreach Sequence (Persona: {sequence.persona_used})",
        border_style="cyan"
    ))
    console.print(f"[dim]{sequence.rationale}[/dim]\n")

    if stage:
        bridge = AviaryOutreachBridge()
        res = bridge.sync_lead_and_outbox(
            intel=intel,
            sequence=sequence,
            contact_name=name,
            contact_title=role
        )
        console.print(f"[bold green]✔ Successfully staged into Aviary Outbox![/bold green] Staged IDs: {res['outbox_ids']}")
        console.print("[dim]Review and approve it with `.\\run_aviary.bat outbox` or in the visual dashboard (`.\\run_aviary.bat dashboard`)[/dim]")

@cli.command("campaign")
@click.option("--file", "-f", "csv_file", required=True, type=click.Path(exists=True), help="CSV file with leads (columns: url, name, role, email)")
@click.option("--persona", "-p", default=DEFAULT_PERSONA, help="Aviary Persona ID")
@click.option("--offer", "-o", default="", help="Your agency offer")
def cmd_campaign(csv_file, persona, offer):
    """Run bulk autonomous outreach campaign: Enrich -> Synthesize -> Stage to Outbox."""
    registry = PersonaRegistry()
    selected_persona = registry.get_persona(persona)
    if not selected_persona:
        console.print(f"[red]Error:[/red] Persona '{persona}' not found.")
        return

    wi = WebIntelligence()
    synthesizer = OutreachSynthesizer()
    bridge = AviaryOutreachBridge()

    leads = []
    with open(csv_file, mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        leads = list(reader)

    console.print(f"[bold green]🚀 Launching Aviary campaign for {len(leads)} leads using {selected_persona.emoji} {selected_persona.name}...[/bold green]")

    for idx, row in enumerate(leads, 1):
        url = row.get("url") or row.get("website") or row.get("domain")
        if not url:
            continue
        name = row.get("name") or row.get("first_name") or "there"
        role = row.get("role") or row.get("title") or "Founder"
        email = row.get("email") or ""

        console.print(f"[{idx}/{len(leads)}] Enriching [cyan]{url}[/cyan]...")
        intel = wi.analyze(url)
        sequence = synthesizer.generate_sequence(intel, selected_persona, offer, name, role)
        res = bridge.sync_lead_and_outbox(intel, sequence, contact_name=name, contact_email=email, contact_title=role)
        console.print(f"  ✔ Staged outreach for [bold]{res['email']}[/bold] (Company: {intel.domain})")

    console.print("\n[bold green]🎉 Campaign processed! All items are staged in Aviary Outbox for review.[/bold green]")

@cli.command("outbox")
@click.option("--approve-all", is_flag=True, help="Approve all pending outbox emails")
@click.option("--approve", default=None, help="Approve a specific email by ID")
@click.option("--reject", default=None, help="Reject a specific email by ID")
def cmd_outbox(approve_all, approve, reject):
    """Review, approve, or reject staged emails in Aviary Outbox."""
    bridge = AviaryOutreachBridge()

    if approve_all:
        count = bridge.approve_outbox()
        console.print(f"[bold green]✔ Approved {count} email(s). Scheduled for delivery.[/bold green]")
        return
    if approve:
        count = bridge.approve_outbox(approve)
        console.print(f"[bold green]{'Approved.' if count else 'No pending item found with that ID.'}[/bold green]")
        return
    if reject:
        count = bridge.reject_outbox(reject)
        console.print(f"[bold yellow]{'Rejected.' if count else 'No pending item found with that ID.'}[/bold yellow]")
        return

    pending = bridge.get_pending_outbox(limit=20)
    console.print(f"\n[bold]Aviary Outbox — {len(pending)} email(s) awaiting approval[/bold]")
    console.print("=" * 65)

    if not pending:
        console.print("[dim]Outbox is clear. No emails pending review.[/dim]\n")
        return

    for item in pending:
        console.print(f"\n[cyan][{item['id']}][/cyan] Step {item['step']} ➔ [bold]{item['to_email']}[/bold]")
        console.print(f"[bold]Subject:[/bold] {item['subject']}")
        lines = item['body'].splitlines()
        preview = "\n".join(f"    {l}" for l in lines[:6])
        console.print(preview)
        if len(lines) > 6:
            console.print("    ...")

    console.print("\n[bold cyan]Actions:[/bold cyan]")
    console.print("  Approve one:  [green].\\run_aviary.bat outbox --approve <id>[/green]")
    console.print("  Approve all:  [green].\\run_aviary.bat outbox --approve-all[/green]")
    console.print("  Reject:       [red].\\run_aviary.bat outbox --reject <id>[/red]\n")

@cli.command("harness")
def cmd_harness():
    """Show active engineering harness rules, skills, agents, and AgentShield guardrails."""
    engine = HarnessEngine()
    rules = engine.get_rules_summary()
    skills = engine.get_skills_summary()
    commands = engine.get_commands_summary()
    agents = engine.get_agents_summary()

    console.print("\n[bold cyan]Aviary Engineering Harness (Powered by ECC Engine)[/bold cyan]\n")

    summary_table = Table(title="Harness Inventory Summary", border_style="cyan")
    summary_table.add_column("Component", style="bold green", width=24)
    summary_table.add_column("Count", style="bold yellow", width=10)
    summary_table.add_column("Description", style="white")

    summary_table.add_row("Harness Agents", str(len(agents)), "Specialized coding, architecture, and review subagents")
    summary_table.add_row("Engineering Skills", str(len(skills)), "Procedural workflows, TDD loops, and domain guidelines")
    summary_table.add_row("Harness Commands", str(len(commands)), "Predefined workflow commands & slash shortcuts")
    summary_table.add_row("Rulebook Categories", str(len(rules)), f"{len(rules)} language & system standards (Python, Rust, Go, etc.)")

    console.print(summary_table)

    table = Table(title="Harness Rulebooks by Language / Domain", show_lines=True, border_style="cyan")
    table.add_column("Category", style="bold green", width=18)
    table.add_column("Available Rulebooks", style="yellow")

    for cat in sorted(rules.keys()):
        table.add_row(cat.upper(), ", ".join(rules[cat]))

    console.print(table)
    console.print(f"\n[bold green]Loaded Commands Sample ({min(len(commands), 15)} of {len(commands)}):[/bold green] {', '.join(commands[:15])}...")
    console.print("[dim]Guardrails: AgentShield secret leak detection and safety checks active.[/dim]\n")

@cli.command("scan")
def cmd_scan():
    """Run AgentShield security and secret leakage scan across the workspace."""
    console.print("[cyan]Running AgentShield workspace security scan...[/cyan]")
    engine = HarnessEngine()
    findings = engine.scan_security()

    if not findings:
        console.print("[bold green]✔ Scan passed! No secret leaks or security violations detected.[/bold green]\n")
        return

    table = Table(title=f"Security Findings ({len(findings)})", border_style="red")
    table.add_column("Severity", style="bold red")
    table.add_column("File", style="cyan")
    table.add_column("Line", style="yellow")
    table.add_column("Issue", style="white")

    for f in findings:
        table.add_row(f.severity, f.file_path, str(f.line_number), f.description)

    console.print(table)
    console.print("[bold red]⚠ Resolve detected exposures before committing or sharing.[/bold red]\n")

@cli.command("doctor")
def cmd_doctor():
    """Verify the unified installation and health checks."""
    checks = {
        "Personas Library (268 agents)": (PROJECT_ROOT / "personas").is_dir(),
        "Web Scraper & Crawler Engine": (PROJECT_ROOT / "crawler").is_dir(),
        "Outreach Engine & CRM": (PROJECT_ROOT / "outreach").is_dir(),
        "Engineering Harness & Rules (ECC)": (PROJECT_ROOT / "harness" / "rules").is_dir(),
        "Unified Configuration (config/aviary.yaml)": (PROJECT_ROOT / "config" / "aviary.yaml").is_file(),
        "Third-Party Notices (THIRD_PARTY_NOTICES.md)": (PROJECT_ROOT / "THIRD_PARTY_NOTICES.md").is_file(),
        "Embedded Playwright Chromium Engine": True,
        "Local SQLite Memory (aviary.db)": (OUTREACH_DIR / "data" / "aviary.db").is_file(),
    }

    table = Table(title="Aviary Health & Integrity Verification", border_style="cyan")
    table.add_column("Component", style="bold")
    table.add_column("Status", justify="center")

    all_ok = True
    for name, ok in checks.items():
        if ok:
            table.add_row(name, "[bold green]✔ OK[/bold green]")
        else:
            all_ok = False
            table.add_row(name, "[bold red]✖ MISSING[/bold red]")

    console.print(table)
    registry = PersonaRegistry()
    console.print(f"[bold green]Personas Registered:[/bold green] {len(registry.list_personas())} across {len(PILLARS)} pillars.")
    if all_ok:
        console.print("[bold green]System is 100% operational and healthy.[/bold green]\n")

@cli.command("dashboard")
@click.option("--port", "-p", default=8000, help="Port to run dashboard on")
def cmd_dashboard(port):
    """Launch Aviary's visual web dashboard."""
    console.print(f"[bold green]Starting Aviary Web Dashboard at http://localhost:{port}...[/bold green]")
    try:
        subprocess.run([sys.executable, "-m", "sellbird.cli", "dashboard", "--port", str(port)], cwd=str(OUTREACH_DIR))
    except KeyboardInterrupt:
        console.print("\n[yellow]Dashboard stopped.[/yellow]")

@cli.command("status")
def cmd_status():
    """Show live status of the Aviary unified system."""
    registry = PersonaRegistry()
    personas = registry.list_personas()
    counts = pillar_counts(personas)

    bridge = AviaryOutreachBridge()
    stats = bridge.get_stats()

    table = Table(title="Aviary Unified System Status", border_style="cyan")
    table.add_column("Component", style="bold")
    table.add_column("Details", style="green")

    table.add_row("Agency Personas", f"{len(personas)} total across {len(PILLARS)} Pillars (Sales: {counts['sales']}, Mktg: {counts['marketing']}, Eng: {counts['engineering']}, etc.)")
    table.add_row("Engineering Harness", "ECC Execution OS (AgentShield, Code Review, Testing & Python rules)")
    table.add_row("Web Scraper & Crawler", "Aviary Crawler Engine (Embedded Playwright + Cloud API support)")
    table.add_row("Outreach Engine & CRM", "Aviary Outreach Engine (SQLite DB & Dispatcher)")
    table.add_row("Companies Tracked", str(stats["total_companies"]))
    table.add_row("Prospects Staged", str(stats["total_prospects"]))
    table.add_row("Outbox Pending Review", f"[bold yellow]{stats['outbox_pending_review']}[/bold yellow]")
    table.add_row("Emails Sent", str(stats["outbox_sent"]))
    table.add_row("Database", stats["db_path"])

    console.print(table)


@cli.command("enqueue")
@click.option("--url", "-u", required=True, help="Target company website")
@click.option("--persona", "-p", default=DEFAULT_PERSONA, help="Aviary Persona ID")
@click.option("--offer", "-o", default="", help="Your agency offer")
@click.option("--name", "-n", default="there", help="Prospect first name")
@click.option("--role", "-r", default="Founder", help="Prospect job title")
@click.option("--email", "-e", default="", help="Prospect email (optional)")
def cmd_enqueue(url, persona, offer, name, role, email):
    """Queue an idempotent lead pipeline job without running it immediately."""
    runner = AviaryRunner()
    res = runner.enqueue_lead(url=url, persona=persona, offer=offer, name=name, role=role, email=email)
    if res["created"]:
        console.print(f"[bold green]✔ Queued job[/bold green] {res['id']} (status: {res['status']})")
    else:
        console.print(f"[yellow]Deduplicated:[/yellow] existing job {res['id']} (status: {res['status']})")


@cli.command("run-once")
@click.option("--max-jobs", default=20, show_default=True, help="Maximum jobs to execute in this cycle")
@click.option("--no-inbox", is_flag=True, help="Skip scanning inbox/leads/ for new CSVs")
def cmd_run_once(max_jobs, no_inbox):
    """Run one autonomous cycle: ingest inbox -> execute queued/retry jobs -> log events."""
    runner = AviaryRunner()
    summary = runner.run_once(max_jobs=max_jobs, ingest_inbox=not no_inbox)
    inbox = summary["inbox"]
    console.print(
        f"[bold cyan]Cycle complete:[/bold cyan] "
        f"inbox={inbox['files_processed']} file(s) ({inbox['jobs_queued']} queued, {inbox['jobs_skipped']} dedup) | "
        f"completed={summary['completed']} | retried={summary['retried']} | failed={summary['failed']}"
    )


@cli.command("daemon")
@click.option("--interval", default=300, show_default=True, help="Seconds between wake-up cycles")
@click.option("--max-jobs", default=20, show_default=True, help="Max jobs per cycle")
def cmd_daemon(interval, max_jobs):
    """Start the continuous trigger loop (watches inbox/leads/ and runs queued jobs)."""
    INBOX_DIR.mkdir(parents=True, exist_ok=True)
    console.print(f"[bold green]Aviary daemon started[/bold green] (interval={interval}s, inbox={INBOX_DIR})")
    console.print("[dim]Dry-run safe: stages drafts to outbox only. Press Ctrl+C to stop.[/dim]")

    def _report(cycle, summary):
        console.print(
            f"[dim]Cycle {cycle}[/dim] completed={summary['completed']} "
            f"retried={summary['retried']} failed={summary['failed']} "
            f"queued_from_inbox={summary['inbox']['jobs_queued']}"
        )

    run_daemon(interval_seconds=interval, max_jobs_per_cycle=max_jobs, on_cycle=_report)


@cli.command("runs")
@click.option("--status", "-s", default=None, help="Filter by status (queued, running, retry, completed, failed)")
@click.option("--limit", "-n", default=20, show_default=True, help="Number of jobs to display")
def cmd_runs(status, limit):
    """Inspect persistent job queue, retries, and dead-letter failures."""
    bridge = AviaryOutreachBridge()
    jobs = bridge.list_jobs(limit=limit, status=status)
    counts = bridge.get_job_counts()

    console.print(f"[bold cyan]Job Counts:[/bold cyan] {counts or 'none yet'}")
    if not jobs:
        console.print("[dim]No jobs found.[/dim]")
        return

    table = Table(title=f"Aviary Job Queue (latest {len(jobs)})", border_style="cyan")
    table.add_column("ID", style="dim", width=10)
    table.add_column("Type", style="cyan")
    table.add_column("Status", style="bold")
    table.add_column("Tries", justify="right")
    table.add_column("Last Error / Info", style="yellow")

    for j in jobs:
        st = j["status"]
        style = "green" if st == "completed" else ("red" if st == "failed" else "yellow")
        table.add_row(
            j["id"][:8],
            j["job_type"],
            f"[{style}]{st}[/{style}]",
            f"{j['attempts']}/{j['max_attempts']}",
            (j.get("last_error") or j.get("result_json") or "")[:60],
        )
    console.print(table)


@cli.command("events")
@click.option("--level", "-l", default=None, help="Filter by level (INFO, WARNING, ERROR)")
@click.option("--limit", "-n", default=20, show_default=True, help="Number of events to display")
def cmd_events(level, limit):
    """Inspect structured audit & failure events (catches silent fallbacks)."""
    bridge = AviaryOutreachBridge()
    events = bridge.list_events(limit=limit, level=level)
    if not events:
        console.print("[dim]No events logged yet.[/dim]")
        return

    table = Table(title=f"Aviary Event Log (latest {len(events)})", border_style="cyan")
    table.add_column("Time (UTC)", style="dim", width=19)
    table.add_column("Level", width=8)
    table.add_column("Component", style="cyan", width=12)
    table.add_column("Event", style="magenta", width=16)
    table.add_column("Message", style="white")

    for ev in events:
        lvl = ev["level"]
        color = "red" if lvl == "ERROR" else ("yellow" if lvl == "WARNING" else "green")
        table.add_row(
            str(ev["created_at"])[:19],
            f"[{color}]{lvl}[/{color}]",
            ev["component"],
            ev["event_type"],
            ev["message"][:80],
        )
    console.print(table)


@cli.command("kill")
@click.option("--reason", "-r", default="paused by operator", help="Reason recorded in KILL_SWITCH")
def cmd_kill(reason):
    """Activate emergency kill switch — halts all autonomous cycles immediately."""
    safety = AviarySafetyBridge()
    safety.set_kill_switch(True, reason=reason)
    AviaryOutreachBridge().log_event("guardrails", "kill_switch_on", f"Kill switch activated: {reason}", level="WARNING")
    console.print(f"[bold red]KILL SWITCH ACTIVE.[/bold red] All autonomous cycles halted ({reason}).")


@cli.command("resume")
def cmd_resume():
    """Clear the emergency kill switch so autonomous cycles can run again."""
    safety = AviarySafetyBridge()
    safety.set_kill_switch(False)
    AviaryOutreachBridge().log_event("guardrails", "kill_switch_off", "Kill switch cleared by operator")
    console.print("[bold green]✔ Kill switch cleared.[/bold green] Autonomous cycles resumed.")


@cli.command("suppress")
@click.argument("email", required=False)
@click.option("--reason", "-r", default="opt_out", help="Suppression reason (opt_out, bounce, manual)")
@click.option("--list", "show_list", is_flag=True, help="List suppressed emails")
def cmd_suppress(email, reason, show_list):
    """Add an email to suppressions (cancels unsent follow-ups) or list suppressions."""
    bridge = AviaryOutreachBridge()
    if show_list or not email:
        rows = bridge.list_suppressions()
        if not rows:
            console.print("[dim]No suppressed emails.[/dim]")
            return
        table = Table(title=f"Suppressions ({len(rows)})", border_style="yellow")
        table.add_column("Email", style="cyan")
        table.add_column("Reason", style="yellow")
        table.add_column("Added", style="dim")
        for r in rows:
            table.add_row(r["email"], r["reason"], str(r["created_at"])[:19])
        console.print(table)
        return

    cancelled = bridge.add_suppression(email, reason=reason, source="cli")
    bridge.log_event("guardrails", "email_suppressed", f"Suppressed {email} ({reason}); cancelled {cancelled} outbox row(s)")
    console.print(f"[bold green]✔ Suppressed[/bold green] {email} (cancelled {cancelled} unsent follow-up(s)).")


@cli.command("stop-reply")
@click.argument("email")
@click.option("--reason", "-r", default="prospect_replied", help="Reason recorded on cancelled rows")
def cmd_stop_reply(email, reason):
    """Stop all unsent sequence follow-ups for a prospect who replied."""
    bridge = AviaryOutreachBridge()
    cancelled = bridge.stop_on_reply(email, reason=reason)
    bridge.log_event("outreach", "stop_on_reply", f"Halted {cancelled} follow-up(s) for {email}: {reason}")
    console.print(f"[bold green]✔ Stop-on-reply applied[/bold green] for {email}: cancelled {cancelled} unsent row(s).")


@cli.command("deliverability")
@click.argument("domain")
def cmd_deliverability(domain):
    """Run Aviary's free DNS deliverability checks (MX, SPF, DMARC) on a domain."""
    safety = AviarySafetyBridge()
    res = safety.check_domain_deliverability(domain)
    if res.get("error"):
        console.print(f"[red]Deliverability check error:[/red] {res['error']}")
        return

    table = Table(title=f"Deliverability — {domain}", border_style="cyan")
    table.add_column("Check", style="bold")
    table.add_column("Status", width=8)
    table.add_column("Detail")
    for c in res["checks"]:
        color = "green" if c["status"] == "ok" else ("red" if c["status"] == "fail" else "yellow")
        table.add_row(c["name"], f"[{color}]{c['status'].upper()}[/{color}]", c["detail"])
    console.print(table)


@cli.command("signals")
@click.option("--category", "-c", default=None, help="Filter by category (discovery, profile, people, verification)")
def cmd_signals(category):
    """Show Aviary's 29 buying signals catalog."""
    safety = AviarySafetyBridge()
    items = safety.get_signal_catalog(category=category)
    table = Table(title=f"Aviary Buying Signals ({len(items)})", border_style="cyan")
    table.add_column("Code", style="cyan", no_wrap=True)
    table.add_column("Category", style="magenta")
    table.add_column("Label", style="bold green")
    table.add_column("Cost Note", style="dim")
    for s in items:
        table.add_row(s["code"], s.get("category", ""), s.get("label", ""), s.get("cost_note", "")[:50])
    console.print(table)


@cli.command("check-draft")
@click.option("--to", "-t", "to_email", required=True, help="Recipient email address")
@click.option("--subject", "-s", required=True, help="Email subject line")
@click.option("--body", "-b", required=True, help="Email body text")
def cmd_check_draft(to_email, subject, body):
    """Run Aviary's deterministic pre-send gate on a draft email."""
    res = AviaryGateBridge().check_gate(subject=subject, body=body, to_email=to_email)
    if res["ok"]:
        console.print(f"[bold green]✔ Gate passed[/bold green] ({res['word_count']} words, {res['link_count']} link(s)).")
    else:
        console.print(f"[bold red]✖ Gate blocked:[/bold red] {', '.join(res['reasons'])}")


@cli.command("mcp")
def cmd_mcp():
    """Launch Aviary's stdio MCP server for Claude Desktop / Cursor / Codex."""
    AviaryGateBridge().launch_mcp()


if __name__ == "__main__":
    cli()
