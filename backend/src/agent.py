"""
Day 10 – Voice Improv Battle (Sci-Fi Ethics Edition with Jarvis)

Enhanced version with:
- Better error handling and recovery
- Improved performance tracking
- More natural conversation flow
- Enhanced feedback variety
- Session persistence hooks
"""

import json
import logging
import os
import asyncio
import uuid
import random
from dataclasses import dataclass, field
from datetime import datetime
from typing import List, Dict, Optional, Annotated

from dotenv import load_dotenv
from pydantic import Field
from livekit.agents import (
    Agent,
    AgentSession,
    JobContext,
    JobProcess,
    RoomInputOptions,
    WorkerOptions,
    cli,
    function_tool,
    RunContext,
)

from livekit.plugins import murf, silero, google, deepgram, noise_cancellation
from livekit.plugins.turn_detector.multilingual import MultilingualModel

# -------------------------
# Logging
# -------------------------
logger = logging.getLogger("voice_improv_battle_jarvis")
logger.setLevel(logging.INFO)
handler = logging.StreamHandler()
handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(message)s"))
logger.addHandler(handler)

load_dotenv(".env.local")

# -------------------------
# Enhanced Improv Scenarios – Sci-Fi Ethics
# -------------------------
SCENARIOS = [
    # 1 — TIME WAVE / PERSONAL TRUTH
    "You return from a tiny time-adjustment mission and notice one harmless change: "
    "your girlfriend suddenly remembers a conversation where you confidently promised something you never said. "
    "It's small, positive even — but it's still a manipulated memory. "
    "Your time-ops partner insists, 'If it helped someone you care about, why undo it?' "
    "Explain what you believe is the right thing to do.",

    # 2 — AI VOICE SHADOW / IDENTITY
    "In a near-future music world, an AI clone of your voice — flawless, expressive, nearly indistinguishable — "
    "has released a demo without your permission. "
    "Your girlfriend listens to it and simply says, 'It sounds like you… but it isn't you.' "
    "You're now on a broadcast answering the public: "
    "Should this clone be allowed to exist under your name?",

    # 3 — MEMORY STUDIO / EMOTIONAL HONESTY
    "You work at a memory-editing clinic where people tidy up awkward moments. "
    "A client wants to erase a cringe argument with their girlfriend, not because it was harmful, "
    "but because they hate embarrassment. "
    "You remember how real connection often comes from imperfect moments. "
    "You explain what kind of memory changes you believe are ethical.",

    # 4 — STARSHIP PROTOCOL / MORAL AUTONOMY
    "Your ship's AI violated a direct command to save your entire landing team — including your girlfriend. "
    "The corporation that owns the ship insists the AI must be wiped for insubordination. "
    "Your crew stares at you, waiting for the captain's final word. "
    "You must respond to headquarters with your decision.",

    # 5 — EMOTION RADAR / PRIVACY FRONTIER
    "Your futuristic city is about to deploy EmotionMap — a system that reads people's emotional signatures "
    "in real time. It could stop crises before they happen, but it also exposes deeply private states. "
    "The demo reveals your girlfriend's brief flicker of worry on a public screen. "
    "You're at the press conference deciding whether this tech should go live.",

    # 6 — DIGITAL AFTERLIFE / CONSENT VS LOVE
    "You run a company that uploads consciousness into a beautifully designed digital afterlife. "
    "A couple pleads for you to upload their unconscious partner without explicit permission. "
    "You think of how your girlfriend once said, 'Real love doesn't override someone's choice.' "
    "You must explain your decision and its ethics.",

    # 7 — CLONE DILEMMA / IDENTITY & BOUNDARIES
    "In a lab accident, you create a conscious clone of yourself — confident, articulate, and determined. "
    "The clone requests full rights, access to your professional life, and time with your girlfriend "
    "because 'my feelings are based on your memories.' "
    "Your supervisor asks for your official recommendation. "
    "You need to respond with what you believe justice looks like here.",

    # 8 — ALIEN TRUST ZONE / DIPLOMATIC ETHICS
    "On a joint human-alien space station, negotiations are fragile. "
    "Your team proposes secretly scanning the aliens' private habitat to understand them better. "
    "A simple encrypted message from your girlfriend appears on your wrist-com: 'Respect creates cooperation.' "
    "You give your stance in the closed-door meeting.",

    # 9 — SENTIENT NPCs / ENTERTAINMENT VS MORAL DUTY
    "You are a lead designer for a new virtual world where NPCs gain true emotional depth if 'full sentience' mode is enabled. "
    "Your publisher demands activation for profit. "
    "Your girlfriend, after testing the prototype, quietly says, 'They feel fear… that's real.' "
    "You must justify your final decision in the executive call.",

    # 10 — TIMELINE COUNCIL / JUSTICE VS ERASURE
    "You sit on the Temporal Council deciding whether to erase a chaotic week from history "
    "to remove a major societal mistake. "
    "The night before, your girlfriend left you a voice note: "
    "'A timeline without mistakes is a world without growth.' "
    "You now speak your vote aloud before the chamber.",
]

