import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize LLM (Ollama local by default, or any OpenAI-compatible API)
const openai = new OpenAI({
  baseURL: process.env.OPENAI_BASE_URL || 'http://localhost:11434/v1',
  apiKey: process.env.OPENAI_API_KEY || 'ollama',
});
const LLM_MODEL = process.env.LLM_MODEL || 'llama3.2';

app.use(cors());
app.use(express.json());

/* ─── Smart language detection (no hardcoded word lists) ─── */
function isHumanLanguage(text) {
  const cleaned = text.trim().toLowerCase();
  if (!cleaned) return { valid: false, reason: 'empty' };

  // Ratio of actual letters vs total characters (human text is mostly letters + spaces)
  const letters = (cleaned.match(/[a-zA-ZÀ-ÿ\u0600-\u06FF\u4e00-\u9fff]/g) || []).length;
  const ratio = letters / cleaned.replace(/\s/g, '').length;
  if (ratio < 0.65) return { valid: false, reason: 'Too many random characters — type real words.' };

  // Average word length: gibberish tends to have very long or very short "words"
  const words = cleaned.split(/\s+/).filter(w => w.length > 0);
  const avgLen = words.reduce((s, w) => s + w.length, 0) / words.length;
  if (avgLen > 15) return { valid: false, reason: 'Your words are unusually long — looks like gibberish.' };

  // Vowel ratio: real human language (English, French, Arabic transliterated, etc.) has vowels
  const vowels = (cleaned.match(/[aeiouyàâéèêëïîôùûüæœ]/gi) || []).length;
  const vowelRatio = vowels / Math.max(letters, 1);
  if (vowelRatio < 0.08) return { valid: false, reason: 'No recognizable words detected — use normal language.' };

  // Repeated character spam: "aaaaaaa", "hhhhhh"
  if (/(.)\1{4,}/i.test(cleaned)) return { valid: false, reason: 'Repeated characters detected — please type a real sentence.' };

  // All the same word repeated: "go go go go"
  const unique = new Set(words);
  if (words.length >= 3 && unique.size === 1) return { valid: false, reason: 'Repeating the same word is not a valid input.' };

  return { valid: true };
}

function localValidate(question, pros, cons) {
  // Check the question
  const qCheck = isHumanLanguage(question);
  if (!qCheck.valid) {
    return {
      isValid: false,
      message: qCheck.reason || 'The decision question does not look like real language.',
      suggestion: 'Write a genuine question about a decision you need to make.',
      nonsensePart: 'question',
      issue: 'nonsense',
    };
  }

  // Check each pro/con
  for (const p of pros) {
    const c = isHumanLanguage(p.text);
    if (!c.valid) {
      return {
        isValid: false,
        message: c.reason || `The advantage "${p.text}" does not look meaningful.`,
        suggestion: 'Describe a real benefit related to your decision.',
        nonsensePart: 'pros',
        issue: 'nonsense',
      };
    }
  }
  for (const con of cons) {
    const c = isHumanLanguage(con.text);
    if (!c.valid) {
      return {
        isValid: false,
        message: c.reason || `The disadvantage "${con.text}" does not look meaningful.`,
        suggestion: 'Describe a real drawback related to your decision.',
        nonsensePart: 'cons',
        issue: 'nonsense',
      };
    }
  }

  return { isValid: true };
}

// Validation endpoint - local smart detection + LLM fallback
app.post('/validate-decision', async (req, res) => {
  try {
    const { question, pros, cons } = req.body;
    console.log('🔍 Validating:', { question, pros: pros.map(p => p.text), cons: cons.map(c => c.text) });

    // Step 1: fast local language check (catches gibberish, spam, random chars)
    const localResult = localValidate(question, pros, cons);
    if (!localResult.isValid) {
      console.log('🚫 Rejected by local check:', localResult.message);
      return res.json({ success: true, ...localResult });
    }

    // Step 2: LLM deep check (catches semantic nonsense, profanity, reversed pros/cons)
    try {
      const prompt = `You are validating user input for a decision-analysis tool. Determine if the input represents a genuine human decision with coherent language.

Question: "${question}"
Pros: ${pros.map(p => `"${p.text}"`).join(', ') || 'none'}
Cons: ${cons.map(c => `"${c.text}"`).join(', ') || 'none'}

Reply ONLY with valid JSON (no markdown):
- If the input is a real decision written in understandable language:
  {"isValid":true}
- If NOT valid, explain why:
  {"isValid":false,"message":"why it's invalid","suggestion":"how to fix","issue":"nonsense|profanity|reversed|meaningless","nonsensePart":"question|pros|cons|all"}

Rules:
- REJECT profanity, vulgar or offensive language
- REJECT completely incoherent or meaningless text
- REJECT if pros contain ONLY negatives and cons contain ONLY positives (reversed)
- ACCEPT any genuine decision, big or small, in any language
- ACCEPT short but meaningful inputs
- When in doubt, ACCEPT`;

      const completion = await openai.chat.completions.create({
        model: LLM_MODEL,
        messages: [{ role: 'user', content: prompt }],
      });
      let text = completion.choices[0].message.content.replace(/```json/g, '').replace(/```/g, '').trim();
      console.log('🤖 LLM response:', text);

      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const llmResult = JSON.parse(jsonMatch[0]);
        console.log('✅ LLM validation:', llmResult.isValid ? 'PASS' : 'FAIL');
        return res.json({ success: true, ...llmResult });
      }
    } catch (llmError) {
      console.log('⚠️ LLM unavailable (quota/network), using local check only:', llmError.message?.slice(0, 80));
      // LLM failed — local check already passed, so let it through
    }

    // If LLM was unavailable or returned unparseable response, trust local check
    console.log('✅ Passed local validation (LLM skipped)');
    res.json({ success: true, isValid: true, message: 'Looks good!', issue: 'none' });

  } catch (error) {
    console.error('❌ Validation error:', error);
    res.json({
      success: true,
      isValid: false,
      message: 'Validation failed unexpectedly. Please try again.',
      suggestion: 'Write your decision in clear, meaningful language.',
      nonsensePart: 'all',
      issue: 'nonsense',
    });
  }
});

