import { ArcanaType, PrismaClient, Suit } from "@prisma/client";

const prisma = new PrismaClient();

const major = [
  ["fool", "THE FOOL", "A new path is inviting you to step before you can see the whole map.", "The next step is possible, but pause long enough to notice what preparation is missing."],
  ["magician", "THE MAGICIAN", "You have more agency than the moment first suggests. Gather your tools and direct your energy.", "Beware of scattering your power or promising more than you can sustain."],
  ["high-priestess", "THE HIGH PRIESTESS", "The answer may be quieter than the noise around it. Make room to hear your own signal.", "Secrets or avoidance may be clouding your intuition; seek a gentle fact-check."],
  ["empress", "THE EMPRESS", "What you tend with patience wants to grow. Choose nourishment over force.", "Care can become overextension; replenish yourself before you keep giving."],
  ["emperor", "THE EMPEROR", "Clear boundaries and a workable structure can make this situation feel safer.", "Rigidity may be mistaking control for security; leave room for another way."],
  ["hierophant", "THE HIEROPHANT", "A trusted teaching, mentor, or shared value can offer a steady foundation.", "Question a rule that has become automatic rather than meaningful."],
  ["lovers", "THE LOVERS", "A meaningful choice asks for alignment between your values and your actions.", "Mixed signals may be asking for an honest choice instead of a convenient one."],
  ["chariot", "THE CHARIOT", "Forward motion comes from choosing a direction, even while competing forces pull at you.", "Pushing harder may not help until you regain direction and balance."],
  ["strength", "STRENGTH", "Real power is calm and close to the heart. Lead with steady compassion.", "Suppressed feelings or self-doubt deserve gentleness, not a stronger grip."],
  ["hermit", "THE HERMIT", "Step back long enough to see the shape of the path. Your inner lantern is working.", "Isolation may be preventing the perspective you need; let one trusted person in."],
  ["wheel", "WHEEL OF FORTUNE", "The wheel is moving. Meet change with presence, and notice what is finally ready to shift.", "Resisting a changing season can make its lesson feel heavier than it needs to."],
  ["justice", "JUSTICE", "Clarity arrives when you look at the facts and your responsibility with equal care.", "A hidden bias or unanswered consequence needs to be brought into view."],
  ["hanged-man", "THE HANGED MAN", "A pause is changing your view. Let go of the need to force a conclusion today.", "Stalling may have stopped being useful; identify the smallest honest release."],
  ["death", "DEATH", "A chapter is completing so that something more alive can take its place.", "Holding tightly to what has ended may be delaying the renewal you need."],
  ["temperance", "TEMPERANCE", "Small adjustments are creating a more sustainable rhythm. Blend rather than force.", "The extremes need attention; find the middle pace that you can maintain."],
  ["devil", "THE DEVIL", "Notice the attachment, fear, or habit that is taking more power than it deserves.", "The first crack in a limiting pattern is already visible; choose it again today."],
  ["tower", "THE TOWER", "A false structure is giving way. The truth may be abrupt, but it creates clean ground.", "Change may be resisted or delayed; strengthen what is real before the pressure returns."],
  ["star", "THE STAR", "Hope is not naïve here—it is a practical light. Let it point toward what restores you.", "Disappointment may be obscuring the resources that can renew you."],
  ["moon", "THE MOON", "Not everything needs daylight immediately. Move slowly through the fog and trust your senses.", "An anxious story may be filling an information gap; verify before you decide."],
  ["sun", "THE SUN", "Something wants to be seen plainly. Let delight and directness take up more room.", "Overexposure or forced optimism may need a little shade and honesty."],
  ["judgement", "JUDGEMENT", "A deeper call is asking for your response. Gather the lesson and answer from where you are now.", "Self-judgment may be drowning out the invitation to begin again."],
  ["world", "THE WORLD", "A cycle is ripening into completion. Notice how far you have come before beginning the next turn.", "A final loose end needs tending before the cycle can feel complete."],
] as const;