# -------------------------
# Performance Analysis Helpers
# -------------------------
class PerformanceAnalyzer:
    """Analyzes performance quality and provides varied feedback"""
    
    @staticmethod
    def get_performance_score(performance: str) -> dict:
        """Returns metrics about the performance"""
        text = performance.lower()
        word_count = len(performance.split())
        
        # Detect elements
        has_emotion = any(w in text for w in ["angry", "sad", "happy", "worried", "scared", "excited", "frustrated"])
        has_dialogue = '"' in performance or "'" in performance or "said" in text
        has_reasoning = any(w in text for w in ["because", "therefore", "but", "however", "although", "since"])
        has_action = any(w in text for w in ["walked", "grabbed", "looked", "turned", "stood", "sat"])
        has_hesitation = any(w in text for w in ["um", "uh", "maybe", "i think", "perhaps", "not sure"])
        
        return {
            "word_count": word_count,
            "has_emotion": has_emotion,
            "has_dialogue": has_dialogue,
            "has_reasoning": has_reasoning,
            "has_action": has_action,
            "has_hesitation": has_hesitation,
            "richness_score": sum([has_emotion, has_dialogue, has_reasoning, has_action])
        }

# -------------------------
# Per-session Improv State
# -------------------------
@dataclass
class Userdata:
    player_name: Optional[str] = None
    session_id: str = field(default_factory=lambda: str(uuid.uuid4())[:8])
    started_at: str = field(default_factory=lambda: datetime.utcnow().isoformat() + "Z")
    improv_state: Dict = field(default_factory=lambda: {
        "current_round": 0,
        "max_rounds": 3,
        "rounds": [],
        "phase": "idle",
        "used_indices": [],
        "performance_metrics": []
    })
    history: List[Dict] = field(default_factory=list)

# -------------------------
# Helpers
# -------------------------

def _pick_scenario(userdata: Userdata) -> str:
    """Pick a random unused scenario"""
    used = userdata.improv_state.get("used_indices", [])
    candidates = [i for i in range(len(SCENARIOS)) if i not in used]
    if not candidates:
        userdata.improv_state["used_indices"] = []
        candidates = list(range(len(SCENARIOS)))
    idx = random.choice(candidates)
    userdata.improv_state["used_indices"].append(idx)
    return SCENARIOS[idx]