// "What am I missing?" — AI suggests pros/cons the user hasn't considered
app.post('/suggest-missing', async (req, res) => {
  try {
    const { question, pros, cons } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ success: false, error: 'Question is required' });
    }

    const prompt = `You are a decision-making advisor. The user is deciding: "${question}"

Their current pros: ${pros.length > 0 ? pros.map(p => `"${p.text}"`).join(', ') : 'none listed'}
Their current cons: ${cons.length > 0 ? cons.map(c => `"${c.text}"`).join(', ') : 'none listed'}

Think about what important factors they may have MISSED. Suggest 2-3 new pros and 2-3 new cons they haven't considered. Each suggestion should be short (under 10 words), practical, and directly relevant to the decision.

Do NOT repeat what they already have. Only suggest NEW angles.

Reply ONLY with valid JSON (no markdown):
{"suggestedPros":["suggestion1","suggestion2","suggestion3"],"suggestedCons":["suggestion1","suggestion2","suggestion3"]}`;

    const completion = await openai.chat.completions.create({
      model: LLM_MODEL,
      messages: [{ role: 'user', content: prompt }],
    });
    let text = completion.choices[0].message.content.replace(/```json/g, '').replace(/```/g, '').trim();
    console.log('💡 Suggest-missing response:', text);

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      let raw = jsonMatch[0];
      // Fix common LLM JSON issues: missing closing brackets
      const openBrackets = (raw.match(/\[/g) || []).length;
      const closeBrackets = (raw.match(/\]/g) || []).length;
      for (let i = 0; i < openBrackets - closeBrackets; i++) raw = raw.replace(/\}$/, ']}');
      const openBraces = (raw.match(/\{/g) || []).length;
      const closeBraces = (raw.match(/\}/g) || []).length;
      for (let i = 0; i < openBraces - closeBraces; i++) raw += '}';

      const parsed = JSON.parse(raw);
      // Normalize key casing (LLM may return SuggestedPros instead of suggestedPros)
      const suggestions = {};
      for (const [key, value] of Object.entries(parsed)) {
        if (key.toLowerCase() === 'suggestedpros') suggestions.suggestedPros = value;
        else if (key.toLowerCase() === 'suggestedcons') suggestions.suggestedCons = value;
        else suggestions[key] = value;
      }
      return res.json({ success: true, ...suggestions });
    }

    res.json({ success: false, error: 'Could not parse AI response' });
  } catch (error) {
    console.error('❌ Suggest-missing error:', error.message?.slice(0, 120));
    res.status(500).json({
      success: false,
      error: error.message?.includes('429')
        ? 'API quota exceeded. Please try again later.'
        : 'AI suggestion failed. Please try again.'
    });
  }
});

// Emotional bias detection
const emotionalKeywords = {
  fear: ['scared', 'afraid', 'nervous', 'anxious', 'worried', 'fear', 'panic', 'terrified'],
  excitement: ['excited', 'amazing', 'love', 'awesome', 'great', 'perfect', 'fantastic'],
  guilt: ['should', 'must', 'obligated', 'guilt', 'duty', 'have to'],
  anxiety: ['overthink', 'confused', 'uncertain', 'maybe', 'perhaps', 'unsure']
};

