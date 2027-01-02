/**
 * Created by 11Hopem
 * Word rules that tell which parts of a prompt are there. They run in the browser; no model reads the text.
 */

// \b ends a word at Turkish letters, so words are closed with \p{L} instead.
const word = (...lists) => new RegExp(`(?<!\\p{L})(${lists.join('|')})(?!\\p{L})`, 'iu');

const DO = 'write|summari[sz]e|explain|list|compare|translate|rewrite|create|draft|review|find|fix|plan|turn|make|give|generate|design|suggest|classify|extract|describe|check|answer|build|convert|edit|improve|shorten|outline|analy[sz]e|tell|show|name|propose|prepare|recommend|correct';
const YAP = 'yaz|özetle|açıkla|listele|karşılaştır|çevir|hazırla|oluştur|incele|bul|düzelt|planla|öner|tasarla|çıkar|anlat|düzenle|kısalt|sırala|ver|yap|söyle|göster';
const ASK = '(?:[ae]?r m[ıi]s[ıi]n(?:[ıi]z)?|[ıiuü]n(?:[ıiuü]z)?|y[ıi]n(?:[ıi]z)?)?';
const QUESTION = 'how|what|why|which|who|where|when|can|should|nasıl|neden|niçin|hangi|kim|ne';

/** `line` is what the Add button writes; the bracket is the gap to fill. */
export const PARTS = [
  {
    id: 'task', name: 'Task', why: 'What should happen, as a verb', line: 'Write [what you need].',
    rules: [new RegExp(`(?:^|[\\n.!?:;,]\\s*|(?:please|can you|could you|help me|to|and|then|now)\\s+)(${DO})(?!\\p{L})`, 'iu'), word(`(?:${YAP})${ASK}`), new RegExp(`(?:^|[\\n.!?]\\s*)((?:${QUESTION})\\s[^?\\n]{2,200}\\?)`, 'iu')]
  },
  {
    id: 'context', name: 'Context', why: 'Who it is for and why', line: 'It is for [who will read it], who will use it to [what they do next].',
    rules: [word(
      'act as|you are|i am|i\'m|we are|we\'re|our [\\p{L}]+|my [\\p{L}]+|audience|readers?|customers?|clients?|users?|beginners?|students?|colleagues?|team|context|background|because|so that|used for|who (?:has|have|is|are|will|want|need)',
      '(?:müşteri|okur|kullanıcı|öğrenci|ekib)\\p{L}{0,9}|ekip|bağlam|amaç|amacı\\p{L}{0,4}|çünkü|biz|bizim|benim|sen bir'
    )]
  },
  {
    id: 'material', name: 'Material', why: 'The text or facts to work from', line: 'Work from this text:\n"""\n[paste the text or the facts]\n"""',
    rules: [/("""|```)/, /(["“][^"”]{20,}["”])/u, word('below|the following|following text|attached|here is|here are|this text', 'aşağıda\\p{L}{0,6}|şu metin\\p{L}{0,4}|şu tablo\\p{L}{0,4}|ekte\\p{L}{0,4}')]
  },
  {
    id: 'limits', name: 'Limits', why: 'Length, and what to leave out', line: 'Use at most [120] words and leave out [what must not appear].',
    rules: [
      word('\\d+[ -](?:words?|sentences?|lines?|characters?|items?|points?|paragraphs?|minutes?|pages?|steps?|kelime|cümle|satır|karakter|madde|paragraf|dakika|sayfa)'),
      word('at most|at least|no more than|no longer than|less than|up to|only|do not|don\'t|never|avoid|without|must|leave out|exactly', 'en fazla|en az|yalnız|yalnızca|sadece|olmasın|kullanma|geçmesin|yazma|ekleme|kısa tut|asla|hariç')
    ]
  },
  {
    id: 'format', name: 'Format', why: 'The shape of the answer', line: 'Format: [a table with the columns name, price and date].',
    rules: [word(
      'tables?|lists?|bullets?|bullet points?|json|csv|xml|html|markdown|headings?|headline|columns?|paragraphs?|e-?mail|letter|subject line|title|outline|checklist|script|format|post|one sentence|code only',
      '(?:tablo|liste|madde|başlık|sütun|paragraf|biçim|e-?posta)\\p{L}{0,7}|mektup|adım adım'
    )]
  },
  {
    id: 'example', name: 'Example', why: 'Helps most when style matters', line: 'Example of the style I want: [one or two sentences].',
    rules: [word('for example|for instance|examples?|such as|like this|in the style of', '(?:örnek|örneğ)\\p{L}{0,6}|mesela'), /(e\.g\.|input:|output:|girdi:|çıktı:)/iu]
  }
];

/** Returns one entry per part; `match` is the piece of the prompt that counted, or null. */
export const check = (prompt) => PARTS.map(({ id, rules }) => ({ id, match: rules.map((rule) => rule.exec(prompt)?.[1]).find(Boolean) ?? null }));
