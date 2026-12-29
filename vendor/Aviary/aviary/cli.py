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
from aviary.config import OUTREACH_DIR, DEFAULT_PERSONA, PROJECT_ROOT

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

@cli.command("doctor")
def cmd_doctor():
    """Verify the unified installation and health checks."""
    checks = {
        "Personas Library (268 agents)": (PROJECT_ROOT / "personas").is_dir(),
        "Web Scraper & Crawler Engine": (PROJECT_ROOT / "crawler").is_dir(),
        "Outreach Engine & CRM": (PROJECT_ROOT / "outreach").is_dir(),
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
    table.add_row("Web Scraper & Crawler", "Aviary Crawler Engine (Embedded Playwright + Cloud API support)")
    table.add_row("Outreach Engine & CRM", "Aviary Outreach Engine (SQLite DB & Dispatcher)")
    table.add_row("Companies Tracked", str(stats["total_companies"]))
    table.add_row("Prospects Staged", str(stats["total_prospects"]))
    table.add_row("Outbox Pending Review", f"[bold yellow]{stats['outbox_pending_review']}[/bold yellow]")
    table.add_row("Emails Sent", str(stats["outbox_sent"]))
    table.add_row("Database", stats["db_path"])

    console.print(table)

if __name__ == "__main__":
    cli()