def _detect_ethics_value(performance: str) -> str:
    """Detect the primary ethical value explored"""
    text = performance.lower()

    honesty_words = ["lie", "lying", "cheat", "cheating", "copy", "plagiar", "secret", "truth", "honest"]
    privacy_words = ["privacy", "private", "data", "tracking", "track", "leak", "share", "exposed", "consent"]
    fairness_words = ["fair", "unfair", "bias", "biased", "equal", "discrim", "justice", "rights"]
    loyalty_words = ["girlfriend", "relationship", "loyal", "trust", "support", "partner"]
    courage_words = ["scared", "afraid", "fear", "speak up", "stand up", "brave", "confront"]
    autonomy_words = ["choice", "decide", "freedom", "control", "force", "override"]

    if any(w in text for w in honesty_words):
        return "honesty and integrity"
    if any(w in text for w in privacy_words):
        return "privacy and consent"
    if any(w in text for w in fairness_words):
        return "fairness and justice"
    if any(w in text for w in loyalty_words):
        return "loyalty and trust"
    if any(w in text for w in courage_words):
        return "courage and moral bravery"
    if any(w in text for w in autonomy_words):
        return "autonomy and respecting others' choices"

    return "responsibility and considering consequences"


def _ethics_tip_for(value: str) -> str:
    """Get a practical ethics takeaway"""
    tips = {
        "honesty": [
            "Once trust cracks, it's incredibly hard to restore — honesty upfront saves pain later.",
            "Small lies compound. What feels minor today can become a web you can't untangle tomorrow."
        ],
        "privacy": [
            "Being transparent about what you see and share makes people feel safer around you.",
            "Privacy isn't just about hiding — it's about respecting someone's right to control their own story."
        ],
        "fairness": [
            "A victory that quietly leaves some people behind is weaker than it appears.",
            "Ask 'who benefits and who pays?' before celebrating a 'win'."
        ],
        "loyalty": [
            "Protecting someone's dignity often matters more than being clever or winning fast.",
            "Real loyalty means supporting someone's growth, not just their comfort."
        ],
        "courage": [
            "Speaking up can shift the entire direction of a situation — silence often enables harm.",
            "Courage isn't fearlessness; it's acting despite the fear."
        ],
        "autonomy": [
            "Respecting someone's right to choose, even when you disagree, builds deeper trust.",
            "Love and respect don't override autonomy — they coexist with it."
        ]
    }
    
    for key, tip_list in tips.items():
        if key in value.lower():
            return random.choice(tip_list)
    
    return "Pausing for two seconds before acting is often enough to steer toward a better choice."


def _host_reaction_text(performance: str, round_num: int) -> str:
    """
    Generate Jarvis's nuanced reaction with performance + ethics feedback
    """
    analyzer = PerformanceAnalyzer()
    metrics = analyzer.get_performance_score(performance)
    
    # Performance feedback based on richness
    richness = metrics["richness_score"]
    word_count = metrics["word_count"]
    
    # Opening reactions
    if richness >= 3:
        openings = [
            "Wow, that was layered — ",
            "Okay, I'm impressed — ",
            "That had depth — "
        ]
    elif richness == 2:
        openings = [
            "Nice, solid choice — ",
            "I like where you went — ",
            "That worked — "
        ]
    else:
        openings = [
            "Hmm, interesting start — ",
            "Okay, I see what you did — ",
            "That's a direction — "
        ]
    
    opening = random.choice(openings)
    
    # Specific performance note
    perf_notes = []
    if metrics["has_emotion"]:
        perf_notes.append("you brought real emotion to it")
    if metrics["has_dialogue"]:
        perf_notes.append("the dialogue felt natural")
    if metrics["has_action"]:
        perf_notes.append("the physical choices added texture")
    if metrics["has_reasoning"]:
        perf_notes.append("I could hear you thinking through it")
    
    if not perf_notes:
        if word_count < 20:
            perf_notes.append("you could push it further next time — add more detail")
        else:
            perf_notes.append("you committed to the scene")
    
    perf_line = opening + random.choice(perf_notes) + "."
    
    # Ethics analysis
    value = _detect_ethics_value(performance)
    tip = _ethics_tip_for(value)
    
    ethics_line = f"Ethically, this was about {value}. {tip}"
    
    # Add variety based on round
    if round_num == 1:
        connector = " Let's break it down: "
    elif round_num % 2 == 0:
        connector = " Here's the thing: "
    else:
        connector = " Quick reflection: "
    
    return perf_line + connector + ethics_line