const suits = [
  ["wands", "WANDS", Suit.WANDS, "initiative, purpose, and creative heat"],
  ["cups", "CUPS", Suit.CUPS, "emotion, relationship, and imagination"],
  ["swords", "SWORDS", Suit.SWORDS, "thought, truth, and decisive language"],
  ["coins", "COINS", Suit.PENTACLES, "resources, body, and practical life"],
] as const;
const numbered = [
  ["ace", "ACE", "a new beginning is becoming tangible"], ["two", "TWO", "two forces are asking to be held in conscious relationship"],
  ["three", "THREE", "the first signs of growth become clearer when shared"], ["four", "FOUR", "stability is useful when it supports life instead of stopping it"],
  ["five", "FIVE", "a disruption is revealing what needs to adjust"], ["six", "SIX", "a more generous pattern can begin to circulate"],
  ["seven", "SEVEN", "patience and a thoughtful strategy matter more than force"], ["eight", "EIGHT", "repetition and focused attention are shaping real progress"],
  ["nine", "NINE", "what you have cultivated is asking to be recognized and protected"], ["ten", "TEN", "a full cycle is showing both its reward and its weight"],
] as const;
const courts = [
  ["page", "PAGE", "A fresh message or learner’s perspective is entering the situation."],
  ["knight", "KNIGHT", "Momentum is available when you know what you are moving toward."],
  ["queen", "QUEEN", "Mature inner authority can hold the situation with skill and care."],
  ["king", "KING", "Responsible leadership asks you to direct this energy with integrity."],
] as const;

