/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import Markdown from 'react-markdown';

interface SafeMarkdownProps {
  content: string;
}

export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ content }) => {
  return (
    <div className="prose prose-slate prose-sm max-w-none dark:prose-invert markdown-body">
      <Markdown>{content}</Markdown>
    </div>
  );
};
