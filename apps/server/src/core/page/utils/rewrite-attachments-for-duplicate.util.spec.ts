import { rewriteAttachmentsForDuplicate } from './rewrite-attachments-for-duplicate.util';

describe('rewriteAttachmentsForDuplicate', () => {
  const oldId = '018f0000-0000-7000-8000-0000000000b1';
  const newId = '018f0000-0000-7000-8000-0000000000b2';

  it('rewrites attachmentId, src, and url without mutating input', () => {
    const content = {
      type: 'doc',
      content: [
        {
          type: 'image',
          attrs: {
            src: `/api/files/${oldId}/photo.png`,
            attachmentId: oldId,
          },
        },
        {
          type: 'attachment',
          attrs: {
            url: `/api/files/${oldId}/doc.docx`,
            attachmentId: oldId,
          },
        },
        {
          type: 'drawio',
          attrs: {
            src: `/api/files/${oldId}/diagram.drawio.svg?t=1`,
            attachmentId: oldId,
          },
        },
      ],
    };

    const result: any = rewriteAttachmentsForDuplicate(
      content,
      new Map([[oldId, { newAttachmentId: newId }]]),
    );

    expect(content.content[0].attrs.attachmentId).toBe(oldId);
    expect(result.content[0].attrs.attachmentId).toBe(newId);
    expect(result.content[0].attrs.src).toBe(`/api/files/${newId}/photo.png`);
    expect(result.content[1].attrs.url).toBe(`/api/files/${newId}/doc.docx`);
    expect(result.content[2].attrs.src).toBe(
      `/api/files/${newId}/diagram.drawio.svg?t=1`,
    );
  });

  it('leaves unmapped attachment ids unchanged', () => {
    const otherId = '018f0000-0000-7000-8000-0000000000c1';
    const content = {
      type: 'doc',
      content: [
        {
          type: 'image',
          attrs: {
            src: `/api/files/${otherId}/a.png`,
            attachmentId: otherId,
          },
        },
      ],
    };

    const result: any = rewriteAttachmentsForDuplicate(
      content,
      new Map([[oldId, { newAttachmentId: newId }]]),
    );

    expect(result.content[0].attrs.attachmentId).toBe(otherId);
    expect(result.content[0].attrs.src).toBe(`/api/files/${otherId}/a.png`);
  });
});
