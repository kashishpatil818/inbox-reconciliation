'use strict'
const InboxCheck = (() => {
  const fields = ['id','customer','channel','team','next','state']
  const names = {customer:'customer', channel:'channel', team:'assigned team', next:'next reply', state:'case status'}
  const before = [
    fields.join(','),
    'M01,River,whatsapp,warehouse,staff,open',
    'M02,Jules,web,support,customer,open',
    'M03,River,email,support,none,closed',
    'M04,Jules,phone,repairs,staff,reopened'
  ]
  const after = [before[0],before[1],before[1],before[3],before[4].replace('staff','customer')]
  function parse(csv,label) {
    csv = csv.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
    const rows = []
    let row = [], value = '', quoted = false, closed = false
    const fail = message => { throw Error(label + ' file, record ' + (rows.length+1) + ' — ' + message) }
    for (let i = 0; i <= csv.length; i++) {
      const c = i === csv.length ? '\n' : csv[i]
      if (quoted) {
        if (c !== '"') value += c
        else if (csv[i+1] === '"') { value += '"'; i++ }
        else { quoted = false; closed = true }
      } else if (c === ',' || c === '\n') {
        if (c === '\n' && !row.length && !value && !closed) continue
        row.push(value.trim())
        if (row.length > fields.length) fail('Too many fields.')
        value = ''
        closed = false
        if (c === '\n') {
          if (row.length !== fields.length || row.includes('')) fail('Use six nonempty fields.')
          if (rows.length > 10000) fail('Compare up to 10,000 tickets at a time.')
          rows.push(row)
          row = []
        }
      } else if (closed) fail('Unexpected text after a quoted field.')
      else if (c === '"') {
        if (value) fail('Unexpected quote.')
        quoted = true
      } else value += c
    }
    if (quoted) fail('Unclosed quote.')
    const headers = rows.shift()
    if (!headers || !fields.every(f => headers.includes(f))) throw Error(label + ' file needs the column names ' + fields.join(', ') + '.')
    const records = new Map()
    for (const row of rows) {
      const entry = Object.fromEntries(fields.map(f => [f, row[headers.indexOf(f)]]))
      if (!records.has(entry.id)) records.set(entry.id,[])
      records.get(entry.id).push(entry)
    }
    return records
  }
  function compare(left, right) {
    const a = parse(left,'Before'), b = parse(right,'After')
    if (!a.size) throw Error('The before file has no reference tickets.')
    const issues = []
    for (const id of Array.from(new Set([...a.keys(),...b.keys()])).sort()) {
      const x = a.get(id) || [], y = b.get(id) || []
      if (x.length > 1) issues.push(id + ' appears ' + x.length + ' times in the before file.')
      if (y.length > 1) issues.push(id + ' appears ' + y.length + ' times in the after file.')
      if (!x.length) issues.push(id + ' is an unexpected ticket.')
      if (!y.length) issues.push(id + ' is missing after the move.')
      if (x.length !== 1 || y.length !== 1) continue
      for (const field of fields.slice(1)) {
        if (x[0][field] !== y[0][field]) {
          issues.push(id + ' · ' + names[field] + ' changed from “' + x[0][field] + '” to “' + y[0][field] + '”.')
        }
      }
    }
    return {count:a.size,issues}
  }
  return {compare, demo:[before.join('\n'),after.join('\n')]}
})()
if (typeof module !== 'undefined') module.exports = InboxCheck