const simpleMeanings: Record<string, readonly [string, string]> = {
  fool: ["A new beginning is inviting you to take a thoughtful first step.", "Pause before beginning and check what preparation or caution you may have missed."],
  magician: ["You already have useful skills and resources. Focus them on one clear goal.", "Your effort may be scattered or your promises may exceed what you can deliver. Choose one honest priority."],
  "high-priestess": ["Slow down and listen to what your quiet instincts are telling you.", "Uncertainty or secrecy may be distorting your instincts. Check the facts before deciding."],
  empress: ["Give steady care to yourself and to what you want to grow.", "You may be giving too much or neglecting your own needs. Restore yourself before offering more."],
  emperor: ["Clear boundaries and a practical plan can bring stability to this situation.", "Too much control may be creating tension. Keep the useful structure while allowing flexibility."],
  hierophant: ["Trusted guidance or a proven approach may help you move forward.", "A familiar rule may no longer fit. Decide which values are truly yours."],
  lovers: ["Make a choice that matches your values and supports honest connection.", "Mixed signals or conflicting priorities need an honest decision rather than further delay."],
  chariot: ["Choose a direction and guide your effort toward it with steady discipline.", "Pushing harder without a clear direction may exhaust you. Regain control before moving ahead."],
  strength: ["Meet the challenge with patience, courage, and kindness toward yourself.", "Self-doubt or bottled-up feelings need gentle attention, not more pressure."],
  hermit: ["Quiet reflection can help you see what matters and choose your next step.", "Too much isolation may be limiting your perspective. Consider speaking with someone you trust."],
  wheel: ["Circumstances are changing. Stay flexible and notice the opportunity within the shift.", "You may be resisting a change you cannot fully control. Focus on how you can respond well."],
  justice: ["Look honestly at the facts, your choices, and their consequences before deciding.", "An unfair assumption or avoided responsibility needs to be examined more carefully."],
  "hanged-man": ["A pause can show you a useful new perspective. You do not need to force the answer yet.", "Waiting may no longer be helping. Release one habit or assumption that keeps you stuck."],
  death: ["Something has reached its natural ending. Letting it go can make room for renewal.", "Holding onto an outdated situation may be delaying a necessary change."],
  temperance: ["Small, balanced adjustments will serve you better than an extreme response.", "Your current pace or approach may be unsustainable. Bring the extremes back toward balance."],
  devil: ["Notice which fear, habit, or attachment is limiting your choices. One small boundary can restore freedom.", "You are beginning to see a way out of an unhealthy pattern. Keep choosing what supports you."],
  tower: ["A sudden truth may disrupt old plans, but it also reveals what can be rebuilt honestly.", "Avoiding necessary change may increase the pressure. Strengthen what is real before problems grow."],
  star: ["Hope and recovery are available. Choose one action that helps you feel restored.", "Disappointment may be hiding the support still available to you. Begin with a small act of renewal."],
  moon: ["Uncertainty is high, so move slowly and check assumptions before acting.", "Fear may be filling gaps in your knowledge. Seek clear information and question the anxious story."],
  sun: ["Clarity, warmth, and visible progress are available. Let yourself acknowledge what is going well.", "Forced optimism or too much exposure may be draining. Make room for a more honest, measured view."],
  judgement: ["A lesson from the past is asking you to respond differently now. Give yourself permission to begin again.", "Harsh self-criticism may be stopping your growth. Learn from the past without remaining trapped in it."],
  world: ["A meaningful cycle is completing. Recognize your progress and finish what remains.", "One unfinished detail may be preventing closure. Address it before moving fully into the next chapter."],

  "wands-ace": ["A fresh idea or opportunity is appearing. Take the first practical step while your motivation is strong.", "A promising idea may lack direction or momentum. Clarify what excites you before forcing a start."],
  "wands-two": ["You are ready to plan beyond your current situation. Compare your options and choose a direction.", "Fear of the unknown may be keeping your plans small. Gather what you need and make a measured choice."],
  "wands-three": ["Your early effort is beginning to expand. Look ahead and prepare for the next stage.", "Progress may be delayed by weak planning or limited support. Adjust the plan before extending further."],
  "wands-four": ["A stable milestone deserves recognition. Share the moment and appreciate the support around you.", "Tension at home or within a group may be disturbing your sense of stability. Address what prevents genuine celebration."],
  "wands-five": ["Different opinions may create useful competition. Stay constructive and learn from the challenge.", "Ongoing conflict may be wasting energy. Decide which disagreement matters and where compromise is wiser."],
  "wands-six": ["Your effort is being noticed. Accept encouragement while staying grounded in the work.", "A lack of recognition may be discouraging you. Measure progress by solid results rather than applause alone."],
  "wands-seven": ["Stand up for what matters while choosing your battles carefully.", "Constant defensiveness may be exhausting you. Reconsider whether this position still deserves your effort."],
  "wands-eight": ["Events may move quickly now. Communicate clearly and act while the path is open.", "Delays or crossed messages may disrupt momentum. Slow down enough to confirm plans and timing."],
  "wands-nine": ["You may be tired, but you are close to completing something important. Protect your progress and keep going carefully.", "Exhaustion or old worries may be making every challenge feel threatening. Rest and reset your boundaries."],
  "wands-ten": ["You may be carrying too much responsibility. Finish what matters and ask where the load can be shared.", "The burden has become unsustainable. Release duties that are not yours or change how the work is divided."],
  "wands-page": ["A lively idea or invitation may spark your curiosity. Explore it with openness and practical questions.", "Excitement without follow-through may lead nowhere. Choose one idea and test it before chasing another."],
  "wands-knight": ["Strong motivation can create fast progress. Aim it toward a clear purpose rather than acting impulsively.", "Impatience may lead to reckless choices or unfinished work. Slow down and consider the consequences."],
  "wands-queen": ["Trust your creative confidence and encourage others without making yourself smaller.", "Insecurity or frustration may be showing up as jealousy or control. Reconnect with your own strengths."],
  "wands-king": ["Lead with vision and turn enthusiasm into a realistic plan others can follow.", "Ambition may be becoming forceful or unrealistic. Listen to feedback and match confidence with responsibility."],

  "cups-ace": ["A new emotional connection or creative feeling is opening. Let yourself receive it without rushing.", "Feelings may be bottled up or difficult to trust. Make gentle space to understand what you need."],
  "cups-two": ["Mutual respect and honest exchange can strengthen an important relationship.", "A connection may feel unequal or out of sync. Discuss expectations instead of assuming you agree."],
  "cups-three": ["Friendship and shared joy can support you. Make time for people who celebrate you sincerely.", "Social pressure, gossip, or excess may be weakening trust. Step back and choose healthier company."],
  "cups-four": ["You may be overlooking an option because you feel disconnected or dissatisfied. Pause and look again.", "Your interest is returning after a stagnant period. Notice which opportunity genuinely feels meaningful."],
  "cups-five": ["Disappointment deserves acknowledgment, but not everything has been lost. Turn toward what remains supportive.", "Healing is becoming possible as you accept the loss and begin noticing hope again."],
  "cups-six": ["A memory or familiar connection may offer comfort and perspective. Keep the lesson without living in the past.", "Nostalgia may be preventing you from meeting the present. Release an old expectation that no longer fits."],
  "cups-seven": ["Many appealing possibilities can make choice difficult. Separate realistic options from wishful thinking.", "Confusion is beginning to clear. Commit to the option that matches your real priorities."],
  "cups-eight": ["It may be time to leave something emotionally unfulfilling and seek a more honest path.", "Fear of leaving or uncertainty about returning may keep you stuck. Decide what would make the choice meaningful."],
  "cups-nine": ["Enjoy the satisfaction of a wish or need being met, while remembering what gives it lasting value.", "Getting what you wanted may not feel as fulfilling as expected. Reconsider which desire is actually worth pursuing."],
  "cups-ten": ["Emotional security grows through shared care, honest belonging, and appreciation of the people around you.", "Unspoken tension or unrealistic expectations may disrupt harmony. Address the gap between appearance and reality."],
  "cups-page": ["A gentle message or new feeling may invite emotional honesty. Stay curious without making assumptions.", "Emotional immaturity or oversensitivity may cloud the message. Name your feelings before reacting to them."],
  "cups-knight": ["Follow a heartfelt invitation with sincerity, but keep your expectations grounded.", "Charm or fantasy may be replacing reliability. Look for consistent action before trusting the promise."],
  "cups-queen": ["Your empathy is valuable. Listen deeply while protecting your own emotional boundaries.", "Absorbing everyone else's feelings may leave you drained. Care for yourself before trying to rescue others."],
  "cups-king": ["Respond with emotional steadiness and compassion. You can care deeply without losing perspective.", "Feelings may be controlled, hidden, or used indirectly. Choose calm honesty over emotional manipulation."],

  "swords-ace": ["A clear truth or new idea can cut through confusion. State it simply and use it responsibly.", "Confused thinking or poor communication may distort the issue. Verify the facts before making a firm decision."],
  "swords-two": ["A difficult choice requires calm reflection. Remove distractions and face the information you already have.", "Avoidance can no longer hold the decision back. Acknowledge the truth and choose the most honest option."],
  "swords-three": ["A painful truth or disappointment needs to be felt and understood before healing can begin.", "Recovery is underway, but old hurt may still need honest care. Let healing happen without reopening the wound."],
  "swords-four": ["Step back and rest before making another demanding decision. Your mind needs recovery time.", "Restlessness or burnout may be preventing real recovery. Create a deliberate pause before returning to action."],
  "swords-five": ["Winning an argument may cost more than expected. Consider whether the conflict serves your deeper goal.", "You may be ready to repair a conflict or walk away from a harmful contest. Take responsibility for your part."],
  "swords-six": ["A difficult transition is moving you toward calmer conditions. Accept support and travel lightly.", "Unresolved baggage may be slowing your transition. Address what keeps pulling you back."],
  "swords-seven": ["Strategy and privacy may help, but avoid shortcuts that compromise your integrity.", "A hidden truth or avoided problem may need to be faced honestly. Choose a more direct and responsible approach."],
  "swords-eight": ["You may feel trapped by your own thoughts or assumptions. Look carefully for choices that are still available to you.", "A limiting belief is losing its hold. Use your growing clarity to take one freeing action."],
  "swords-nine": ["Worry may be magnifying the problem during quiet moments. Share the burden and separate facts from fear.", "Anxiety may be easing, or it may have been hidden too long. Seek support and address the concern directly."],
  "swords-ten": ["A painful situation has reached an ending. Accept what is over so recovery can begin.", "You are surviving a difficult ending, though resistance may prolong it. Focus on the first step toward rebuilding."],
  "swords-page": ["Stay curious, ask direct questions, and examine new information before drawing conclusions.", "Rumors, defensiveness, or careless words may create trouble. Think before speaking and verify what you hear."],
  "swords-knight": ["Move decisively once the facts are clear, but let purpose guide your speed.", "Rushing to prove a point may cause harm or mistakes. Slow down and listen before charging ahead."],
  "swords-queen": ["Use clear judgment and honest communication while allowing room for human complexity.", "Pain or cynicism may be making your words overly sharp. Set boundaries without closing your heart."],
  "swords-king": ["Make the decision through logic, fairness, and clearly stated standards.", "Authority or intellect may be used too rigidly. Question bias and avoid controlling the outcome through pressure."],

  "coins-ace": ["A practical opportunity can improve your stability. Build it through one concrete first step.", "A useful opportunity may be delayed or poorly planned. Check the costs and foundations before committing."],
  "coins-two": ["Several practical demands need flexible attention. Adjust your schedule without losing sight of priorities.", "Too many responsibilities may be creating disorder. Simplify, choose what matters, and stop juggling the impossible."],
  "coins-three": ["Skill grows through teamwork, feedback, and careful practice. Contribute your part and learn from others.", "Weak coordination or uneven effort may reduce the quality of the work. Clarify roles and standards."],
  "coins-four": ["Protecting resources can create security, but leave enough room for generosity and change.", "Fear of loss may be creating possessiveness, or you may need to loosen an overly tight grip. Define what is truly worth keeping."],
  "coins-five": ["Material or physical strain may feel isolating. Reach toward practical help instead of carrying it alone.", "Conditions may be improving as support becomes visible. Accept assistance and rebuild stability step by step."],
  "coins-six": ["Give and receive support with fairness, dignity, and clear expectations.", "An unequal exchange or hidden condition may be creating dependence. Rebalance what is given and owed."],
  "coins-seven": ["Your effort needs patience and honest review. Check what is growing before investing more.", "Slow results may tempt you to quit or keep funding the wrong approach. Change what is not working."],
  "coins-eight": ["Focused practice is improving your skill. Keep refining the details that make the work dependable.", "Repetitive effort without care may produce poor results. Reconnect the task to quality and purpose."],
  "coins-nine": ["You have worked hard for stability. Appreciate what you have built and protect it.", "You may be depending too much on money, comfort, or outside approval. Reconsider what truly makes you feel secure."],
  "coins-ten": ["Long-term security grows through wise stewardship, shared support, and choices that outlast the moment.", "Family, money, or legacy concerns may expose an unstable foundation. Address the practical issue before preserving appearances."],
  "coins-page": ["A practical subject is worth studying. Start small, stay curious, and turn the lesson into action.", "Poor planning or lack of follow-through may waste a useful opportunity. Return to the basics and make a realistic plan."],
  "coins-knight": ["Patient, consistent work will move this forward. Reliability matters more than speed.", "Routine may have become stagnation, or responsibility may be neglected. Restore a steady pace without becoming rigid."],
  "coins-queen": ["Care for practical needs with warmth and good judgment. Create security without neglecting yourself.", "Overwork or worry about resources may be crowding out wellbeing. Simplify and tend to your own foundation."],
  "coins-king": ["Use resources responsibly and make choices that create durable stability for everyone involved.", "Status, money, or control may be outweighing integrity. Redefine success around responsible stewardship."],
};

