import conversation from '../../../assets/lessons/conversation.svg?no-inline';
import grammar from '../../../assets/lessons/grammar.svg?no-inline';
import vocabulary from '../../../assets/lessons/vocabulary.svg?no-inline';
import test from '../../../assets/lessons/test.svg?no-inline';

const illustrations = { conversation, grammar, vocabulary, test };

export type LessonSection = keyof typeof illustrations;

export function LessonSectionIcon({ section }: { section: LessonSection }) {
  return <img src={illustrations[section]} alt="" width={24} height={24} />;
}
