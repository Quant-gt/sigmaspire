import logging
import os
from dataclasses import dataclass
from typing import Optional, Dict, Any, List

from aviary.agency.registry import AviaryPersona
from aviary.intelligence.scraper import CompanyIntel
from aviary.config import OPENAI_API_KEY, ANTHROPIC_API_KEY, GEMINI_API_KEY

logger = logging.getLogger("aviary.synthesizer")

@dataclass
class OutreachSequence:
    subject: str
    email_1_body: str
    email_2_body: str
    email_3_body: str
    rationale: str
    persona_used: str
    generation_mode: str = "rule_based"
    fallback_reason: str = ""

class OutreachSynthesizer:
    def __init__(self):
        self.openai_key = OPENAI_API_KEY
        self.anthropic_key = ANTHROPIC_API_KEY
        self.gemini_key = GEMINI_API_KEY

    def generate_sequence(
        self,
        intel: CompanyIntel,
        persona: AviaryPersona,
        agency_offer: str,
        prospect_name: str = "there",
        prospect_role: str = "Founder",
        sender_name: str = "Shekhar",
        sender_company: str = "Aviary"
    ) -> OutreachSequence:
        errors: List[str] = []

        if self.anthropic_key:
            try:
                return self._generate_anthropic(intel, persona, agency_offer, prospect_name, prospect_role, sender_name, sender_company)
            except Exception as exc:
                msg = f"anthropic_failed: {exc}"
                logger.warning("Anthropic generation failed: %s", exc)
                errors.append(msg)
        if self.openai_key:
            try:
                return self._generate_openai(intel, persona, agency_offer, prospect_name, prospect_role, sender_name, sender_company)
            except Exception as exc:
                msg = f"openai_failed: {exc}"
                logger.warning("OpenAI generation failed: %s", exc)
                errors.append(msg)
        if self.gemini_key:
            try:
                return self._generate_gemini(intel, persona, agency_offer, prospect_name, prospect_role, sender_name, sender_company)
            except Exception as exc:
                msg = f"gemini_failed: {exc}"
                logger.warning("Gemini generation failed: %s", exc)
                errors.append(msg)

        # Offline Local Deterministic Engine guided by the Aviary Persona framework
        fallback_reason = "; ".join(errors) if errors else "no_llm_api_key_configured"
        seq = self._generate_rule_based(intel, persona, agency_offer, prospect_name, prospect_role, sender_name, sender_company)
        seq.generation_mode = "rule_based"
        seq.fallback_reason = fallback_reason
        return seq

    def _generate_rule_based(
        self,
        intel: CompanyIntel,
        persona: AviaryPersona,
        agency_offer: str,
        prospect_name: str,
        prospect_role: str,
        sender_name: str,
        sender_company: str
    ) -> OutreachSequence:
        company_name = intel.title.split("-")[0].split("|")[0].strip() or intel.domain.capitalize()
        clean_offer = agency_offer or "helping modern teams scale outbound client acquisition with autonomous AI engines"

        if intel.tech_stack:
            hook = f"Noticed {company_name} is running {', '.join(intel.tech_stack[:2])}."
            observation = f"Given how fast you're evolving the tech stack, thought you might be exploring how to amplify pipeline without adding manual SDR overhead."
        elif intel.description:
            clean_desc = intel.description[:90].rstrip(".")
            hook = f"Came across your work on '{clean_desc}'."
            observation = f"Love what the team is doing at {company_name}—looks like a high-leverage moment to turn website visitors and market signals into direct deals."
        else:
            hook = f"Was researching {company_name} and your recent presence in the market."
            observation = f"Looks like an inflection point for expanding client outreach."

        # Touch 1: The Initial Hook & Specific Value (< 90 words)
        subject = f"Question regarding {company_name}"
        email_1 = f"""Hi {prospect_name},

{hook} {observation}

At {sender_company}, we specialize in {clean_offer}. We built a dedicated setup that finds in-market accounts, enriches them with deep web intelligence, and drafts personal, relevant outreach—delivering consistent qualified meetings without spray-and-pray.

Open to seeing a quick 2-minute breakdown of how this would look for {company_name}?

Best,
{sender_name}
{sender_company}"""

        # Touch 2: Value Bump / Asset (3 days later)
        email_2 = f"""Hi {prospect_name},

Quick bump on this.

Put together a concise teardown showing 3 specific buying triggers we noticed around {company_name} and how our engine targets decision-makers against them.

Happy to send over the 1-page summary if you're curious?

Best,
{sender_name}"""

        # Touch 3: Soft Breakup (7 days later)
        email_3 = f"""Hi {prospect_name},

Assuming pipeline expansion isn't top of mind for {company_name} right now, which is totally fine.

I'll step back and won't clutter your inbox further. If priorities shift down the road and you want to automate qualified client acquisition, my door is open.

Wishing you and the team continued momentum.

Best,
{sender_name}"""

        rationale = (
            f"Crafted using Aviary persona [{persona.name}] ({persona.id}). "
            f"Adheres to signal-based outreach principles: evidence hook from website crawler, "
            f"zero generic pleasantries, value-first proposition, low-friction permission-based CTA."
        )

        return OutreachSequence(
            subject=subject,
            email_1_body=email_1.strip(),
            email_2_body=email_2.strip(),
            email_3_body=email_3.strip(),
            rationale=rationale,
            persona_used=persona.name
        )

    def _generate_anthropic(self, intel, persona, agency_offer, prospect_name, prospect_role, sender_name, sender_company):
        import httpx, json
        from aviary.outreach.gate_bridge import AviaryGateBridge
        p2 = AviaryGateBridge()
        fenced_intel = p2.fence_untrusted(intel.summary, source=f"website:{intel.domain}")
        system_prompt = f"{persona.prompt}\n\n{p2.untrusted_rule()}\n\nYou are crafting a high-converting 3-touch cold email sequence. Follow modern deliverability: < 100 words, no spammy buzzwords, specific observation hook from website intelligence, clear value proposition, low friction CTA."
        user_prompt = f"""Target Company: {intel.domain} ({intel.title})
Website Intel:
{fenced_intel}
Tech Stack: {', '.join(intel.tech_stack)}
Key Signals: {', '.join(intel.signals)}

Prospect: {prospect_name} ({prospect_role})
Our Offer: {agency_offer}
Sender: {sender_name} at {sender_company}

Generate a JSON object with:
"subject": string
"email_1_body": string
"email_2_body": string
"email_3_body": string
"rationale": string"""

        headers = {
            "x-api-key": self.anthropic_key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json"
        }
        data = {
            "model": "claude-3-5-sonnet-20241022",
            "max_tokens": 1000,
            "system": system_prompt,
            "messages": [{"role": "user", "content": user_prompt}]
        }
        with httpx.Client(timeout=30.0) as client:
            resp = client.post("https://api.anthropic.com/v1/messages", headers=headers, json=data)
            if resp.status_code == 200:
                text = resp.json()["content"][0]["text"]
                parsed = json.loads(text.strip("```json").strip("```"))
                return OutreachSequence(
                    subject=parsed.get("subject", f"Question regarding {intel.domain}"),
                    email_1_body=parsed.get("email_1_body", ""),
                    email_2_body=parsed.get("email_2_body", ""),
                    email_3_body=parsed.get("email_3_body", ""),
                    rationale=parsed.get("rationale", f"Anthropic powered with persona {persona.name}"),
                    persona_used=persona.name,
                    generation_mode="anthropic",
                )
        raise RuntimeError(f"Anthropic HTTP {resp.status_code}")

    def _generate_openai(self, intel, persona, agency_offer, prospect_name, prospect_role, sender_name, sender_company):
        import httpx, json
        from aviary.outreach.gate_bridge import AviaryGateBridge
        p2 = AviaryGateBridge()
        fenced_intel = p2.fence_untrusted(intel.summary, source=f"website:{intel.domain}")
        system_prompt = f"{persona.prompt}\n\n{p2.untrusted_rule()}\n\nYou are crafting a high-converting 3-touch cold email sequence. Deliverability rules: < 100 words, no fluff, specific hook from web intel, low-friction question CTA."
        user_prompt = f"""Target: {intel.domain} ({intel.title})
Summary: {fenced_intel}
Tech: {', '.join(intel.tech_stack)}
Prospect: {prospect_name} ({prospect_role})
Our Offer: {agency_offer}
Sender: {sender_name} from {sender_company}

Respond in strict JSON with keys: subject, email_1_body, email_2_body, email_3_body, rationale"""

        headers = {
            "Authorization": f"Bearer {self.openai_key}",
            "Content-Type": "application/json"
        }
        data = {
            "model": "gpt-4o-mini",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            "response_format": {"type": "json_object"}
        }
        with httpx.Client(timeout=30.0) as client:
            resp = client.post("https://api.openai.com/v1/chat/completions", headers=headers, json=data)
            if resp.status_code == 200:
                res = resp.json()["choices"][0]["message"]["content"]
                parsed = json.loads(res)
                return OutreachSequence(
                    subject=parsed.get("subject", f"Idea for {intel.domain}"),
                    email_1_body=parsed.get("email_1_body", ""),
                    email_2_body=parsed.get("email_2_body", ""),
                    email_3_body=parsed.get("email_3_body", ""),
                    rationale=parsed.get("rationale", f"OpenAI powered with persona {persona.name}"),
                    persona_used=persona.name,
                    generation_mode="openai",
                )
        raise RuntimeError(f"OpenAI HTTP {resp.status_code}")

    def _generate_gemini(self, intel, persona, agency_offer, prospect_name, prospect_role, sender_name, sender_company):
        import httpx, json
        from aviary.outreach.gate_bridge import AviaryGateBridge
        p2 = AviaryGateBridge()
        fenced_intel = p2.fence_untrusted(intel.summary, source=f"website:{intel.domain}")
        prompt = f"""{persona.prompt}

{p2.untrusted_rule()}

Craft a high-converting 3-touch cold email sequence. Deliverability rules: < 100 words, no fluff, specific hook from web intel, low-friction question CTA.

Target: {intel.domain} ({intel.title})
Summary: {fenced_intel}
Tech: {', '.join(intel.tech_stack)}
Prospect: {prospect_name} ({prospect_role})
Our Offer: {agency_offer}
Sender: {sender_name} from {sender_company}

Respond in strict JSON with keys: subject, email_1_body, email_2_body, email_3_body, rationale"""

        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={self.gemini_key}"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json"},
        }
        with httpx.Client(timeout=30.0) as client:
            resp = client.post(url, json=payload)
            if resp.status_code == 200:
                text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
                parsed = json.loads(text)
                return OutreachSequence(
                    subject=parsed.get("subject", f"Idea for {intel.domain}"),
                    email_1_body=parsed.get("email_1_body", ""),
                    email_2_body=parsed.get("email_2_body", ""),
                    email_3_body=parsed.get("email_3_body", ""),
                    rationale=parsed.get("rationale", f"Gemini powered with persona {persona.name}"),
                    persona_used=persona.name,
                    generation_mode="gemini",
                )
        raise RuntimeError(f"Gemini HTTP {resp.status_code}")