export const cards = [
  ...major.map(([id, name, meaningUpright, meaningReversed]) => ({ id, name, arcanaType: ArcanaType.MAJOR, suit: null, meaningUpright, meaningReversed, simpleMeaningUpright: simpleMeanings[id][0], simpleMeaningReversed: simpleMeanings[id][1] })),
  ...suits.flatMap(([suitId, label, suit, domain]) => [
    ...numbered.map(([rankId, rank, phrase]) => { const id = `${suitId}-${rankId}`; return { id, name: `${rank} OF ${label}`, arcanaType: ArcanaType.MINOR, suit, meaningUpright: `In the realm of ${domain}, ${phrase}.`, meaningReversed: `The ${label.toLowerCase()} energy may be blocked, excessive, or asking for a different approach.`, simpleMeaningUpright: simpleMeanings[id][0], simpleMeaningReversed: simpleMeanings[id][1] }; }),
    ...courts.map(([rankId, rank, phrase]) => { const id = `${suitId}-${rankId}`; return { id, name: `${rank} OF ${label}`, arcanaType: ArcanaType.MINOR, suit, meaningUpright: `${phrase} In the realm of ${domain}, let that quality guide your next choice.`, meaningReversed: `This ${label.toLowerCase()} court energy may be immature, overextended, or waiting for a clearer direction.`, simpleMeaningUpright: simpleMeanings[id][0], simpleMeaningReversed: simpleMeanings[id][1] }; }),
  ]),
];

async function main() {
  if (cards.length !== 78 || new Set(cards.map(({ id }) => id)).size !== 78) throw new Error("Seed must contain exactly 78 unique cards");
  for (const card of cards) {
    if (!card.simpleMeaningUpright.trim()) throw new Error(`${card.id} is missing simpleMeaningUpright.`);
    if (!card.simpleMeaningReversed.trim()) throw new Error(`${card.id} is missing simpleMeaningReversed.`);
    if (card.simpleMeaningUpright === card.simpleMeaningReversed) throw new Error(`${card.id} has identical simple meanings.`);
  }
  await prisma.$transaction(cards.map((card) => prisma.card.upsert({ where: { id: card.id }, update: card, create: card })));
  const count = await prisma.card.count();
  if (count !== 78) throw new Error(`Database must contain exactly 78 cards; found ${count}`);
}

if (process.env.NODE_ENV !== "test") main().finally(() => prisma.$disconnect());
