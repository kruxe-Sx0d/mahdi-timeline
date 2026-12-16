import fs from 'node:fs'
import path from 'node:path'

import { horizonData } from '../src/data/horizon'
import { horizonDeepIds } from '../src/data/horizonDeep'
import { datasets } from '../src/data/index'
import { iranShiaCourse } from '../src/data/iranShia'
import { mahdismIranCourse } from '../src/data/mahdismIran'
import { steps } from '../src/data/steps'
import {
  validateDatasets,
  validateHorizon,
  validateHorizonDeep,
  validateHorizonMain,
  validateIranShia,
  validateMahdism,
  validateSteps,
} from '../src/utils/dataValidation'

const courseSourceIds = [
  ...iranShiaCourse.lessons.flatMap((lesson) => lesson.sources),
  ...mahdismIranCourse.lessons.flatMap((lesson) => lesson.sources),
]
const { errors, warnings } = validateDatasets(datasets, courseSourceIds, [
  iranShiaCourse,
  mahdismIranCourse,
])
const stepResult = validateSteps(steps, datasets)
errors.push(...stepResult.errors)
warnings.push(...stepResult.warnings)
const horizonMainDir = path.join(process.cwd(), 'src', 'data', 'horizon', 'main')
const horizonMainLayers = fs.existsSync(horizonMainDir)
  ? fs
      .readdirSync(horizonMainDir)
      .filter((file) => file.endsWith('.json'))
      .sort()
      .map((file) => JSON.parse(fs.readFileSync(path.join(horizonMainDir, file), 'utf8')))
  : []
const horizonDeepDir = path.join(process.cwd(), 'src', 'data', 'horizon', 'deep')
const horizonDeepLayers = fs.existsSync(horizonDeepDir)
  ? fs
      .readdirSync(horizonDeepDir)
      .filter((file) => file.endsWith('.json'))
      .sort()
      .map((file) => JSON.parse(fs.readFileSync(path.join(horizonDeepDir, file), 'utf8')))
  : []

for (const result of [
  validateIranShia(iranShiaCourse, datasets),
  validateMahdism(mahdismIranCourse, datasets),
  validateHorizon(horizonData, datasets, [iranShiaCourse, mahdismIranCourse]),
  validateHorizonMain(horizonData, horizonMainLayers, datasets),
  validateHorizonDeep(horizonData, horizonDeepLayers, horizonDeepIds),
]) {
  errors.push(...result.errors)
  warnings.push(...result.warnings)
}

const imageDir = path.join(process.cwd(), 'public', 'images')
const filesOnDisk = fs.existsSync(imageDir) ? fs.readdirSync(imageDir) : []
const manifestFiles = new Set(datasets.images.map((image) => image.file.replace('/images/', '')))

for (const image of datasets.images) {
  const absolute = path.join(process.cwd(), 'public', image.file)
  if (!fs.existsSync(absolute)) {
    errors.push(`image "${image.id}": missing file public${image.file}`)
    continue
  }
  const { size } = fs.statSync(absolute)
  if (size > 25 * 1024 * 1024) {
    errors.push(`image "${image.id}": ${(size / 1024 / 1024).toFixed(1)} MiB exceeds the 25 MiB asset limit`)
  }
}

for (const file of filesOnDisk) {
  if (!manifestFiles.has(file)) {
    errors.push(`public/images/${file}: file has no entry in images.json`)
  }
}

const unverified = datasets.images.filter((image) => !image.licenseVerified)
const bytes = datasets.images.reduce((sum, image) => sum + (image.bytes ?? 0), 0)

console.log(
  `Datasets: ${datasets.events.length} events, ${datasets.people.length} people, ` +
    `${datasets.places.length} places, ${datasets.periods.length} periods, ` +
    `${datasets.categories.length} categories, ${datasets.sources.length} sources, ` +
    `${datasets.images.length} images (${(bytes / 1024 / 1024).toFixed(1)} MB), ` +
    `${steps.length} steps, ${iranShiaCourse.lessons.length} Iran-Shia lessons, ` +
    `${mahdismIranCourse.lessons.length} Mahdism-in-Iran lessons, ` +
    `${horizonData.articles.length} horizon articles in ${horizonData.axes.length} axes, ` +
    `${horizonMainLayers.length} main-text layers, ${horizonDeepLayers.length} deep-study layers.`,
)
console.log(
  `Verification: ${datasets.sources.filter((s) => s.verificationStatus === 'verified').length} verified sources, ` +
    `${datasets.sources.filter((s) => s.verificationStatus === 'needs_verification').length} needing verification.`,
)
console.log(
  `Images: ${datasets.images.length - unverified.length} with a license checked against the file page, ` +
    `${unverified.length} inherited without re-check.`,
)

for (const warning of warnings) console.warn(`warning: ${warning}`)

if (errors.length > 0) {
  for (const error of errors) console.error(`error: ${error}`)
  console.error(`\nData validation failed with ${errors.length} error(s).`)
  process.exitCode = 1
} else {
  console.log(`\nData validation passed with ${warnings.length} warning(s).`)
}