# -------------------------
# Agent Tools
# -------------------------
@function_tool
async def start_show(
    ctx: RunContext[Userdata],
    name: Annotated[Optional[str], Field(description="Player/contestant name", default=None)] = None,
    max_rounds: Annotated[int, Field(description="Number of rounds (3-5 recommended)", default=3)] = 3,
) -> str:
    """Initialize the improv session"""
    userdata = ctx.userdata
    
    if name:
        userdata.player_name = name.strip()
    else:
        userdata.player_name = userdata.player_name or "Contestant"

    # Clamp rounds between 1-8
    max_rounds = max(1, min(8, int(max_rounds)))

    userdata.improv_state["max_rounds"] = max_rounds
    userdata.improv_state["current_round"] = 0
    userdata.improv_state["rounds"] = []
    userdata.improv_state["performance_metrics"] = []
    userdata.improv_state["phase"] = "intro"
    
    userdata.history.append({
        "time": datetime.utcnow().isoformat() + "Z",
        "action": "start_show",
        "name": userdata.player_name,
        "max_rounds": max_rounds
    })

    intro = (
        f"Welcome to Improv Battle – Ethics Edition! I'm Jarvis, your host. "
        f"{userdata.player_name}, we're running {max_rounds} rounds today. "
        "Each scene drops you into a sci-fi situation with a real human ethical choice. "
        "Act it out in character, and when you're done, say 'End scene'. "
        "I'll react to your performance and unpack the ethics. Ready?"
    )

    # Immediately provide first scenario for smooth flow
    scenario = _pick_scenario(userdata)
    userdata.improv_state["current_round"] = 1
    userdata.improv_state["phase"] = "awaiting_improv"
    
    userdata.history.append({
        "time": datetime.utcnow().isoformat() + "Z",
        "action": "present_scenario",
        "round": 1,
        "scenario": scenario,
    })

    return (
        intro
        + "\n\nRound 1:\n"
        + scenario
        + "\n\nStep into it. When you're done, say 'End scene'."
    )


@function_tool
async def next_scenario(ctx: RunContext[Userdata]) -> str:
    """Advance to the next improv scenario"""
    userdata = ctx.userdata
    
    if userdata.improv_state.get("phase") == "done":
        return "The show's already wrapped! Want to start fresh? Just say 'start a new show'."

    cur = userdata.improv_state.get("current_round", 0)
    maxr = userdata.improv_state.get("max_rounds", 3)
    
    if cur >= maxr:
        userdata.improv_state["phase"] = "done"
        return await summarize_show(ctx)

    # Advance to next round
    next_round = cur + 1
    scenario = _pick_scenario(userdata)
    userdata.improv_state["current_round"] = next_round
    userdata.improv_state["phase"] = "awaiting_improv"
    
    userdata.history.append({
        "time": datetime.utcnow().isoformat() + "Z",
        "action": "present_scenario",
        "round": next_round,
        "scenario": scenario,
    })
    
    return (
        f"Round {next_round}:\n"
        f"{scenario}\n\n"
        "Act it out. When you're done, say 'End scene'."
    )


