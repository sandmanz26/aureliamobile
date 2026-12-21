import subprocess,re
def head(p): return subprocess.run(['git','show','HEAD:'+p],capture_output=True,text=True,check=True).stdout
def stage(p,s):
    h=subprocess.run(['git','hash-object','-w','--stdin'],input=s,capture_output=True,text=True,check=True).stdout.strip()
    subprocess.run(['git','update-index','--cacheinfo','100644,%s,%s'%(h,p)],check=True)
wt=lambda p: open(p).read()
# App.tsx
p='src/App.tsx'; s=head(p); w=wt(p)
lz=re.search(r"const AkpProposal2Page = .*\n",w).group(0)
a="const AkpProposalPage = lazy(() => import('./admin/pages/lab/AkpProposalPage').then((m) => ({ default: m.AkpProposalPage })))\n"
s=s.replace(a,a+lz,1)
blk=re.search(r"            \{/\* U179 \(J238\).*?\n            \)\}\n",w,re.S).group(0)
old="                  <AkpProposalPage />\n                </ModuleGuard>\n              } />\n            )}\n"
s=s.replace(old,old+blk,1); stage(p,s)
# AdminLayout
p='src/admin/AdminLayout.tsx'; s=head(p); w=wt(p)
item="      ...(RELEASES.akpProposal ? [{ to: '/admin/akp-proposal', label: 'AKP proposal', flag: 'adminAkpProposal', hint: 'Proposal for approval: 4 functions + Analysis, one AKP shape, 16 build steps to 8' }] : []),\n"
mine=re.search(r"      // U179 \(J238\).*\n.*akpProposal2.*\n",w).group(0)
s=s.replace(item,item+mine).replace("  '/admin/akp-proposal': Lightbulb,\n","  '/admin/akp-proposal': Lightbulb,\n  '/admin/akp-proposal-2': Lightbulb,\n",1); stage(p,s)
# modules
p='src/demo/modules.ts'; s=head(p); w=wt(p)
k="route: '/admin/akp-proposal', built: true },\n"
mine=re.search(r"  \{ id: 'adminAkpProposal2'.*\n",w).group(0); s=s.replace(k,k+mine,1); stage(p,s)
p='src/versions/releases.ts'; s=head(p); w=wt(p)
mine=re.search(r"  /\*\* Admin → AI brain → AKP proposal 2\.0.*\n  akpProposal2.*\n",w).group(0)
s=s.replace("  akpProposal: true,\n} as const","  akpProposal: true,\n"+mine+"} as const",1); stage(p,s)
