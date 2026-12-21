p='src/admin/data/akpProposal2.ts'
s=open(p).read()
s=s.replace("import { BRAND_BRANCHES, BRAND_WORKBOOK, BUSINESS_BRANCHES, businessModel, PRODUCT_BRANCHES,","import { BRAND_BRANCH_ORDER, BRAND_BRANCHES, BRAND_WORKBOOK, BUSINESS_BRANCHES, BUSINESS_MODEL_PLAIN, BUSINESS_MODELS, businessModel, PRODUCT_BRANCHES,")
i=s.index("export function trees(): Tree[] {"); j=s.index("/** Same five steps, two purposes")
s=s[:i]+open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/trees.ts').read()+s[j:]
s=s.replace("export { BUSINESS_BRANCHES, businessModel,","export { BUSINESS_BRANCHES, BUSINESS_MODELS, businessModel,")
open(p,'w').write(s)
