/** Count of a function's AKPs in one canonical dimension (uDimension, U184), today's catalogue. */
const countDim = (fn: string, dim: string) => baseAkps().filter((a) => a.uFunction === fn && a.uDimension === dim).length

/** Business segments (B2C / B2B / B2B2C / Shared) inside one Business branch, with counts. */
export function segmentsOf(branch: string): { segment: BusinessModel; count: number }[] {
  const mine = baseAkps().filter((a) => a.family === 'business' && a.uDimension === branch)
  return BUSINESS_MODELS.map((m) => ({ segment: m, count: mine.filter((a) => a.uSub === m).length })).filter((x) => x.count)
}

/**
 * The canonical knowledge tree (U184): the business owner, of this tree, "I like this structure".
 * Every branch has a count from today's catalogue (uDimension); Business's leaves are its segments.
 */
export function trees(): Tree[] {
  const short = (f: AkpFamily, n = 3) => layersOf(f).slice(0, n)
  return [
    {
      fn: 'wellness', name: 'Wellness', purpose: 'Makes media for the product',
      branches: [
        { name: 'Goals', leaves: ['StateFlip', 'Step X', 'Step Y', 'Step Z'], count: countDim('Wellness', 'Goals') },
        { name: 'Script', leaves: SCRIPT_SUBDIMENSIONS, count: countDim('Wellness', 'Script') },
        { name: 'Voice', leaves: short('voice'), count: countDim('Wellness', 'Voice') },
        { name: 'Music', leaves: short('music'), count: countDim('Wellness', 'Music') },
        { name: 'Image', leaves: short('image'), count: countDim('Wellness', 'Image') },
        { name: 'Video', leaves: short('video'), count: countDim('Wellness', 'Video') },
      ],
    },
    {
      fn: 'product', name: 'Product', purpose: 'How the app helps',
      branches: PRODUCT_BRANCHES.map((b) => ({ name: b.name, leaves: b.layers, count: countLayers('product', b.layers) })),
    },
    {
      fn: 'business', name: 'Business', purpose: 'How the company earns',
      branches: BUSINESS_BRANCHES.map((b) => ({ name: b.name, leaves: segmentsOf(b.name).map((x) => `${x.segment} ${x.count}`), count: countLayers('business', b.layers) })),
    },
    {
      fn: 'brand', name: 'Brand', purpose: 'Makes media for marketing',
      branches: BRAND_BRANCH_ORDER.map((name) => ({ name, leaves: BRAND_BRANCHES.find((b) => b.name === name)?.feeds ?? [], count: countDim('Brand', name) })),
    },
  ]
}

export interface BusinessSegment {
  model: BusinessModel
  plain: string
  count: number
}

/** Inside Business: B2C, B2B, B2B2C, Shared across all branches (U184), by businessModel(). */
export function businessSegments(): BusinessSegment[] {
  const biz = baseAkps().filter((a) => a.family === 'business')
  return BUSINESS_MODELS.map((m) => ({ model: m, plain: BUSINESS_MODEL_PLAIN[m], count: biz.filter((a) => businessModel(a) === m).length }))
}