const detectEmotionalBias = (pros, cons) => {
  let fearCount = 0;
  let excitementCount = 0;
  let guiltCount = 0;
  let anxietyCount = 0;
  
  [...pros, ...cons].forEach(item => {
    const text = item.text.toLowerCase();
    
    emotionalKeywords.fear.forEach(word => {
      if (text.includes(word)) fearCount++;
    });
    
    emotionalKeywords.excitement.forEach(word => {
      if (text.includes(word)) excitementCount++;
    });
    
    emotionalKeywords.guilt.forEach(word => {
      if (text.includes(word)) guiltCount++;
    });
    
    emotionalKeywords.anxiety.forEach(word => {
      if (text.includes(word)) anxietyCount++;
    });
  });
  
  const totalEmotion = fearCount + excitementCount + guiltCount + anxietyCount;
  
  if (fearCount > excitementCount && fearCount > 0) {
    return { type: 'fear-driven', message: 'Your decision seems driven by fear' };
  } else if (excitementCount > fearCount && excitementCount > 0) {
    return { type: 'excitement-driven', message: 'You appear excited about this decision' };
  } else if (guiltCount > 0) {
    return { type: 'guilt-driven', message: 'Obligation or guilt is influencing you' };
  } else if (anxietyCount > 2) {
    return { type: 'anxiety-driven', message: 'You might be overthinking this' };
  } else if (totalEmotion > 0) {
    return { type: 'emotionally-balanced', message: 'Mixed emotional signals' };
  }
  
  return { type: 'rational', message: 'Seems rationally considered' };
};

const predictFutureRegret = (score, totalPros, totalCons, maxScore) => {
  const normalizedScore = Math.abs(score) / maxScore;
  const proCount = totalPros;
  const conCount = totalCons;
  
  if (score > 0) {
    if (proCount > conCount && normalizedScore > 0.7) {
      return { level: 'very-low', message: 'You will likely be happy with this choice' };
    } else if (proCount < conCount) {
      return { level: 'medium', message: 'Consider if pros outweigh cons enough' };
    }
  } else {
    if (conCount > proCount && normalizedScore > 0.7) {
      return { level: 'very-low', message: 'Skipping this seems wise' };
    } else if (normalizedScore < 0.3) {
      return { level: 'high', message: 'You might regret not taking action' };
    }
  }
  
  return { level: 'low', message: 'Low regret probability' };
};

app.post('/analyze', (req, res) => {
  try {
    const { question, pros, cons } = req.body;
    
    // Calculate scores
    let proScore = 0;
    let conScore = 0;
    let totalMaxScore = 0;
    
    pros.forEach(pro => {
      proScore += pro.weight * pro.importance;
      totalMaxScore += 5 * 5;
    });
    
    cons.forEach(con => {
      conScore += con.weight * con.importance;
      totalMaxScore += 5 * 5;
    });
    
    const netScore = proScore - conScore;
    
    // Calculate confidence
    const maxPossibleScore = totalMaxScore;
    const confidence = maxPossibleScore > 0 
      ? Math.min(Math.abs((netScore / maxPossibleScore) * 100), 99.9)
      : 0;
    
    // Determine recommendation
    let recommendation, decision, color;
    if (netScore > 10) {
      recommendation = 'STRONG YES';
      decision = 'DO IT';
      color = '#34C759';
    } else if (netScore > 0) {
      recommendation = 'YES';
      decision = 'GO FOR IT';
      color = '#64D2FF';
    } else if (netScore === 0) {
      recommendation = 'NEUTRAL';
      decision = 'TRUST YOUR GUT';
      color = '#FF9F0A';
    } else if (netScore > -10) {
      recommendation = 'NO';
      decision = 'BETTER NOT';
      color = '#FF9F0A';
    } else {
      recommendation = 'STRONG NO';
      decision = 'DON\'T DO IT';
      color = '#FF453A';
    }
    
    // Detect emotional bias
    const bias = detectEmotionalBias(pros, cons);
    
    // Predict future regret
    const regret = predictFutureRegret(netScore, pros.length, cons.length, maxPossibleScore);
    
    // Generate insights
    const insights = [];
    
    if (pros.length > cons.length * 1.5) {
      insights.push('✓ You have significantly more pros than cons');
    } else if (cons.length > pros.length * 1.5) {
      insights.push('⚠️ You listed many concerns - that\'s valid');
    }
    
    if (confidence > 80) {
      insights.push('📊 High confidence in this analysis');
    } else if (confidence < 40) {
      insights.push('💭 Consider adding more factors');
    }
    
    if (Math.max(pros.length ? Math.max(...pros.map(p => p.importance)) : 0, 
                 cons.length ? Math.max(...cons.map(c => c.importance)) : 0) >= 4) {
      insights.push('⭐ Some factors are very important to you');
    }
    
    res.json({
      success: true,
      analysis: {
        netScore,
        confidence: Math.round(confidence * 10) / 10,
        recommendation,
        decision,
        color,
        bias,
        regret,
        insights,
        stats: {
          totalPros: pros.length,
          totalCons: cons.length,
          proScore: Math.round(proScore * 10) / 10,
          conScore: Math.round(conScore * 10) / 10
        }
      }
    });
    
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 DecisionFlip server running on http://localhost:${PORT}`);
  console.log(`✅ Smart validation active (local + LLM when available)`);
});
