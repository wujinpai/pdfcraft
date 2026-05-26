export { toolContentZh } from './zh';

import { toolContentZh } from './zh';
import { ToolContent } from '@/types/tool';

export type Locale = 'zh';

export function getToolContent(locale: Locale, toolId: string): ToolContent | undefined {
  return toolContentZh[toolId];
}
