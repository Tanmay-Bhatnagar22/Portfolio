import type { LabSampleId, LabSampleRecord } from './types';

export const LAB_SAMPLES: readonly LabSampleRecord[] = [
  {
    id: 'image',
    label: 'Image',
    filename: 'sample-photo.jpg',
    format: 'JPEG',
    contextNote:
      'Conceptual representation of metadata commonly associated with digital images; not all JPEG files contain these fields.',
    fields: [
      {
        id: 'img-camera-model',
        label: 'Camera model',
        exampleValue: 'Example Camera X1',
        designatedForRemoval: true,
        explanation:
          'Camera model metadata may disclose information about the capture equipment used.',
      },
      {
        id: 'img-gps-location',
        label: 'GPS location',
        exampleValue: 'Synthetic location',
        designatedForRemoval: true,
        explanation:
          'Embedded GPS coordinates may reveal a capture location.',
      },
      {
        id: 'img-device-serial',
        label: 'Device serial',
        exampleValue: 'DEMO-12345',
        designatedForRemoval: true,
        explanation:
          'Device identifiers may support correlation between files associated with the same equipment.',
      },
      {
        id: 'img-capture-date',
        label: 'Capture date',
        exampleValue: '2026-01-15 14:30',
        designatedForRemoval: true,
        explanation:
          'Capture timestamps may reveal activity patterns or contribute to timeline reconstruction.',
      },
      {
        id: 'img-resolution',
        label: 'Resolution',
        exampleValue: '1920 × 1080',
        designatedForRemoval: false,
        explanation: 'Resolution describes image dimensions.',
      },
      {
        id: 'img-colour-space',
        label: 'Colour space',
        exampleValue: 'sRGB',
        designatedForRemoval: false,
        explanation: 'Colour space describes colour representation.',
      },
    ],
  },
  {
    id: 'document',
    label: 'Document',
    filename: 'sample-report.docx',
    format: 'DOCX',
    contextNote:
      'Only the explicitly modeled synthetic fields are affected; this simulation does not model tracked changes, comments, embedded objects, or revision history.',
    fields: [
      {
        id: 'doc-author',
        label: 'Author',
        exampleValue: 'Example User',
        designatedForRemoval: true,
        explanation:
          'Author metadata may reveal an identity associated with document creation.',
      },
      {
        id: 'doc-last-modified-by',
        label: 'Last modified by',
        exampleValue: 'Example Editor',
        designatedForRemoval: true,
        explanation:
          'Last-modified-by metadata may disclose an identity associated with editing.',
      },
      {
        id: 'doc-company',
        label: 'Company',
        exampleValue: 'Example Organization',
        designatedForRemoval: true,
        explanation:
          'Company metadata may reveal organizational affiliation.',
      },
      {
        id: 'doc-revision-count',
        label: 'Revision count',
        exampleValue: '12',
        designatedForRemoval: true,
        explanation:
          'Revision metadata may reveal aspects of editing history.',
      },
      {
        id: 'doc-file-format',
        label: 'File format',
        exampleValue: 'DOCX',
        designatedForRemoval: false,
        explanation: 'File format identifies the document type.',
      },
    ],
  },
  {
    id: 'audio',
    label: 'Audio',
    filename: 'sample-recording.mp3',
    format: 'MP3',
    contextNote:
      'Descriptive audio tags are not always privacy-sensitive; this removal policy is specific to the educational example.',
    fields: [
      {
        id: 'aud-artist',
        label: 'Artist',
        exampleValue: 'Example Artist',
        designatedForRemoval: true,
        explanation:
          'Artist metadata may disclose an identity associated with the recording.',
      },
      {
        id: 'aud-comment',
        label: 'Comment',
        exampleValue: 'Example private note',
        designatedForRemoval: true,
        explanation:
          'Free-text comment metadata may contain unintentionally shared information.',
      },
      {
        id: 'aud-bitrate',
        label: 'Bitrate',
        exampleValue: '320 kbps',
        designatedForRemoval: false,
        explanation: 'Bitrate describes audio encoding.',
      },
      {
        id: 'aud-sample-rate',
        label: 'Sample rate',
        exampleValue: '44.1 kHz',
        designatedForRemoval: false,
        explanation: 'Sample rate describes audio sampling frequency.',
      },
    ],
  },
] as const;

export const LAB_SAMPLE_MAP: ReadonlyMap<LabSampleId, LabSampleRecord> = new Map(
  LAB_SAMPLES.map((sample) => [sample.id, sample]),
);
