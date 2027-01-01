// One entry for the francais 3D scenes: the plan names the family, the family draws it.
import type { Ctx } from '../../../gl3d/engine';
import { build } from './build';
import { cards, choose, families, opp, tf } from './cards';
import { kit, type LangPlan } from './common';
import { parse, pairs, steps } from './grammar';
import { letterAt, lines, spellCount, stacks, syllCount, words } from './letters';

export function buildLang(c: Ctx, plan: LangPlan) {
  const k = kit(c, plan);
  const s = plan.s;
  switch (s.k) {
    case 'letterAt': return letterAt(k, s);
    case 'spellCount': return spellCount(k, s);
    case 'syllCount': return syllCount(k, s);
    case 'words': return words(k, s);
    case 'lines': return lines(k, s);
    case 'stacks': return stacks(k, s);
    case 'cards': return cards(k, s);
    case 'choose': return choose(k, s);
    case 'tf': return tf(k, s);
    case 'families': return families(k, s);
    case 'opp': return opp(k, s);
    case 'build': return build(k, s);
    case 'parse': return parse(k, s);
    case 'pairs': return pairs(k, s);
    case 'steps': return steps(k, s);
  }
}