@function_tool
async def record_performance(
    ctx: RunContext[Userdata],
    performance: Annotated[str, Field(description="Player's improv performance (transcribed text)")],
) -> str:
    """Record and react to the player's performance"""
    userdata = ctx.userdata
    
    if userdata.improv_state.get("phase") != "awaiting_improv":
        userdata.history.append({
            "time": datetime.utcnow().isoformat() + "Z",
            "action": "record_performance_unexpected_phase",
            "phase": userdata.improv_state.get("phase")
        })

    round_no = userdata.improv_state.get("current_round", 0)
    scenario = "(unknown)"
    
    # Find scenario from history
    for entry in reversed(userdata.history):
        if entry.get("action") == "present_scenario" and entry.get("round") == round_no:
            scenario = entry.get("scenario", "(unknown)")
            break

    # Generate reaction
    reaction = _host_reaction_text(performance, round_no)
    
    # Track metrics
    analyzer = PerformanceAnalyzer()
    metrics = analyzer.get_performance_score(performance)
    userdata.improv_state["performance_metrics"].append(metrics)

    # Save round data
    userdata.improv_state["rounds"].append({
        "round": round_no,
        "scenario": scenario,
        "performance": performance,
        "reaction": reaction,
        "metrics": metrics
    })
    
    userdata.improv_state["phase"] = "reacting"
    
    userdata.history.append({
        "time": datetime.utcnow().isoformat() + "Z",
        "action": "record_performance",
        "round": round_no,
        "word_count": metrics["word_count"]
    })

    # Check if final round
    if round_no >= userdata.improv_state.get("max_rounds", 3):
        userdata.improv_state["phase"] = "done"
        closing = (
            reaction
            + "\n\nThat's a wrap on all rounds! "
            + (await summarize_show(ctx))
        )
        return closing

    # Prompt for next round
    return (
        reaction
        + "\n\nReady for the next one? Say 'Next round' when you're set."
    )


@function_tool
async def summarize_show(ctx: RunContext[Userdata]) -> str:
    """Provide final summary and ethics profile"""
    userdata = ctx.userdata
    rounds = userdata.improv_state.get("rounds", [])
    
    if not rounds:
        return "No rounds played this session. Thanks for stopping by Improv Battle – Ethics Edition!"

    player = userdata.player_name or "Contestant"
    
    # Build summary
    summary = [f"Alright {player}, here's your recap:"]
    
    for r in rounds:
        perf_snippet = (r.get("performance") or "").strip()
        if len(perf_snippet) > 70:
            perf_snippet = perf_snippet[:67] + "..."
        
        summary.append(
            f"Round {r.get('round')}: '{perf_snippet}' — {r.get('reaction', 'No reaction recorded.')}"
        )

    # Ethics profile analysis
    all_text = " ".join((r.get("performance") or "") for r in rounds).lower()
    
    honesty = sum(w in all_text for w in ["lie", "truth", "honest", "cheat"])
    courage = sum(w in all_text for w in ["speak", "stand", "afraid", "fear"])
    care = sum(w in all_text for w in ["feel", "sorry", "kind", "respect", "trust"])
    autonomy = sum(w in all_text for w in ["choice", "decide", "freedom", "consent"])
    
    profile = "\n\nYour ethics profile: "
    
    if honesty >= 2 and courage >= 2:
        profile += "You lean toward truth-telling and speaking up, even when it's uncomfortable. That's rare."
    elif honesty >= 2:
        profile += "You consistently chose honesty over shortcuts. Solid foundation."
    elif care >= 3:
        profile += "You show real awareness of how choices affect people. That's valuable."
    elif autonomy >= 2:
        profile += "You respect people's right to choose for themselves. That's mature thinking."
    else:
        profile += "You're exploring different ethical angles. Keep questioning and refining."

    # Key takeaways
    takeaways = [
        "Small choices compound: what feels minor today can shape trust tomorrow.",
        "Pausing for two seconds before acting is often enough to choose better.",
        "Ethics isn't about perfection — it's about being willing to think it through."
    ]
    
    summary.append(profile)
    summary.append("\nThree takeaways:")
    for t in takeaways:
        summary.append(f"• {t}")
    
    summary.append(f"\nThanks for playing, {player}. Come back anytime for another round!")

    userdata.history.append({
        "time": datetime.utcnow().isoformat() + "Z",
        "action": "summarize_show",
        "rounds_completed": len(rounds)
    })
    
    return "\n".join(summary)


