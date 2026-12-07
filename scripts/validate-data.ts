import { datasets } from '../src/data/index'
import { validateDatasets } from '../src/utils/dataValidation'

const { errors, warnings } = validateDatasets(datasets)

console.log(
  `Datasets: ${datasets.events.length} events, ${datasets.people.length} people, ` +
    `${datasets.places.length} places, ${datasets.periods.length} periods, ` +
    `${datasets.categories.length} categories, ${datasets.sources.length} sources.`,
)
console.log(
  `Verification: ${datasets.sources.filter((s) => s.verificationStatus === 'verified').length} verified sources, ` +
    `${datasets.sources.filter((s) => s.verificationStatus === 'needs_verification').length} needing verification.`,
)

for (const warning of warnings) console.warn(`warning: ${warning}`)

if (errors.length > 0) {
  for (const error of errors) console.error(`error: ${error}`)
  console.error(`\nData validation failed with ${errors.length} error(s).`)
  process.exitCode = 1
} else {
  console.log(`\nData validation passed with ${warnings.length} warning(s).`)
}
