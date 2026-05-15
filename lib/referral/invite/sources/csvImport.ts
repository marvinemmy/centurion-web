// CSV import for referral invite contacts
// Accepts File objects from <input type="file" accept=".csv,.txt">
// Returns at most MAX_ROWS contacts after email validation

export interface CsvContact {
  email:      string
  firstName?: string
}

const MAX_ROWS = 500

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function guessColumns(headers: string[]): { emailIdx: number; nameIdx: number } {
  const h = headers.map(s => s.toLowerCase().trim())
  const emailIdx = h.findIndex(col => col.includes('email') || col.includes('e-mail'))
  const nameIdx  = h.findIndex(col => col.includes('first') || col.includes('given') || col.includes('name'))
  return { emailIdx: emailIdx >= 0 ? emailIdx : 0, nameIdx }
}

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++ }
      else inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim()); current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

export async function parseCsvFile(file: File): Promise<CsvContact[]> {
  const text  = await file.text()
  const lines = text.split(/\r?\n/).filter(l => l.trim())
  if (!lines.length) return []

  const header = parseCsvLine(lines[0])
  const { emailIdx, nameIdx } = guessColumns(header)

  // If first line looks like a header (contains the word "email"), skip it
  const dataLines = EMAIL_RE.test(header[emailIdx] ?? '') ? lines : lines.slice(1)

  const contacts: CsvContact[] = []

  for (const line of dataLines.slice(0, MAX_ROWS)) {
    const cols  = parseCsvLine(line)
    const email = cols[emailIdx]?.replace(/^"(.+)"$/, '$1').trim()
    if (!email || !EMAIL_RE.test(email)) continue

    const firstName = nameIdx >= 0
      ? cols[nameIdx]?.replace(/^"(.+)"$/, '$1').trim().split(' ')[0]
      : undefined

    contacts.push({ email, firstName: firstName || undefined })
  }

  return contacts
}
