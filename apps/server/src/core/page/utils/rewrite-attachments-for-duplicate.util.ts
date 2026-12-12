import { isAttachmentNode } from '../../../common/helpers/prosemirror/attachment-node-types';

export type DuplicateAttachmentIdMap = Map<
  string,
  {
    newAttachmentId: string;
  }
>;

/**
 * Deep-clone ProseMirror JSON and rewrite attachment-like nodes whose
 * attachmentId appears in `idMap`. Updates `attachmentId`, and any `src` /
 * `url` string that contains the old id.
 *
 * Pure: does not mutate the input.
 */
export function rewriteAttachmentsForDuplicate(
  content: unknown,
  idMap: DuplicateAttachmentIdMap,
): unknown {
  if (!content || idMap.size === 0) {
    return content ? JSON.parse(JSON.stringify(content)) : content;
  }

  const cloned = JSON.parse(JSON.stringify(content));

  const visit = (node: any): void => {
    if (!node || typeof node !== 'object') return;

    if (
      typeof node.type === 'string' &&
      isAttachmentNode(node.type) &&
      node.attrs
    ) {
      const oldId = node.attrs.attachmentId;
      if (typeof oldId === 'string' && idMap.has(oldId)) {
        const newId = idMap.get(oldId)!.newAttachmentId;
        node.attrs.attachmentId = newId;
        if (typeof node.attrs.src === 'string' && node.attrs.src.includes(oldId)) {
          node.attrs.src = node.attrs.src.split(oldId).join(newId);
        }
        if (typeof node.attrs.url === 'string' && node.attrs.url.includes(oldId)) {
          node.attrs.url = node.attrs.url.split(oldId).join(newId);
        }
      }
    }

    if (Array.isArray(node.content)) {
      for (const child of node.content) visit(child);
    }
  };

  visit(cloned);
  return cloned;
}
