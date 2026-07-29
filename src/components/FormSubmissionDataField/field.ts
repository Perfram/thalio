import type { JSONField } from 'payload'

type SubmissionRow = {
  field?: string | null
  value?: string | null
}

/** Read-only JSON view of submissionData for the admin edit screen. */
export const submissionDataJsonField: JSONField = {
  name: 'submissionDataJSON',
  type: 'json',
  label: 'Submission Data',
  admin: {
    readOnly: true,
  },
  hooks: {
    afterRead: [
      ({ siblingData }) => {
        const rows = siblingData?.submissionData
        if (!Array.isArray(rows)) return {}

        return Object.fromEntries(
          (rows as SubmissionRow[])
            .filter((row): row is SubmissionRow & { field: string } => Boolean(row?.field))
            .map((row) => [row.field, row.value ?? '']),
        )
      },
    ],
  },
  virtual: true,
}