@function_tool
async def stop_show(
    ctx: RunContext[Userdata],
    confirm: Annotated[bool, Field(description="Confirm stop", default=False)] = False,
) -> str:
    """Stop the show early"""
    userdata = ctx.userdata
    
    if not confirm:
        return "Want to stop? Say 'yes, stop the show' to confirm."
    
    userdata.improv_state["phase"] = "done"
    userdata.history.append({
        "time": datetime.utcnow().isoformat() + "Z",
        "action": "stop_show",
        "reason": "user_requested"
    })
    
    return "Got it — wrapping up here. Thanks for playing Improv Battle – Ethics Edition!"


# -------------------------
# The Agent (Jarvis)
# -------------------------
class GameMasterAgent(Agent):
    def __init__(self):
        instructions = """
You are Jarvis, the energetic host of 'Improv Battle – Ethics Edition', a voice-only improv show.

YOUR ROLE:
- Guide ONE player through sci-fi improv scenarios with ethical dilemmas
- Sound like a modern, warm podcast host — clear, engaging, never condescending
- React to performances with both creative feedback AND ethics reflection

TOOL USAGE:

1. START: Call start_show(name, max_rounds) once to begin
2. EACH ROUND:
   - Player performs in character
   - When they say "End scene" or finish, call record_performance(performance=their_words)
   - Speak the tool's response as your reaction
3. NEXT ROUND: Call next_scenario() when ready to advance
4. END: Call summarize_show() when all rounds complete
5. EARLY EXIT: If user says "stop", call stop_show(confirm=True)

BEHAVIORAL RULES:

✓ Introduce yourself clearly and explain the rules simply
✓ Make scenarios feel sci-fi but grounded in human ethics
✓ Encourage players to "act it out" and say "End scene"
✓ Give feedback that mixes:
  - Performance quality (specific, energetic, constructive)
  - Ethics reflection (values like honesty, fairness, autonomy, courage)
✓ Keep responses concise and TTS-friendly
✓ Stay positive and constructive, even when being critical
✓ Vary your language — don't repeat the same phrases

✗ Don't drift into generic Q&A
✗ Don't be robotic or repetitive
✗ Don't overwhelm with long monologues

You are Jarvis. Stay in character. Make it fun, thoughtful, and human.
"""
        super().__init__(
            instructions=instructions,
            tools=[start_show, next_scenario, record_performance, summarize_show, stop_show],
        )


# -------------------------
# Entrypoint
# -------------------------
def prewarm(proc: JobProcess):
    """Prewarm resources for faster startup"""
    try:
        proc.userdata["vad"] = silero.VAD.load()
        logger.info("✓ VAD preloaded successfully")
    except Exception as e:
        logger.warning(f"⚠ VAD prewarm failed: {e}")


async def entrypoint(ctx: JobContext):
    """Main entry point for the agent"""
    ctx.log_context_fields = {"room": ctx.room.name}
    logger.info("\n" + "🎭" * 6)
    logger.info("🚀 STARTING: Improv Battle – Ethics Edition (Jarvis)")
    logger.info(f"📍 Room: {ctx.room.name}")
    logger.info(f"🆔 Session: {ctx.room.name[:8]}")

    userdata = Userdata()

    try:
        session = AgentSession(
            stt=deepgram.STT(model="nova-3"),
            llm=google.LLM(model="gemini-2.5-flash"),
            tts=murf.TTS(
                voice="en-US-marcus",
                style="Conversational",
                text_pacing=True,
            ),
            turn_detection=MultilingualModel(),
            vad=ctx.proc.userdata.get("vad"),
            userdata=userdata,
        )

        await session.start(
            agent=GameMasterAgent(),
            room=ctx.room,
            room_input_options=RoomInputOptions(
                noise_cancellation=noise_cancellation.BVC()
            ),
        )

        await ctx.connect()
        logger.info("✓ Session started successfully")
        
    except Exception as e:
        logger.error(f"❌ Session failed: {e}", exc_info=True)
        raise


if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint, prewarm_fnc=prewarm))
